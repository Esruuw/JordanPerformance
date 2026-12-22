using Backend.DTOs.Evaluations;
using Backend.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Backend.Controllers;

[ApiController]
[Route("api/evaluations")]
[Authorize]
public class EvaluationsWorkflowController : ControllerBase
{
    private readonly IEvaluationWorkflowService _workflowService;
    private readonly IRolePermissionService _rolePermissions;

    public EvaluationsWorkflowController(IEvaluationWorkflowService workflowService, IRolePermissionService rolePermissions)
    {
        _workflowService = workflowService;
        _rolePermissions = rolePermissions;
    }

    [HttpGet("pending-checking")]
    [Authorize]
    public async Task<ActionResult<IReadOnlyList<DailyEvaluationDto>>> GetPendingChecking()
    {
        return Ok(await _workflowService.GetPendingCheckingAsync(this.GetCurrentUserId(), this.IsAdmin()));
    }

    [HttpPost("{id:long}/check")]
    [Authorize]
    public async Task<ActionResult<DailyEvaluationDto>> Check(long id, [FromBody] WorkflowActionDto? dto = null)
    {
        await EnsureEvaluationAccessAsync("Checked");
        return Ok(await _workflowService.CheckAsync(id, this.GetCurrentUserId(), this.IsAdmin(), dto));
    }

    [HttpPost("{id:long}/return-by-manager")]
    [Authorize]
    public async Task<ActionResult<DailyEvaluationDto>> ReturnByManager(long id, [FromBody] WorkflowReturnDto dto)
    {
        await EnsureEvaluationAccessAsync("Checked");
        return Ok(await _workflowService.ReturnByManagerAsync(id, this.GetCurrentUserId(), this.IsAdmin(), dto));
    }

    [HttpGet("pending-approval")]
    [Authorize]
    public async Task<ActionResult<IReadOnlyList<DailyEvaluationDto>>> GetPendingApproval()
    {
        return Ok(await _workflowService.GetPendingApprovalAsync());
    }

    [HttpPost("{id:long}/approve")]
    [Authorize]
    public async Task<ActionResult<DailyEvaluationDto>> Approve(long id, [FromBody] WorkflowActionDto? dto = null)
    {
        await EnsureEvaluationAccessAsync("Approved");
        return Ok(await _workflowService.ApproveAsync(id, this.GetCurrentUserId(), dto));
    }

    [HttpPost("{id:long}/return-by-hr")]
    [Authorize]
    public async Task<ActionResult<DailyEvaluationDto>> ReturnByHR(long id, [FromBody] WorkflowReturnDto dto)
    {
        await EnsureEvaluationAccessAsync("Approved");
        return Ok(await _workflowService.ReturnByHRAsync(id, this.GetCurrentUserId(), dto));
    }

    private async Task EnsureEvaluationAccessAsync(string requiredAccess)
    {
        if (this.IsAdmin()) return;
        var access = await _rolePermissions.GetUserAccessLevelAsync(this.GetCurrentUserId(), "evaluations");
        if (!string.Equals(access, requiredAccess, StringComparison.OrdinalIgnoreCase) &&
            !string.Equals(access, "Full", StringComparison.OrdinalIgnoreCase))
            throw new UnauthorizedAccessException($"Evaluation access '{requiredAccess}' is required.");
    }
}
