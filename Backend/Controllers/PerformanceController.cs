using Backend.DTOs.Performance;
using Backend.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Backend.Controllers;

[ApiController]
[Authorize]
public class PerformanceController : ControllerBase
{
    private readonly IPerformanceCalculationService _service;

    public PerformanceController(IPerformanceCalculationService service)
    {
        _service = service;
    }

    [HttpGet("api/performance/weekly")]
    [Authorize]
    public async Task<ActionResult<IReadOnlyList<EmployeePerformanceSummaryDto>>> GetWeekly(
        [FromQuery] DateOnly? date = null,
        [FromQuery] int? departmentId = null,
        [FromQuery] int? employeeId = null)
    {
        var refDate = date ?? DateOnly.FromDateTime(DateTime.UtcNow);
        return Ok(await _service.GetWeeklyPerformanceAsync(refDate, departmentId, employeeId));
    }

    [HttpGet("api/performance/monthly")]
    [Authorize]
    public async Task<ActionResult<IReadOnlyList<EmployeePerformanceSummaryDto>>> GetMonthly(
        [FromQuery] int? year = null,
        [FromQuery] int? month = null,
        [FromQuery] int? departmentId = null,
        [FromQuery] int? employeeId = null)
    {
        var now = DateTime.UtcNow;
        return Ok(await _service.GetMonthlyPerformanceAsync(year ?? now.Year, month ?? now.Month, departmentId, employeeId));
    }

    [HttpGet("api/performance/yearly")]
    [Authorize]
    public async Task<ActionResult<IReadOnlyList<EmployeePerformanceSummaryDto>>> GetYearly(
        [FromQuery] int? year = null,
        [FromQuery] int? departmentId = null,
        [FromQuery] int? employeeId = null)
    {
        return Ok(await _service.GetYearlyPerformanceAsync(year ?? DateTime.UtcNow.Year, departmentId, employeeId));
    }

    [HttpGet("api/my-performance")]
    public async Task<ActionResult<EmployeePerformanceSummaryDto>> GetMyPerformance(
        [FromQuery] string periodType = "monthly",
        [FromQuery] DateOnly? date = null)
    {
        return Ok(await _service.GetMyPerformanceAsync(this.GetCurrentUserId(), periodType, date));
    }
}
