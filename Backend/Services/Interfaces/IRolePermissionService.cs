using Backend.DTOs.Auth;

namespace Backend.Services.Interfaces;

public interface IRolePermissionService
{
    Task<IReadOnlyList<RolePermissionsDto>> GetAllAsync();
    Task<Dictionary<string, string>> GetForUserAsync(Guid userId);
    Task<RolePermissionsDto> SaveAsync(string roleName, IEnumerable<RoleModulePermissionDto> permissions);
    Task<bool> HasAccessAsync(Guid userId, string moduleKey, string minimumAccessLevel);
    Task<string?> GetUserAccessLevelAsync(Guid userId, string moduleKey);
}
