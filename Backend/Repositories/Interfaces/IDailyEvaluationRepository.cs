using Backend.Models;
using Backend.Models.Enums;

namespace Backend.Repositories.Interfaces;

public interface IDailyEvaluationRepository : IGenericRepository<DailyEvaluation>
{
    Task<DailyEvaluation?> GetByIdWithDetailsAsync(long id);
    Task<DailyEvaluation?> GetByEmployeeAndDateAsync(int employeeId, DateOnly date);
    Task<IReadOnlyList<DailyEvaluation>> GetFilteredAsync(int? departmentId, int? employeeId, DateOnly? from, DateOnly? to, EvaluationStatus? status);
    Task<IReadOnlyList<DailyEvaluation>> GetPendingByStatusAsync(EvaluationStatus status, IEnumerable<int>? departmentIds = null);
    Task<IReadOnlyList<DailyEvaluation>> GetApprovedForEmployeeInRangeAsync(int employeeId, DateOnly from, DateOnly to);
    Task<IReadOnlyList<DailyEvaluation>> GetApprovedInRangeAsync(int? departmentId, DateOnly from, DateOnly to);
}
