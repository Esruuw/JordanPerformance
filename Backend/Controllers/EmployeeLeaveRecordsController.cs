using Backend.DTOs.Calendar;
using Backend.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Backend.Controllers;

[ApiController]
[Route("api/leave-records")]
[Authorize]
public class EmployeeLeaveRecordsController : ControllerBase
{
    private readonly IEmployeeLeaveRecordService _service;

    public EmployeeLeaveRecordsController(IEmployeeLeaveRecordService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<EmployeeLeaveRecordDto>>> GetAll([FromQuery] int? employeeId = null)
    {
        return Ok(await _service.GetAllAsync(employeeId));
    }

    [HttpPost]
    public async Task<ActionResult<EmployeeLeaveRecordDto>> Create([FromBody] CreateEmployeeLeaveRecordDto dto)
    {
        return Ok(await _service.CreateAsync(dto));
    }

    [HttpPost("{id:int}/status")]
    [Authorize]
    public async Task<ActionResult<EmployeeLeaveRecordDto>> UpdateStatus(int id, [FromBody] UpdateLeaveStatusDto dto)
    {
        return Ok(await _service.UpdateStatusAsync(id, dto, this.GetCurrentUserId()));
    }
}
