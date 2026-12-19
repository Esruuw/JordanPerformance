using Backend.DTOs.Evaluations;
using Backend.Models;
using Backend.Models.Enums;
using Backend.Repositories.Interfaces;
using Backend.Services.Interfaces;

namespace Backend.Services.Implementations;

public class DailyEvaluationService : IDailyEvaluationService
{
    private readonly IDailyEvaluationRepository _evaluationRepository;
    private readonly IEmployeeRepository _employeeRepository;
    private readonly IEvaluationCriteriaRepository _criteriaRepository;
    private readonly IDepartmentUserAssignmentRepository _assignmentRepository;
    private readonly IAuditLogService _auditLogService;

    public DailyEvaluationService(
        IDailyEvaluationRepository evaluationRepository,
        IEmployeeRepository employeeRepository,
        IEvaluationCriteriaRepository criteriaRepository,
        IDepartmentUserAssignmentRepository assignmentRepository,
        IAuditLogService auditLogService)
    {
        _evaluationRepository = evaluationRepository;
        _employeeRepository = employeeRepository;
        _criteriaRepository = criteriaRepository;
        _assignmentRepository = assignmentRepository;
        _auditLogService = auditLogService;
    }

    public async Task<IReadOnlyList<DailyEvaluationDto>> GetAllAsync(int? departmentId, int? employeeId, DateOnly? from, DateOnly? to, EvaluationStatus? status)
    {
        var list = await _evaluationRepository.GetFilteredAsync(departmentId, employeeId, from, to, status);
        return list.Select(EvaluationMapper.MapToDto).ToList();
    }

    public async Task<DailyEvaluationDto?> GetByIdAsync(long id)
    {
        var evaluation = await _evaluationRepository.GetByIdWithDetailsAsync(id);
        return evaluation == null ? null : EvaluationMapper.MapToDto(evaluation);
    }

    public async Task<DailyEvaluationDto> CreateAsync(CreateDailyEvaluationDto dto, Guid currentUserId, bool isAdmin)
    {
        var employee = await _employeeRepository.GetByIdWithDetailsAsync(dto.EmployeeId)
            ?? throw new KeyNotFoundException($"Employee {dto.EmployeeId} not found.");

        if (!isAdmin)
        {
            var isController = await _assignmentRepository.IsUserAssignedAsync(
                currentUserId, employee.DepartmentId, AssignmentType.Controller, dto.EvaluationDate);
            if (!isController)
                throw new UnauthorizedAccessException("You are not assigned as a Controller for this employee's department.");
        }

        var existing = await _evaluationRepository.GetByEmployeeAndDateAsync(dto.EmployeeId, dto.EvaluationDate);
        if (existing != null)
            throw new InvalidOperationException($"A daily evaluation already exists for employee {employee.EmployeeCode} on {dto.EvaluationDate:yyyy-MM-dd}.");

        var activeCriteria = await _criteriaRepository.GetActiveForDepartmentAsync(employee.DepartmentId);
        if (activeCriteria.Count == 0)
            throw new InvalidOperationException("No active evaluation criteria configured for this employee's department.");

        var criteriaMap = activeCriteria.ToDictionary(c => c.Id);
        var details = BuildValidatedDetails(dto.Details, criteriaMap);

        var entity = new DailyEvaluation
        {
            EmployeeId = employee.Id,
            EvaluationDate = dto.EvaluationDate,
            DepartmentId = employee.DepartmentId,
            EvaluatedBy = currentUserId,
            TotalWeight = details.Sum(d => d.Weight),
            MaximumTotalWeight = activeCriteria.Sum(c => c.DefaultMaximumWeight),
            Status = EvaluationStatus.Draft,
            CreatedAt = DateTime.UtcNow,
            Details = details
        };

        await _evaluationRepository.AddAsync(entity);
        await _evaluationRepository.SaveChangesAsync();

        await _auditLogService.LogAsync(currentUserId, "Create", nameof(DailyEvaluation), entity.Id.ToString(), null,
            $"EmployeeId={entity.EmployeeId}, Date={entity.EvaluationDate}, TotalWeight={entity.TotalWeight}");

        var created = await _evaluationRepository.GetByIdWithDetailsAsync(entity.Id);
        return EvaluationMapper.MapToDto(created!);
    }

