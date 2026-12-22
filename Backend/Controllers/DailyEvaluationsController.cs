using Backend.DTOs.Evaluations;
using Backend.Models.Enums;
using Backend.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Backend.Controllers;

[ApiController]
[Route("api/daily-evaluations")]
[Authorize]
public class DailyEvaluationsController : ControllerBase
{
    private readonly IDailyEvaluationService _evaluationService;
    private readonly IEvaluationWorkflowService _workflowService;

    public DailyEvaluationsController(IDailyEvaluationService evaluationService, IEvaluationWorkflowService workflowService)
    {
        _evaluationService = evaluationService;
        _workflowService = workflowService;
    }

    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<DailyEvaluationDto>>> GetAll(
        [FromQuery] int? departmentId = null,
        [FromQuery] int? employeeId = null,
        [FromQuery] DateOnly? from = null,
        [FromQuery] DateOnly? to = null,
        [FromQuery] EvaluationStatus? status = null)
    {
        return Ok(await _evaluationService.GetAllAsync(departmentId, employeeId, from, to, status));
    }

    [HttpGet("{id:long}")]
    public async Task<ActionResult<DailyEvaluationDto>> GetById(long id)
    {
        var item = await _evaluationService.GetByIdAsync(id);
        return item == null ? NotFound() : Ok(item);
    }

    [HttpPost]
    [Authorize]
    public async Task<ActionResult<DailyEvaluationDto>> Create([FromBody] CreateDailyEvaluationDto dto)
    {
        var created = await _evaluationService.CreateAsync(dto, this.GetCurrentUserId(), this.IsAdmin() || User.IsInRole("DepartmentController"));
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    [HttpPut("{id:long}")]
    [Authorize]
    public async Task<ActionResult<DailyEvaluationDto>> Update(long id, [FromBody] UpdateDailyEvaluationDto dto)
    {
        return Ok(await _evaluationService.UpdateAsync(id, dto, this.GetCurrentUserId(), this.IsAdmin() || User.IsInRole("DepartmentController")));
    }

    [HttpPost("{id:long}/submit")]
    [Authorize]
    public async Task<ActionResult<DailyEvaluationDto>> Submit(long id, [FromBody] WorkflowActionDto? dto = null)
    {
        return Ok(await _workflowService.SubmitAsync(id, this.GetCurrentUserId(), this.IsAdmin() || User.IsInRole("DepartmentController"), dto));
    }
}
