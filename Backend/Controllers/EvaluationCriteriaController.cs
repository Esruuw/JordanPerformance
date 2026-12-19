using Backend.DTOs.Criteria;
using Backend.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Backend.Controllers;

[ApiController]
[Route("api/evaluation-criteria")]
[Authorize]
public class EvaluationCriteriaController : ControllerBase
{
    private readonly IEvaluationCriteriaService _service;

    public EvaluationCriteriaController(IEvaluationCriteriaService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<EvaluationCriteriaDto>>> GetAll([FromQuery] int? departmentId = null)
    {
        return Ok(await _service.GetAllAsync(departmentId));
    }

    [HttpPost]
    [Authorize]
    public async Task<ActionResult<EvaluationCriteriaDto>> Create([FromBody] CreateEvaluationCriteriaDto dto)
    {
        return Ok(await _service.CreateAsync(dto));
    }

    [HttpPut("{id:int}")]
    [Authorize]
    public async Task<ActionResult<EvaluationCriteriaDto>> Update(int id, [FromBody] UpdateEvaluationCriteriaDto dto)
    {
        return Ok(await _service.UpdateAsync(id, dto));
    }
}
