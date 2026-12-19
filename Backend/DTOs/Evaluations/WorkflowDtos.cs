using System.ComponentModel.DataAnnotations;

namespace Backend.DTOs.Evaluations;

public class WorkflowHistoryDto
{
    public long Id { get; set; }
    public long DailyEvaluationId { get; set; }
    public Guid ActionBy { get; set; }
    public string ActionByUsername { get; set; } = string.Empty;
    public string ActionType { get; set; } = string.Empty;
    public string? PreviousStatus { get; set; }
    public string NewStatus { get; set; } = string.Empty;
    public string? Comments { get; set; }
    public DateTime ActionDate { get; set; }
}

public class WorkflowActionDto
{
    [MaxLength(1000)]
    public string? Comments { get; set; }
}

public class WorkflowReturnDto
{
    [Required, MaxLength(1000)]
    public string Comments { get; set; } = string.Empty;
}
