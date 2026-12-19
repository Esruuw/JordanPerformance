using Backend.Models.Enums;

namespace Backend.Models;

public class EvaluationWorkflowHistory
{
    public long Id { get; set; }
    public long DailyEvaluationId { get; set; }
    public DailyEvaluation DailyEvaluation { get; set; } = null!;

    public Guid ActionBy { get; set; }
    public User ActionByUser { get; set; } = null!;

    public string ActionType { get; set; } = string.Empty;
    public EvaluationStatus? PreviousStatus { get; set; }
    public EvaluationStatus NewStatus { get; set; }
    public string? Comments { get; set; }
    public DateTime ActionDate { get; set; } = DateTime.UtcNow;
}
