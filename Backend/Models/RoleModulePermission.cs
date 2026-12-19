namespace Backend.Models;

public class RoleModulePermission
{
    public int RoleId { get; set; }
    public Role Role { get; set; } = null!;
    public string ModuleKey { get; set; } = string.Empty;
    public string AccessLevel { get; set; } = "No Access";
}
