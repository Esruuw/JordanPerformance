using Backend.Data;
using Backend.Models;
using Backend.Models.Enums;
using Backend.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace Backend.Repositories.Implementations;

public class DepartmentUserAssignmentRepository : GenericRepository<DepartmentUserAssignment>, IDepartmentUserAssignmentRepository
{
    public DepartmentUserAssignmentRepository(AppDbContext context) : base(context) { }

    public async Task<IReadOnlyList<DepartmentUserAssignment>> GetByDepartmentAsync(int? departmentId = null)
    {
        var query = Context.DepartmentUserAssignments
            .AsNoTracking()
            .Include(a => a.Department)
            .Include(a => a.User)
            .AsQueryable();

        if (departmentId.HasValue)
            query = query.Where(a => a.DepartmentId == departmentId.Value);

        return await query.OrderByDescending(a => a.AssignedAt).ToListAsync();
    }

    public async Task<bool> IsUserAssignedAsync(Guid userId, int departmentId, AssignmentType assignmentType, DateOnly date)
    {
        return await Context.DepartmentUserAssignments.AnyAsync(a =>
            a.UserId == userId &&
            a.DepartmentId == departmentId &&
            a.AssignmentType == assignmentType &&
            a.IsActive &&
            a.EffectiveFrom <= date &&
            (a.EffectiveTo == null || a.EffectiveTo >= date));
    }

    public async Task<IReadOnlyList<int>> GetAssignedDepartmentIdsAsync(Guid userId, AssignmentType assignmentType, DateOnly date)
    {
        return await Context.DepartmentUserAssignments
            .Where(a =>
                a.UserId == userId &&
                a.AssignmentType == assignmentType &&
                a.IsActive &&
                a.EffectiveFrom <= date &&
                (a.EffectiveTo == null || a.EffectiveTo >= date))
            .Select(a => a.DepartmentId)
            .Distinct()
            .ToListAsync();
    }

    public async Task<IReadOnlyList<Guid>> GetAssignedUserIdsAsync(int departmentId, AssignmentType assignmentType, DateOnly date)
    {
        return await Context.DepartmentUserAssignments
            .Where(a =>
                a.DepartmentId == departmentId &&
                a.AssignmentType == assignmentType &&
                a.IsActive &&
                a.EffectiveFrom <= date &&
                (a.EffectiveTo == null || a.EffectiveTo >= date))
            .Select(a => a.UserId)
            .Distinct()
            .ToListAsync();
    }
}
