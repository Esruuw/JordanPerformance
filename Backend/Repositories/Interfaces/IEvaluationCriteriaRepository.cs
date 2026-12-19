using Backend.Models;

namespace Backend.Repositories.Interfaces;

public interface IEvaluationCriteriaRepository : IGenericRepository<EvaluationCriteria>
{
    Task<IReadOnlyList<EvaluationCriteria>> GetAllWithDepartmentAsync(int? departmentId = null);
    Task<IReadOnlyList<EvaluationCriteria>> GetActiveForDepartmentAsync(int departmentId);
    Task<EvaluationCriteria?> GetByIdWithDepartmentAsync(int id);
}
