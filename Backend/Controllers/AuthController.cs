using Backend.DTOs.Auth;
using Backend.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Backend.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;

    public AuthController(IAuthService authService)
    {
        _authService = authService;
    }

    [HttpPost("login")]
    [AllowAnonymous]
    public async Task<ActionResult<AuthResponseDto>> Login([FromBody] LoginRequestDto dto)
    {
        return Ok(await _authService.LoginAsync(dto));
    }

    [HttpPost("register")]
    [Authorize]
    public async Task<ActionResult<UserSummaryDto>> Register([FromBody] RegisterUserDto dto)
    {
        return Ok(await _authService.RegisterAsync(dto, this.IsAdmin()));
    }

    [HttpGet("users")]
    [Authorize]
    public async Task<ActionResult<IReadOnlyList<UserSummaryDto>>> GetUsers()
    {
        return Ok(await _authService.GetAllUsersAsync());
    }

    [HttpPut("users/{id:guid}/pin")]
    [Authorize]
    public async Task<IActionResult> ResetPin(Guid id, [FromBody] ResetPinDto dto)
    {
        await _authService.ResetPinAsync(id, dto.Pin, this.IsAdmin());
        return NoContent();
    }
}
