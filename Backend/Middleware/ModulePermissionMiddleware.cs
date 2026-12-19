using System.Security.Claims;
using Backend.Data;
using Backend.Services.Interfaces;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Primitives;

namespace Backend.Middleware;

public class ModulePermissionMiddleware : IMiddleware
{
    private readonly IRolePermissionService _permissions;
    private readonly AppDbContext _db;

    public ModulePermissionMiddleware(IRolePermissionService permissions, AppDbContext db)
    {
        _permissions = permissions;
        _db = db;
    }

    public async Task InvokeAsync(HttpContext context, RequestDelegate next)
    {
        var path = context.Request.Path.Value?.ToLowerInvariant() ?? string.Empty;
        if (!path.StartsWith("/api/") || path.StartsWith("/api/auth/login") || path.StartsWith("/api/permissions/me"))
        {
            await next(context);
            return;
        }

        var module = GetModule(path);
        if (module == null)
        {
            await next(context);
            return;
        }

        var userIdValue = context.User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!Guid.TryParse(userIdValue, out var userId))
        {
            context.Response.StatusCode = StatusCodes.Status401Unauthorized;
            return;
        }

        var minimum = MinimumAccess(path, context.Request.Method);
        if (!await _permissions.HasAccessAsync(userId, module, minimum))
        {
            context.Response.StatusCode = StatusCodes.Status403Forbidden;
            await context.Response.WriteAsJsonAsync(new { error = "Your role does not have permission to access this module." });
            return;
        }

        if (context.Request.Method.Equals("GET", StringComparison.OrdinalIgnoreCase) &&
            await _permissions.GetUserAccessLevelAsync(userId, module) == "Own" &&
            (module is "employees" or "evaluations" or "reports"))
        {
            var employeeId = await _db.Employees.AsNoTracking()
                .Where(employee => employee.UserId == userId)
                .Select(employee => (int?)employee.Id)
                .FirstOrDefaultAsync();
            if (path.StartsWith("/api/employees/", StringComparison.OrdinalIgnoreCase) &&
                int.TryParse(path.Split('/').Last(), out var requestedEmployeeId) && requestedEmployeeId != employeeId)
            {
                context.Response.StatusCode = StatusCodes.Status403Forbidden;
                return;
            }
            if (path.StartsWith("/api/daily-evaluations/", StringComparison.OrdinalIgnoreCase) &&
                long.TryParse(path.Split('/').Last(), out var evaluationId) &&
                !await _db.DailyEvaluations.AnyAsync(evaluation => evaluation.Id == evaluationId && evaluation.Employee.UserId == userId))
            {
                context.Response.StatusCode = StatusCodes.Status403Forbidden;
                return;
            }
            if (module is "employees" or "evaluations" or "reports")
            {
                var query = Microsoft.AspNetCore.WebUtilities.QueryHelpers.ParseQuery(context.Request.QueryString.Value);
                query["employeeId"] = employeeId?.ToString() ?? "0";
                context.Request.QueryString = QueryString.Create(query.SelectMany(item => item.Value.Select(value =>
                    new KeyValuePair<string, StringValues>(item.Key, value))));
            }
        }

        await next(context);
    }

    private static string? GetModule(string path)
    {
        if (path.StartsWith("/api/permissions")) return "rolesPermissions";
        if (path.StartsWith("/api/auth/users") || path.StartsWith("/api/auth/register")) return "users";
        if (path.StartsWith("/api/leave-records/") && path.EndsWith("/status")) return "approvals";
        if (path.StartsWith("/api/departments") || path.StartsWith("/api/positions") || path.StartsWith("/api/department-assignments")) return "departments";
        if (path.StartsWith("/api/employees") || path.StartsWith("/api/leave-records") || path.StartsWith("/api/working-calendar")) return "employees";
        if (path.StartsWith("/api/evaluation-criteria")) return "criteria";
        if (path.StartsWith("/api/daily-evaluations")) return "evaluations";
        if (path.StartsWith("/api/evaluations")) return "approvals";
        if (path.StartsWith("/api/performance/")) return "reports";
        if (path.StartsWith("/api/my-performance")) return "employees";
        if (path.StartsWith("/api/notifications")) return "notifications";
        if (path.StartsWith("/api/audit-logs")) return "settings";
        return null;
    }

    private static string MinimumAccess(string path, string method)
    {
        if (path.EndsWith("/read", StringComparison.OrdinalIgnoreCase)) return "Own";
        if (path.EndsWith("/status", StringComparison.OrdinalIgnoreCase)) return "Monitor";
        if (path.EndsWith("/pending-checking", StringComparison.OrdinalIgnoreCase)) return "Monitor";
        if (path.EndsWith("/pending-approval", StringComparison.OrdinalIgnoreCase)) return "Review";
        if (path.Contains("/check", StringComparison.OrdinalIgnoreCase) || path.Contains("return-by-manager", StringComparison.OrdinalIgnoreCase)) return "Monitor";
        if (path.Contains("/approve", StringComparison.OrdinalIgnoreCase) || path.Contains("return-by-hr", StringComparison.OrdinalIgnoreCase)) return "Review";
        if (path.EndsWith("/submit", StringComparison.OrdinalIgnoreCase)) return "Create";
        if (method.Equals("GET", StringComparison.OrdinalIgnoreCase)) return "Own";
        if (method.Equals("POST", StringComparison.OrdinalIgnoreCase)) return "Create";
        if (path.StartsWith("/api/daily-evaluations/", StringComparison.OrdinalIgnoreCase) && method.Equals("PUT", StringComparison.OrdinalIgnoreCase)) return "Create";
        if (method.Equals("PUT", StringComparison.OrdinalIgnoreCase) || method.Equals("PATCH", StringComparison.OrdinalIgnoreCase) || method.Equals("DELETE", StringComparison.OrdinalIgnoreCase)) return "Manage";
        return "Full";
    }
}
