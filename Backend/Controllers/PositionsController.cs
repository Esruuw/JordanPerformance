using Backend.DTOs.Criteria;
using Backend.DTOs.Organization;
using Backend.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Backend.Controllers;

[ApiController]
[Route("api/positions")]
[Authorize]
public class PositionsController : ControllerBase
{
    private readonly IPositionService _positionService;
    private readonly IEvaluationCriteriaService _criteriaService;

    public PositionsController(IPositionService positionService, IEvaluationCriteriaService criteriaService)
    {
        _positionService = positionService;
        _criteriaService = criteriaService;
    }

    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<PositionDto>>> GetAll([FromQuery] int? departmentId = null)
    {
        return Ok(await _positionService.GetAllAsync(departmentId));
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<PositionDto>> GetById(int id)
    {
        var item = await _positionService.GetByIdAsync(id);
        return item == null ? NotFound() : Ok(item);
    }

    [HttpPost]
    [Authorize]
    public async Task<ActionResult<PositionDto>> Create([FromBody] CreatePositionDto dto)
    {
        var created = await _positionService.CreateAsync(dto);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    [HttpPut("{id:int}")]
    [Authorize]
    public async Task<ActionResult<PositionDto>> Update(int id, [FromBody] UpdatePositionDto dto)
    {
        return Ok(await _positionService.UpdateAsync(id, dto));
    }

    [HttpDelete("{id:int}")]
    [Authorize]
    public async Task<IActionResult> Delete(int id)
    {
        await _positionService.DeleteAsync(id);
        return NoContent();
    }

    [HttpGet("{id:int}/criteria")]
    public async Task<ActionResult<IReadOnlyList<PositionEvaluationCriteriaDto>>> GetCriteria(int id, [FromQuery] DateOnly? asOfDate = null)
    {
        return Ok(await _criteriaService.GetCriteriaForPositionAsync(id, asOfDate));
    }

    [HttpPost("{id:int}/criteria")]
    [Authorize]
    public async Task<ActionResult<PositionEvaluationCriteriaDto>> AssignCriterion(int id, [FromBody] AssignPositionCriterionDto dto)
    {
        return Ok(await _criteriaService.AssignCriterionToPositionAsync(id, dto));
    }
}
