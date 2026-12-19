using Backend.DTOs.Evaluations;
using Backend.Models;
using Backend.Models.Enums;
using Backend.Repositories.Interfaces;
using Backend.Services.Interfaces;

namespace Backend.Services.Implementations;

public class EvaluationWorkflowService : IEvaluationWorkflowService
{
    private readonly IDailyEvaluationRepository _evaluationRepository;
    private readonly IEvaluationCriteriaRepository _criteriaRepository;
    private readonly IDepartmentUserAssignmentRepository _assignmentRepository;
    private readonly IEvaluationWorkflowHistoryRepository _historyRepository;
    private readonly INotificationService _notificationService;
    private readonly IAuditLogService _auditLogService;

    public EvaluationWorkflowService(
        IDailyEvaluationRepository evaluationRepository,
        IEvaluationCriteriaRepository criteriaRepository,
        IDepartmentUserAssignmentRepository assignmentRepository,
        IEvaluationWorkflowHistoryRepository historyRepository,
        INotificationService notificationService,
        IAuditLogService auditLogService)
    {
        _evaluationRepository = evaluationRepository;
        _criteriaRepository = criteriaRepository;
        _assignmentRepository = assignmentRepository;
        _historyRepository = historyRepository;
        _notificationService = notificationService;
        _auditLogService = auditLogService;
    }

    public async Task<IReadOnlyList<DailyEvaluationDto>> GetPendingCheckingAsync(Guid managerUserId, bool isAdmin)
    {
        IEnumerable<int>? departmentIds = null;
        if (!isAdmin)
        {
            departmentIds = await _assignmentRepository.GetAssignedDepartmentIdsAsync(
                managerUserId, AssignmentType.Manager, DateOnly.FromDateTime(DateTime.UtcNow));
        }

        var list = await _evaluationRepository.GetPendingByStatusAsync(EvaluationStatus.Submitted, departmentIds);
        return list.Select(EvaluationMapper.MapToDto).ToList();
    }

    public async Task<IReadOnlyList<DailyEvaluationDto>> GetPendingApprovalAsync()
    {
        var list = await _evaluationRepository.GetPendingByStatusAsync(EvaluationStatus.Checked);
        return list.Select(EvaluationMapper.MapToDto).ToList();
    }

    public async Task<DailyEvaluationDto> SubmitAsync(long evaluationId, Guid userId, bool isAdmin, WorkflowActionDto? dto)
    {
        var evaluation = await GetEvaluationOrThrowAsync(evaluationId);

        if (evaluation.Status != EvaluationStatus.Draft &&
            evaluation.Status != EvaluationStatus.ReturnedByManager &&
            evaluation.Status != EvaluationStatus.ReturnedByHR)
        {
            throw new InvalidOperationException($"Cannot submit evaluation in '{evaluation.Status}' status.");
        }

        if (!isAdmin)
        {
            var isController = await _assignmentRepository.IsUserAssignedAsync(
                userId, evaluation.DepartmentId, AssignmentType.Controller, evaluation.EvaluationDate);
            if (!isController)
                throw new UnauthorizedAccessException("You are not assigned as a Controller for this department.");
        }

        // Validate all active required department criteria are included before submission
        var requiredCriteria = await _criteriaRepository.GetActiveForDepartmentAsync(evaluation.DepartmentId);
        var presentIds = evaluation.Details.Select(d => d.EvaluationCriteriaId).ToHashSet();
        var missing = requiredCriteria.Where(c => !presentIds.Contains(c.Id)).ToList();
        if (missing.Count > 0)
        {
            var missingNames = string.Join(", ", missing.Select(c => c.Name));
            throw new InvalidOperationException($"Cannot submit: missing required department criteria: {missingNames}.");
        }

        var prev = evaluation.Status;
        evaluation.Status = EvaluationStatus.Submitted;
        evaluation.SubmittedAt = DateTime.UtcNow;
        evaluation.UpdatedAt = DateTime.UtcNow;

        await TransitionAndLogAsync(evaluation, userId, "Submit", prev, EvaluationStatus.Submitted, dto?.Comments);

        var managerIds = await _assignmentRepository.GetAssignedUserIdsAsync(
            evaluation.DepartmentId, AssignmentType.Manager, evaluation.EvaluationDate);
        foreach (var managerId in managerIds)
        {
            await _notificationService.CreateAsync(
                managerId,
                "Evaluation Submitted for Checking",
                $"Daily evaluation #{evaluation.Id} for {evaluation.Employee.FirstName} {evaluation.Employee.LastName} ({evaluation.EvaluationDate:yyyy-MM-dd}) is ready for checking.",
                "EvaluationSubmitted",
                evaluation.Id);
        }

        return EvaluationMapper.MapToDto((await _evaluationRepository.GetByIdWithDetailsAsync(evaluation.Id))!);
    }

    public async Task<DailyEvaluationDto> CheckAsync(long evaluationId, Guid managerUserId, bool isAdmin, WorkflowActionDto? dto)
    {
        var evaluation = await GetEvaluationOrThrowAsync(evaluationId);

        if (evaluation.Status != EvaluationStatus.Submitted)
            throw new InvalidOperationException($"Cannot check evaluation in '{evaluation.Status}' status. Must be Submitted.");

        if (!isAdmin)
        {
            var isManager = await _assignmentRepository.IsUserAssignedAsync(
                managerUserId, evaluation.DepartmentId, AssignmentType.Manager, evaluation.EvaluationDate);
            if (!isManager)
                throw new UnauthorizedAccessException("You are not assigned as a Manager for this department.");
        }

        var prev = evaluation.Status;
        evaluation.Status = EvaluationStatus.Checked;
        evaluation.UpdatedAt = DateTime.UtcNow;

        await TransitionAndLogAsync(evaluation, managerUserId, "Check", prev, EvaluationStatus.Checked, dto?.Comments);
        return EvaluationMapper.MapToDto((await _evaluationRepository.GetByIdWithDetailsAsync(evaluation.Id))!);
    }

