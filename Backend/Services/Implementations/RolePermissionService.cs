using Backend.Data;
using Backend.DTOs.Auth;
using Backend.Models;
using Backend.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace Backend.Services.Implementations;

public class RolePermissionService : IRolePermissionService
{
    public static readonly string[] ModuleKeys =
    ["dashboard", "users", "departments", "employees", "criteria", "evaluations", "approvals", "reports", "notifications", "settings", "rolesPermissions"];

    public static readonly string[] AccessLevels =
    ["Full", "Manage", "Create", "Review", "Approved", "Monitor", "Checked", "View", "Assigned", "Own", "No Access"];

    private static readonly Dictionary<string, int> AccessRank = new(StringComparer.OrdinalIgnoreCase)
    {
        ["No Access"] = 0, ["Own"] = 1, ["Assigned"] = 2, ["View"] = 3,
        ["Monitor"] = 4, ["Checked"] = 4, ["Review"] = 5, ["Approved"] = 5,
        ["Create"] = 6, ["Manage"] = 7, ["Full"] = 8
    };

    private readonly AppDbContext _db;

    public RolePermissionService(AppDbContext db) => _db = db;

    public async Task<IReadOnlyList<RolePermissionsDto>> GetAllAsync()
    {
        var roles = await _db.Roles.AsNoTracking()
            .Include(role => role.ModulePermissions)
            .OrderBy(role => role.Id)
            .ToListAsync();
        return roles.Select(ToDto).ToList();
    }

    public async Task<Dictionary<string, string>> GetForUserAsync(Guid userId)
    {
        var userRoles = await _db.UserRoles.AsNoTracking()
            .Where(userRole => userRole.UserId == userId)
            .SelectMany(userRole => userRole.Role.ModulePermissions)
            .ToListAsync();

        return userRoles.GroupBy(permission => permission.ModuleKey)
            .ToDictionary(
                group => group.Key,
                group => group.OrderByDescending(permission => Rank(permission.AccessLevel)).First().AccessLevel,
                StringComparer.OrdinalIgnoreCase);
    }

    public async Task<RolePermissionsDto> SaveAsync(string roleName, IEnumerable<RoleModulePermissionDto> permissions)
    {
        var role = await _db.Roles.Include(item => item.ModulePermissions)
            .FirstOrDefaultAsync(item => item.Name == roleName)
            ?? throw new KeyNotFoundException($"Role '{roleName}' was not found.");
        var submitted = permissions.ToList();
        if (submitted.GroupBy(item => item.ModuleKey, StringComparer.OrdinalIgnoreCase).Any(group => group.Count() > 1))
            throw new ArgumentException("A module can only be specified once.");

        foreach (var item in submitted)
        {
            if (!ModuleKeys.Contains(item.ModuleKey, StringComparer.OrdinalIgnoreCase))
                throw new ArgumentException($"Unknown module '{item.ModuleKey}'.");
            if (!AccessRank.ContainsKey(item.AccessLevel))
                throw new ArgumentException($"Unknown access level '{item.AccessLevel}'.");
        }

        var values = submitted.ToDictionary(item => item.ModuleKey, item => item.AccessLevel, StringComparer.OrdinalIgnoreCase);
        if (role.Name != "Administrator" && values.GetValueOrDefault("rolesPermissions", "No Access") != "No Access")
            throw new InvalidOperationException("Only the Super Admin role can manage role permissions.");
        if (role.Name == "Administrator" && ModuleKeys.Any(module => values.GetValueOrDefault(module, "No Access") != "Full"))
            throw new InvalidOperationException("Super Admin must retain Full access to every module.");
        var existing = role.ModulePermissions.ToDictionary(item => item.ModuleKey, StringComparer.OrdinalIgnoreCase);
        foreach (var moduleKey in ModuleKeys)
        {
            var accessLevel = values.GetValueOrDefault(moduleKey, "No Access");
            if (existing.TryGetValue(moduleKey, out var permission))
            {
                permission.AccessLevel = accessLevel;
            }
            else
            {
                _db.RoleModulePermissions.Add(new RoleModulePermission
                {
                    RoleId = role.Id,
                    ModuleKey = moduleKey,
                    AccessLevel = accessLevel
                });
            }
        }
        await _db.SaveChangesAsync();
        role.ModulePermissions = ModuleKeys.Select(moduleKey => existing.GetValueOrDefault(moduleKey) ?? new RoleModulePermission
        {
            RoleId = role.Id, ModuleKey = moduleKey, AccessLevel = values.GetValueOrDefault(moduleKey, "No Access")
        }).ToList();
        return ToDto(role);
    }

    public async Task<bool> HasAccessAsync(Guid userId, string moduleKey, string minimumAccessLevel)
    {
        var permissions = await GetForUserAsync(userId);
        return permissions.TryGetValue(moduleKey, out var granted) &&
               Rank(granted) > 0 && Rank(granted) >= Rank(minimumAccessLevel);
    }

    public async Task<string?> GetUserAccessLevelAsync(Guid userId, string moduleKey)
    {
        var permissions = await GetForUserAsync(userId);
        return permissions.GetValueOrDefault(moduleKey);
    }

    private static int Rank(string accessLevel) => AccessRank.GetValueOrDefault(accessLevel, 0);

    private static RolePermissionsDto ToDto(Role role) => new()
    {
        RoleName = role.Name,
        Permissions = role.ModulePermissions
            .OrderBy(permission => Array.IndexOf(ModuleKeys, permission.ModuleKey))
            .Select(permission => new RoleModulePermissionDto
            {
                ModuleKey = permission.ModuleKey,
                AccessLevel = permission.AccessLevel
            }).ToList()
    };
}
