using Backend.Data;
using Backend.Models;
using Backend.Models.Enums;
using Backend.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace Backend.Repositories.Implementations;

public class DailyEvaluationRepository : GenericRepository<DailyEvaluation>, IDailyEvaluationRepository
{
    public DailyEvaluationRepository(AppDbContext context) : base(context) { }

    public async Task<DailyEvaluation?> GetByIdWithDetailsAsync(long id)
    {
        return await Context.DailyEvaluations
            .Include(e => e.Employee)
            .Include(e => e.Department)
            .Include(e => e.EvaluatedByUser)
            .Include(e => e.Details)
            .Include(e => e.WorkflowHistory)
                .ThenInclude(h => h.ActionByUser)
            .FirstOrDefaultAsync(e => e.Id == id);
    }

    public async Task<DailyEvaluation?> GetByEmployeeAndDateAsync(int employeeId, DateOnly date)
    {
        return await Context.DailyEvaluations
            .FirstOrDefaultAsync(e => e.EmployeeId == employeeId && e.EvaluationDate == date);
    }

    public async Task<IReadOnlyList<DailyEvaluation>> GetFilteredAsync(int? departmentId, int? employeeId, DateOnly? from, DateOnly? to, EvaluationStatus? status)
    {
        var query = Context.DailyEvaluations
            .AsNoTracking()
            .Include(e => e.Employee)
            .Include(e => e.Department)
            .Include(e => e.EvaluatedByUser)
            .Include(e => e.Details)
            .Include(e => e.WorkflowHistory)
                .ThenInclude(h => h.ActionByUser)
            .AsQueryable();

        if (departmentId.HasValue)
            query = query.Where(e => e.DepartmentId == departmentId.Value);
        if (employeeId.HasValue)
            query = query.Where(e => e.EmployeeId == employeeId.Value);
        if (from.HasValue)
            query = query.Where(e => e.EvaluationDate >= from.Value);
        if (to.HasValue)
            query = query.Where(e => e.EvaluationDate <= to.Value);
        if (status.HasValue)
            query = query.Where(e => e.Status == status.Value);

        return await query.OrderByDescending(e => e.EvaluationDate).ThenBy(e => e.Employee.EmployeeCode).ToListAsync();
    }

    public async Task<IReadOnlyList<DailyEvaluation>> GetPendingByStatusAsync(EvaluationStatus status, IEnumerable<int>? departmentIds = null)
    {
        var query = Context.DailyEvaluations
            .AsNoTracking()
            .Include(e => e.Employee)
            .Include(e => e.Department)
            .Include(e => e.EvaluatedByUser)
            .Include(e => e.Details)
            .Where(e => e.Status == status);

        if (departmentIds != null)
        {
            var ids = departmentIds.ToList();
            query = query.Where(e => ids.Contains(e.DepartmentId));
        }

        return await query.OrderBy(e => e.EvaluationDate).ToListAsync();
    }

    public async Task<IReadOnlyList<DailyEvaluation>> GetApprovedForEmployeeInRangeAsync(int employeeId, DateOnly from, DateOnly to)
    {
        return await Context.DailyEvaluations
            .AsNoTracking()
            .Include(e => e.Employee)
            .Include(e => e.Department)
            .Where(e =>
                e.EmployeeId == employeeId &&
                e.Status == EvaluationStatus.Approved &&
                e.EvaluationDate >= from &&
                e.EvaluationDate <= to)
            .OrderBy(e => e.EvaluationDate)
            .ToListAsync();
    }

    public async Task<IReadOnlyList<DailyEvaluation>> GetApprovedInRangeAsync(int? departmentId, DateOnly from, DateOnly to)
    {
        var query = Context.DailyEvaluations
            .AsNoTracking()
            .Include(e => e.Employee)
            .Include(e => e.Department)
            .Where(e =>
                e.Status == EvaluationStatus.Approved &&
                e.EvaluationDate >= from &&
                e.EvaluationDate <= to);

        if (departmentId.HasValue)
            query = query.Where(e => e.DepartmentId == departmentId.Value);

        return await query.OrderBy(e => e.EmployeeId).ThenBy(e => e.EvaluationDate).ToListAsync();
    }
}
