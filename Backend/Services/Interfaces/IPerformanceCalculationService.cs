using Backend.DTOs.Performance;

namespace Backend.Services.Interfaces;

public interface IPerformanceCalculationService
{
    Task<IReadOnlyList<EmployeePerformanceSummaryDto>> GetWeeklyPerformanceAsync(DateOnly dateInWeek, int? departmentId = null, int? employeeId = null);
    Task<IReadOnlyList<EmployeePerformanceSummaryDto>> GetMonthlyPerformanceAsync(int year, int month, int? departmentId = null, int? employeeId = null);
    Task<IReadOnlyList<EmployeePerformanceSummaryDto>> GetYearlyPerformanceAsync(int year, int? departmentId = null, int? employeeId = null);
    Task<EmployeePerformanceSummaryDto> GetMyPerformanceAsync(Guid userId, string periodType, DateOnly? referenceDate = null);
}
