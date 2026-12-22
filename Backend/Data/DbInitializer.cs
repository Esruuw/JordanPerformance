using System.Security.Cryptography;
using System.Text;
using Backend.Models;
using Backend.Services.Implementations;
using Microsoft.EntityFrameworkCore;

namespace Backend.Data;

public static class DbInitializer
{
    public static async Task SeedAsync(AppDbContext context, IConfiguration? configuration = null)
    {
        var roleNames = new[]
        {
            ("Administrator", "System administrator with full access"),
            ("DepartmentController", "Evaluates employees daily within assigned department"),
            ("DepartmentManager", "Checks daily evaluations within assigned department"),
            ("HR", "Gives final approval on daily evaluations"),
            ("Employee", "Views own approved performance results")
        };

        foreach (var (name, description) in roleNames)
        {
            if (!await context.Roles.AnyAsync(r => r.Name == name))
            {
                context.Roles.Add(new Role { Name = name, Description = description });
            }
        }

        await context.SaveChangesAsync();

        var defaultPermissions = BuildDefaultPermissions();
        var roles = await context.Roles.Include(role => role.ModulePermissions).ToListAsync();
        foreach (var role in roles)
        {
            var defaults = defaultPermissions[role.Name];
            foreach (var moduleKey in RolePermissionService.ModuleKeys)
            {
                if (role.ModulePermissions.Any(permission => permission.ModuleKey == moduleKey)) continue;
                context.RoleModulePermissions.Add(new RoleModulePermission
                {
                    RoleId = role.Id,
                    ModuleKey = moduleKey,
                    AccessLevel = defaults.GetValueOrDefault(moduleKey, "No Access")
                });
            }
        }
        await context.SaveChangesAsync();

        if (!await context.Users.AnyAsync())
        {
            // The initial admin password must come from configuration
            // (Seed__AdminPassword on Render). There is deliberately no
            // hard-coded fallback: if it is not set, no admin is created.
            var adminPassword = configuration?["Seed:AdminPassword"];

            if (!string.IsNullOrWhiteSpace(adminPassword))
            {
                var adminRole = await context.Roles.FirstAsync(r => r.Name == "Administrator");
                var adminUser = new User
                {
                    Id = Guid.NewGuid(),
                    Username = configuration?["Seed:AdminUsername"] ?? "admin",
                    Email = configuration?["Seed:AdminEmail"] ?? "admin@jordanriverherbs.com",
                    PasswordHash = HashPassword(adminPassword),
                    IsActive = true,
                    CreatedAt = DateTime.UtcNow
                };

                context.Users.Add(adminUser);
                context.UserRoles.Add(new UserRole { User = adminUser, Role = adminRole });
                await context.SaveChangesAsync();
            }
        }
    }

    private static Dictionary<string, Dictionary<string, string>> BuildDefaultPermissions()
    {
        static Dictionary<string, string> Map(string dashboard, string departments, string employees,
            string criteria, string evaluations, string approvals, string reports, string notifications) => new()
        {
            ["dashboard"] = dashboard,
            ["users"] = "No Access",
            ["departments"] = departments,
            ["employees"] = employees,
            ["criteria"] = criteria,
            ["evaluations"] = evaluations,
            ["approvals"] = approvals,
            ["reports"] = reports,
            ["notifications"] = notifications,
            ["settings"] = "No Access",
            ["rolesPermissions"] = "No Access"
        };

        var administrator = RolePermissionService.ModuleKeys.ToDictionary(key => key, _ => "Full");
        return new Dictionary<string, Dictionary<string, string>>
        {
            ["Administrator"] = administrator,
            ["HR"] = Map("Full", "Manage", "Manage", "View", "Review", "Review", "Full", "View"),
            ["DepartmentManager"] = Map("Assigned", "View", "View", "Review", "Monitor", "Monitor", "Assigned", "View"),
            ["DepartmentController"] = Map("Assigned", "View", "View", "Manage", "Create", "No Access", "Assigned", "View"),
            ["Employee"] = Map("Own", "No Access", "Own", "No Access", "Own", "No Access", "Own", "Own")
        };
    }

    public static string HashPassword(string password)
    {
        var salt = RandomNumberGenerator.GetBytes(16);
        var hash = Rfc2898DeriveBytes.Pbkdf2(
            Encoding.UTF8.GetBytes(password),
            salt,
            100_000,
            HashAlgorithmName.SHA256,
            32);

        return $"{Convert.ToBase64String(salt)}.{Convert.ToBase64String(hash)}";
    }

    public static bool VerifyPassword(string password, string storedHash)
    {
        var parts = storedHash.Split('.');
        if (parts.Length != 2) return false;

        var salt = Convert.FromBase64String(parts[0]);
        var expectedHash = Convert.FromBase64String(parts[1]);
        var actualHash = Rfc2898DeriveBytes.Pbkdf2(
            Encoding.UTF8.GetBytes(password),
            salt,
            100_000,
            HashAlgorithmName.SHA256,
            32);

        return CryptographicOperations.FixedTimeEquals(actualHash, expectedHash);
    }
}