    public async Task<DailyEvaluationDto> UpdateAsync(long id, UpdateDailyEvaluationDto dto, Guid currentUserId, bool isAdmin)
    {
        var entity = await _evaluationRepository.GetByIdWithDetailsAsync(id)
            ?? throw new KeyNotFoundException($"DailyEvaluation {id} not found.");

        if (entity.Status != EvaluationStatus.Draft &&
            entity.Status != EvaluationStatus.Submitted &&
            entity.Status != EvaluationStatus.ReturnedByManager &&
            entity.Status != EvaluationStatus.ReturnedByHR)
        {
            throw new InvalidOperationException($"Cannot edit an evaluation in '{entity.Status}' status.");
        }

        if (!isAdmin)
        {
            var isController = await _assignmentRepository.IsUserAssignedAsync(
                currentUserId, entity.DepartmentId, AssignmentType.Controller, entity.EvaluationDate);
            if (!isController)
                throw new UnauthorizedAccessException("You are not assigned as a Controller for this department.");
        }

        var activeCriteria = await _criteriaRepository.GetActiveForDepartmentAsync(entity.DepartmentId);
        var criteriaMap = activeCriteria.ToDictionary(c => c.Id);
        var newDetails = BuildValidatedDetails(dto.Details, criteriaMap);

        var oldTotal = entity.TotalWeight;
        entity.Details.Clear();
        foreach (var d in newDetails)
        {
            entity.Details.Add(d);
        }

        entity.TotalWeight = newDetails.Sum(d => d.Weight);
        entity.MaximumTotalWeight = activeCriteria.Sum(c => c.DefaultMaximumWeight);
        entity.UpdatedAt = DateTime.UtcNow;

        _evaluationRepository.Update(entity);
        await _evaluationRepository.SaveChangesAsync();

        await _auditLogService.LogAsync(currentUserId, "Update", nameof(DailyEvaluation), entity.Id.ToString(),
            $"TotalWeight={oldTotal}", $"TotalWeight={entity.TotalWeight}");

        var updated = await _evaluationRepository.GetByIdWithDetailsAsync(entity.Id);
        return EvaluationMapper.MapToDto(updated!);
    }

    private static List<DailyEvaluationDetail> BuildValidatedDetails(
        IEnumerable<DailyEvaluationDetailInputDto> inputs,
        Dictionary<int, EvaluationCriteria> criteriaMap)
    {
        var seen = new HashSet<int>();
        var details = new List<DailyEvaluationDetail>();

        foreach (var input in inputs)
        {
            if (!seen.Add(input.EvaluationCriteriaId))
                throw new InvalidOperationException($"Duplicate criterion ID {input.EvaluationCriteriaId} in evaluation details.");

            if (!criteriaMap.TryGetValue(input.EvaluationCriteriaId, out var criterion))
                throw new InvalidOperationException($"Criterion ID {input.EvaluationCriteriaId} is not active for this department.");

            if (input.Weight < 0 || input.Weight > criterion.DefaultMaximumWeight)
                throw new InvalidOperationException($"Weight for '{criterion.Name}' must be between 0 and {criterion.DefaultMaximumWeight}.");

            details.Add(new DailyEvaluationDetail
            {
                EvaluationCriteriaId = input.EvaluationCriteriaId,
                CriterionNameSnapshot = criterion.Name,
                Weight = input.Weight,
                MaximumWeight = criterion.DefaultMaximumWeight,
                CreatedAt = DateTime.UtcNow
            });
        }

        return details;
    }
}
