using Backend.Models;
using Backend.Models.Enums;

namespace Backend.Repositories.Interfaces;

public interface IDepartmentUserAssignmentRepository : IGenericRepository<DepartmentUserAssignment>
{
    Task<IReadOnlyList<DepartmentUserAssignment>> GetByDepartmentAsync(int? departmentId = null);
    Task<bool> IsUserAssignedAsync(Guid userId, int departmentId, AssignmentType assignmentType, DateOnly date);
    Task<IReadOnlyList<int>> GetAssignedDepartmentIdsAsync(Guid userId, AssignmentType assignmentType, DateOnly date);
    Task<IReadOnlyList<Guid>> GetAssignedUserIdsAsync(int departmentId, AssignmentType assignmentType, DateOnly date);
}
