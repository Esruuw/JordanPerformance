using Backend.Models;

namespace Backend.Repositories.Interfaces;

public interface IPositionEvaluationCriteriaRepository : IGenericRepository<PositionEvaluationCriteria>
{
    Task<IReadOnlyList<PositionEvaluationCriteria>> GetActiveCriteriaForPositionAsync(int positionId, DateOnly asOfDate);
    Task<IReadOnlyList<PositionEvaluationCriteria>> GetAllForPositionAsync(int positionId);
}
