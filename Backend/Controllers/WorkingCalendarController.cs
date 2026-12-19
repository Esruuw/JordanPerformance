using Backend.DTOs.Calendar;
using Backend.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Backend.Controllers;

[ApiController]
[Route("api/working-calendar")]
[Authorize]
public class WorkingCalendarController : ControllerBase
{
    private readonly IWorkingCalendarService _service;

    public WorkingCalendarController(IWorkingCalendarService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<WorkingCalendarDto>>> GetRange([FromQuery] DateOnly from, [FromQuery] DateOnly to)
    {
        return Ok(await _service.GetRangeAsync(from, to));
    }

    [HttpPost]
    [Authorize]
    public async Task<ActionResult<WorkingCalendarDto>> Upsert([FromBody] CreateWorkingCalendarDto dto)
    {
        return Ok(await _service.UpsertAsync(dto));
    }
}
