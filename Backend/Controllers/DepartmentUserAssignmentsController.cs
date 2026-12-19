using Backend.DTOs.Organization;
using Backend.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Backend.Controllers;

[ApiController]
[Route("api/department-assignments")]
[Authorize]
public class DepartmentUserAssignmentsController : ControllerBase
{
    private readonly IDepartmentUserAssignmentService _service;

    public DepartmentUserAssignmentsController(IDepartmentUserAssignmentService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<DepartmentUserAssignmentDto>>> GetAll([FromQuery] int? departmentId = null)
    {
        return Ok(await _service.GetAllAsync(departmentId));
    }

    [HttpPost]
    [Authorize]
    public async Task<ActionResult<DepartmentUserAssignmentDto>> Create([FromBody] CreateDepartmentUserAssignmentDto dto)
    {
        return Ok(await _service.CreateAsync(dto));
    }

    [HttpDelete("{id:int}")]
    [Authorize]
    public async Task<IActionResult> Deactivate(int id)
    {
        await _service.DeactivateAsync(id);
        return NoContent();
    }
}
