using Backend.DTOs.Organization;

namespace Backend.Services.Interfaces;

public interface IDepartmentUserAssignmentService
{
    Task<IReadOnlyList<DepartmentUserAssignmentDto>> GetAllAsync(int? departmentId = null);
    Task<DepartmentUserAssignmentDto> CreateAsync(CreateDepartmentUserAssignmentDto dto);
    Task DeactivateAsync(int id);
}
