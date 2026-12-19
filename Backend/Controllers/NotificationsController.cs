using Backend.DTOs.Monitoring;
using Backend.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Backend.Controllers;

[ApiController]
[Route("api/notifications")]
[Authorize]
public class NotificationsController : ControllerBase
{
    private readonly INotificationService _service;

    public NotificationsController(INotificationService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<NotificationDto>>> GetMine([FromQuery] bool unreadOnly = false)
    {
        return Ok(await _service.GetForUserAsync(this.GetCurrentUserId(), unreadOnly));
    }

    [HttpPost("{id:long}/read")]
    public async Task<IActionResult> MarkAsRead(long id)
    {
        await _service.MarkAsReadAsync(id, this.GetCurrentUserId());
        return NoContent();
    }
}