    public async Task<DailyEvaluationDto> ReturnByManagerAsync(long evaluationId, Guid managerUserId, bool isAdmin, WorkflowReturnDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.Comments))
            throw new InvalidOperationException("Comments are required when returning an evaluation.");

        var evaluation = await GetEvaluationOrThrowAsync(evaluationId);

        if (evaluation.Status != EvaluationStatus.Submitted)
            throw new InvalidOperationException($"Cannot return evaluation in '{evaluation.Status}' status. Must be Submitted.");

        if (!isAdmin)
        {
            var isManager = await _assignmentRepository.IsUserAssignedAsync(
                managerUserId, evaluation.DepartmentId, AssignmentType.Manager, evaluation.EvaluationDate);
            if (!isManager)
                throw new UnauthorizedAccessException("You are not assigned as a Manager for this department.");
        }

        var prev = evaluation.Status;
        evaluation.Status = EvaluationStatus.ReturnedByManager;
        evaluation.UpdatedAt = DateTime.UtcNow;

        await TransitionAndLogAsync(evaluation, managerUserId, "Return", prev, EvaluationStatus.ReturnedByManager, dto.Comments);

        await _notificationService.CreateAsync(
            evaluation.EvaluatedBy,
            "Evaluation Returned by Manager",
            $"Daily evaluation #{evaluation.Id} ({evaluation.EvaluationDate:yyyy-MM-dd}) was returned: {dto.Comments}",
            "EvaluationReturned",
            evaluation.Id);

        return EvaluationMapper.MapToDto((await _evaluationRepository.GetByIdWithDetailsAsync(evaluation.Id))!);
    }

    public async Task<DailyEvaluationDto> ApproveAsync(long evaluationId, Guid hrUserId, WorkflowActionDto? dto)
    {
        var evaluation = await GetEvaluationOrThrowAsync(evaluationId);

        if (evaluation.Status != EvaluationStatus.Checked)
            throw new InvalidOperationException($"Cannot approve evaluation in '{evaluation.Status}' status. Must be Checked.");

        var prev = evaluation.Status;
        evaluation.Status = EvaluationStatus.Approved;
        evaluation.UpdatedAt = DateTime.UtcNow;

        await TransitionAndLogAsync(evaluation, hrUserId, "Approve", prev, EvaluationStatus.Approved, dto?.Comments);

        if (evaluation.Employee.UserId.HasValue)
        {
            await _notificationService.CreateAsync(
                evaluation.Employee.UserId.Value,
                "Daily Evaluation Approved",
                $"Your performance evaluation for {evaluation.EvaluationDate:yyyy-MM-dd} has been approved ({evaluation.TotalWeight}/{evaluation.MaximumTotalWeight}).",
                "EvaluationApproved",
                evaluation.Id);
        }

        return EvaluationMapper.MapToDto((await _evaluationRepository.GetByIdWithDetailsAsync(evaluation.Id))!);
    }

    public async Task<DailyEvaluationDto> ReturnByHRAsync(long evaluationId, Guid hrUserId, WorkflowReturnDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.Comments))
            throw new InvalidOperationException("Comments are required when returning an evaluation.");

        var evaluation = await GetEvaluationOrThrowAsync(evaluationId);

        if (evaluation.Status != EvaluationStatus.Checked)
            throw new InvalidOperationException($"Cannot return evaluation in '{evaluation.Status}' status. Must be Checked.");

        var prev = evaluation.Status;
        evaluation.Status = EvaluationStatus.ReturnedByHR;
        evaluation.UpdatedAt = DateTime.UtcNow;

        await TransitionAndLogAsync(evaluation, hrUserId, "Return", prev, EvaluationStatus.ReturnedByHR, dto.Comments);

        await _notificationService.CreateAsync(
            evaluation.EvaluatedBy,
            "Evaluation Returned by HR",
            $"Daily evaluation #{evaluation.Id} ({evaluation.EvaluationDate:yyyy-MM-dd}) was returned by HR: {dto.Comments}",
            "EvaluationReturned",
            evaluation.Id);

        return EvaluationMapper.MapToDto((await _evaluationRepository.GetByIdWithDetailsAsync(evaluation.Id))!);
    }

    private async Task<DailyEvaluation> GetEvaluationOrThrowAsync(long evaluationId)
    {
        return await _evaluationRepository.GetByIdWithDetailsAsync(evaluationId)
            ?? throw new KeyNotFoundException($"DailyEvaluation {evaluationId} not found.");
    }

    private async Task TransitionAndLogAsync(
        DailyEvaluation evaluation,
        Guid actionBy,
        string actionType,
        EvaluationStatus previousStatus,
        EvaluationStatus newStatus,
        string? comments)
    {
        _evaluationRepository.Update(evaluation);

        await _historyRepository.AddAsync(new EvaluationWorkflowHistory
        {
            DailyEvaluationId = evaluation.Id,
            ActionBy = actionBy,
            ActionType = actionType,
            PreviousStatus = previousStatus,
            NewStatus = newStatus,
            Comments = comments?.Trim(),
            ActionDate = DateTime.UtcNow
        });

        await _evaluationRepository.SaveChangesAsync();

        await _auditLogService.LogAsync(actionBy, actionType, nameof(DailyEvaluation), evaluation.Id.ToString(),
            previousStatus.ToString(), newStatus.ToString());
    }
}
