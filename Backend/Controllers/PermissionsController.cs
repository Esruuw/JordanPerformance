using System.Security.Claims;
using Backend.DTOs.Auth;
using Backend.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Backend.Controllers;

[ApiController]
[Route("api/permissions")]
[Authorize]
public class PermissionsController : ControllerBase
{
    private readonly IRolePermissionService _permissions;

    public PermissionsController(IRolePermissionService permissions) => _permissions = permissions;

    [HttpGet("me")]
    public async Task<ActionResult<Dictionary<string, string>>> GetMine()
    {
        if (!Guid.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var userId)) return Unauthorized();
        return Ok(await _permissions.GetForUserAsync(userId));
    }

    [HttpGet("roles")]
    [Authorize(Roles = "Administrator")]
    public async Task<ActionResult<IReadOnlyList<RolePermissionsDto>>> GetRoles() =>
        Ok(await _permissions.GetAllAsync());

    [HttpPut("roles/{roleName}")]
    [Authorize(Roles = "Administrator")]
    public async Task<ActionResult<RolePermissionsDto>> SaveRole(string roleName, [FromBody] SaveRolePermissionsDto dto) =>
        Ok(await _permissions.SaveAsync(roleName, dto.Permissions));
}
