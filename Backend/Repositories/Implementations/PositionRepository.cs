using Backend.Data;
using Backend.Models;
using Backend.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace Backend.Repositories.Implementations;

public class PositionRepository : GenericRepository<Position>, IPositionRepository
{
    public PositionRepository(AppDbContext context) : base(context) { }

    public async Task<IReadOnlyList<Position>> GetAllWithDepartmentAsync(int? departmentId = null)
    {
        var query = Context.Positions
            .AsNoTracking()
            .Include(p => p.Department)
            .AsQueryable();

        if (departmentId.HasValue)
            query = query.Where(p => p.DepartmentId == departmentId.Value);

        return await query.OrderBy(p => p.Name).ToListAsync();
    }

    public async Task<Position?> GetByIdWithDepartmentAsync(int id)
    {
        return await Context.Positions
            .Include(p => p.Department)
            .FirstOrDefaultAsync(p => p.Id == id);
    }
}
