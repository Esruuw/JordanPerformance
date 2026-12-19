using Backend.DTOs.Evaluations;
using Backend.Models;

namespace Backend.Services.Implementations;

internal static class EvaluationMapper
{
    public static DailyEvaluationDto MapToDto(DailyEvaluation e) => new()
    {
        Id = e.Id,
        EmployeeId = e.EmployeeId,
        EmployeeCode = e.Employee?.EmployeeCode ?? string.Empty,
        EmployeeName = e.Employee != null ? $"{e.Employee.FirstName} {e.Employee.LastName}" : string.Empty,
        EvaluationDate = e.EvaluationDate,
        DepartmentId = e.DepartmentId,
        DepartmentName = e.Department?.Name ?? string.Empty,
        EvaluatedBy = e.EvaluatedBy,
        EvaluatedByUsername = e.EvaluatedByUser?.Username ?? string.Empty,
        TotalWeight = e.TotalWeight,
        MaximumTotalWeight = e.MaximumTotalWeight,
        Status = e.Status.ToString(),
        SubmittedAt = e.SubmittedAt,
        CreatedAt = e.CreatedAt,
        UpdatedAt = e.UpdatedAt,
        Details = e.Details.Select(d => new DailyEvaluationDetailDto
        {
            Id = d.Id,
            EvaluationCriteriaId = d.EvaluationCriteriaId,
            CriterionNameSnapshot = d.CriterionNameSnapshot,
            Weight = d.Weight,
            MaximumWeight = d.MaximumWeight
        }).ToList(),
        WorkflowHistory = e.WorkflowHistory
            .OrderBy(h => h.ActionDate)
            .Select(h => new WorkflowHistoryDto
            {
                Id = h.Id,
                DailyEvaluationId = h.DailyEvaluationId,
                ActionBy = h.ActionBy,
                ActionByUsername = h.ActionByUser?.Username ?? string.Empty,
                ActionType = h.ActionType,
                PreviousStatus = h.PreviousStatus?.ToString(),
                NewStatus = h.NewStatus.ToString(),
                Comments = h.Comments,
                ActionDate = h.ActionDate
            }).ToList()
    };
}
