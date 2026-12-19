namespace Backend.DTOs.Performance;

public class EmployeePerformanceSummaryDto
{
    public int EmployeeId { get; set; }
    public string EmployeeCode { get; set; } = string.Empty;
    public string EmployeeName { get; set; } = string.Empty;
    public string DepartmentName { get; set; } = string.Empty;
    public string PeriodType { get; set; } = string.Empty;
    public DateOnly PeriodStart { get; set; }
    public DateOnly PeriodEnd { get; set; }
    public int ApprovedEvaluatedDays { get; set; }
    public int ExpectedWorkingDays { get; set; }
    public int ApprovedLeaveDays { get; set; }
    public int MissingEvaluationDays { get; set; }
    public decimal SumTotalWeight { get; set; }
    public decimal SumMaximumTotalWeight { get; set; }
    public decimal AverageDailyWeight { get; set; }
    public decimal AverageMaximumWeight { get; set; }
    public decimal Percentage { get; set; }
}

public class DailyPerformanceItemDto
{
    public long EvaluationId { get; set; }
    public DateOnly EvaluationDate { get; set; }
    public decimal TotalWeight { get; set; }
    public decimal MaximumTotalWeight { get; set; }
    public decimal Percentage { get; set; }
    public string Status { get; set; } = string.Empty;
}
