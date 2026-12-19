namespace Backend.DTOs.Auth;

public class RoleModulePermissionDto
{
    public string ModuleKey { get; set; } = string.Empty;
    public string AccessLevel { get; set; } = string.Empty;
}

public class RolePermissionsDto
{
    public string RoleName { get; set; } = string.Empty;
    public List<RoleModulePermissionDto> Permissions { get; set; } = new();
}

public class SaveRolePermissionsDto
{
    public List<RoleModulePermissionDto> Permissions { get; set; } = new();
}
