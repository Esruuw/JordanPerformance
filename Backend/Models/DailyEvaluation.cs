using Backend.Models.Enums;

namespace Backend.Models;

public class DailyEvaluation
{
    public long Id { get; set; }
    public int EmployeeId { get; set; }
    public Employee Employee { get; set; } = null!;

    public DateOnly EvaluationDate { get; set; }

    public int DepartmentId { get; set; }
    public Department Department { get; set; } = null!;

    public Guid EvaluatedBy { get; set; }
    public User EvaluatedByUser { get; set; } = null!;

    public decimal TotalWeight { get; set; }
    public decimal MaximumTotalWeight { get; set; }
    public EvaluationStatus Status { get; set; } = EvaluationStatus.Draft;
    public DateTime? SubmittedAt { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }

    public ICollection<DailyEvaluationDetail> Details { get; set; } = new List<DailyEvaluationDetail>();
    public ICollection<EvaluationWorkflowHistory> WorkflowHistory { get; set; } = new List<EvaluationWorkflowHistory>();
}
