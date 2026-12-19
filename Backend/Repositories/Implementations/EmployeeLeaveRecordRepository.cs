using Backend.Data;
using Backend.Models;
using Backend.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace Backend.Repositories.Implementations;

public class EmployeeLeaveRecordRepository : GenericRepository<EmployeeLeaveRecord>, IEmployeeLeaveRecordRepository
{
    public EmployeeLeaveRecordRepository(AppDbContext context) : base(context) { }

    public async Task<IReadOnlyList<EmployeeLeaveRecord>> GetByEmployeeAsync(int? employeeId = null)
    {
        var query = Context.EmployeeLeaveRecords
            .AsNoTracking()
            .Include(l => l.Employee)
            .AsQueryable();

        if (employeeId.HasValue)
            query = query.Where(l => l.EmployeeId == employeeId.Value);

        return await query.OrderByDescending(l => l.StartDate).ToListAsync();
    }

    public async Task<IReadOnlyList<EmployeeLeaveRecord>> GetApprovedLeavesInRangeAsync(int employeeId, DateOnly from, DateOnly to)
    {
        return await Context.EmployeeLeaveRecords
            .AsNoTracking()
            .Where(l =>
                l.EmployeeId == employeeId &&
                l.Status == "Approved" &&
                l.StartDate <= to &&
                l.EndDate >= from)
            .ToListAsync();
    }

    public async Task<bool> HasApprovedLeaveOnDateAsync(int employeeId, DateOnly date)
    {
        return await Context.EmployeeLeaveRecords.AnyAsync(l =>
            l.EmployeeId == employeeId &&
            l.Status == "Approved" &&
            l.StartDate <= date &&
            l.EndDate >= date);
    }
}
