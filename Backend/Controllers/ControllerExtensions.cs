using System.Security.Claims;
using Microsoft.AspNetCore.Mvc;

namespace Backend.Controllers;

internal static class ControllerExtensions
{
    public static Guid GetCurrentUserId(this ControllerBase controller)
    {
        var claim = controller.User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!Guid.TryParse(claim, out var userId))
            throw new UnauthorizedAccessException("User identity claim is missing or invalid.");
        return userId;
    }

    public static bool IsAdmin(this ControllerBase controller) =>
        controller.User.IsInRole("Administrator");
}
