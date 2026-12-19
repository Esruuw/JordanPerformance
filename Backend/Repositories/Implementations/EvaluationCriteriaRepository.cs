using Backend.Data;
using Backend.Models;
using Backend.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace Backend.Repositories.Implementations;

public class EvaluationCriteriaRepository : GenericRepository<EvaluationCriteria>, IEvaluationCriteriaRepository
{
    public EvaluationCriteriaRepository(AppDbContext context) : base(context) { }

    public async Task<IReadOnlyList<EvaluationCriteria>> GetAllWithDepartmentAsync(int? departmentId = null)
    {
        var query = Context.EvaluationCriteria
            .AsNoTracking()
            .Include(c => c.Department)
            .AsQueryable();

        if (departmentId.HasValue)
        {
            query = query.Where(c => c.DepartmentId == departmentId.Value || c.DepartmentId == null);
        }

        return await query.OrderBy(c => c.Name).ToListAsync();
    }

    public async Task<EvaluationCriteria?> GetByIdWithDepartmentAsync(int id)
    {
        return await Context.EvaluationCriteria
            .Include(c => c.Department)
            .FirstOrDefaultAsync(c => c.Id == id);
    }

    public async Task<IReadOnlyList<EvaluationCriteria>> GetActiveForDepartmentAsync(int departmentId)
    {
        return await Context.EvaluationCriteria
            .AsNoTracking()
            .Where(c => c.IsActive && (c.DepartmentId == null || c.DepartmentId == departmentId))
            .OrderBy(c => c.Name)
            .ToListAsync();
    }
}
