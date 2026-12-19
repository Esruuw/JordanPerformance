namespace Backend.Models;

public class EvaluationCriteria
{
    public int Id { get; set; }
    public int? DepartmentId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public decimal DefaultMaximumWeight { get; set; } = 5.00m;
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }

    public Department? Department { get; set; }
    public ICollection<PositionEvaluationCriteria> PositionCriteria { get; set; } = new List<PositionEvaluationCriteria>();
    public ICollection<DailyEvaluationDetail> EvaluationDetails { get; set; } = new List<DailyEvaluationDetail>();
}
