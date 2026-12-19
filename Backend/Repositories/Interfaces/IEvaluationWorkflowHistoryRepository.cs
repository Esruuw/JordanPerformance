using Backend.Models;

namespace Backend.Repositories.Interfaces;

public interface IEvaluationWorkflowHistoryRepository : IGenericRepository<EvaluationWorkflowHistory>
{
    Task<IReadOnlyList<EvaluationWorkflowHistory>> GetByEvaluationIdAsync(long dailyEvaluationId);
}
