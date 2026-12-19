using Backend.DTOs.Evaluations;

namespace Backend.Services.Interfaces;

public interface IEvaluationWorkflowService
{
    Task<IReadOnlyList<DailyEvaluationDto>> GetPendingCheckingAsync(Guid managerUserId, bool isAdmin);
    Task<IReadOnlyList<DailyEvaluationDto>> GetPendingApprovalAsync();
    Task<DailyEvaluationDto> SubmitAsync(long evaluationId, Guid userId, bool isAdmin, WorkflowActionDto? dto);
    Task<DailyEvaluationDto> CheckAsync(long evaluationId, Guid managerUserId, bool isAdmin, WorkflowActionDto? dto);
    Task<DailyEvaluationDto> ReturnByManagerAsync(long evaluationId, Guid managerUserId, bool isAdmin, WorkflowReturnDto dto);
    Task<DailyEvaluationDto> ApproveAsync(long evaluationId, Guid hrUserId, WorkflowActionDto? dto);
    Task<DailyEvaluationDto> ReturnByHRAsync(long evaluationId, Guid hrUserId, WorkflowReturnDto dto);
}
