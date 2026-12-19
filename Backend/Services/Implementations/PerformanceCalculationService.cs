using Backend.DTOs.Performance;
using Backend.Models;
using Backend.Models.Enums;
using Backend.Repositories.Interfaces;
using Backend.Services.Interfaces;

namespace Backend.Services.Implementations;

public class PerformanceCalculationService : IPerformanceCalculationService
{
    private readonly IDailyEvaluationRepository _evaluationRepository;
    private readonly IEmployeeRepository _employeeRepository;
    private readonly IWorkingCalendarRepository _calendarRepository;
    private readonly IEmployeeLeaveRecordRepository _leaveRepository;

    public PerformanceCalculationService(
        IDailyEvaluationRepository evaluationRepository,
        IEmployeeRepository employeeRepository,
        IWorkingCalendarRepository calendarRepository,
        IEmployeeLeaveRecordRepository leaveRepository)
    {
        _evaluationRepository = evaluationRepository;
        _employeeRepository = employeeRepository;
        _calendarRepository = calendarRepository;
        _leaveRepository = leaveRepository;
    }

    public async Task<IReadOnlyList<EmployeePerformanceSummaryDto>> GetWeeklyPerformanceAsync(DateOnly dateInWeek, int? departmentId = null, int? employeeId = null)
    {
        var diff = ((int)dateInWeek.DayOfWeek - (int)DayOfWeek.Monday + 7) % 7;
        var start = dateInWeek.AddDays(-diff);
        var end = start.AddDays(6);
        return await CalculatePeriodSummaryAsync("Weekly", start, end, departmentId, employeeId);
    }

    public async Task<IReadOnlyList<EmployeePerformanceSummaryDto>> GetMonthlyPerformanceAsync(int year, int month, int? departmentId = null, int? employeeId = null)
    {
        var start = new DateOnly(year, month, 1);
        var end = start.AddMonths(1).AddDays(-1);
        return await CalculatePeriodSummaryAsync("Monthly", start, end, departmentId, employeeId);
    }

    public async Task<IReadOnlyList<EmployeePerformanceSummaryDto>> GetYearlyPerformanceAsync(int year, int? departmentId = null, int? employeeId = null)
    {
        var start = new DateOnly(year, 1, 1);
        var end = new DateOnly(year, 12, 31);
        return await CalculatePeriodSummaryAsync("Yearly", start, end, departmentId, employeeId);
    }

    public async Task<EmployeePerformanceSummaryDto> GetMyPerformanceAsync(Guid userId, string periodType, DateOnly? referenceDate = null)
    {
        var employee = await _employeeRepository.GetByUserIdWithDetailsAsync(userId)
            ?? throw new KeyNotFoundException("No employee profile is linked to the current user.");

        var refDate = referenceDate ?? DateOnly.FromDateTime(DateTime.UtcNow);
        IReadOnlyList<EmployeePerformanceSummaryDto> results = periodType.ToLowerInvariant() switch
        {
            "weekly" => await GetWeeklyPerformanceAsync(refDate, null, employee.Id),
            "monthly" => await GetMonthlyPerformanceAsync(refDate.Year, refDate.Month, null, employee.Id),
            "yearly" => await GetYearlyPerformanceAsync(refDate.Year, null, employee.Id),
            _ => throw new InvalidOperationException("periodType must be 'weekly', 'monthly', or 'yearly'.")
        };

        return results.First();
    }

    private async Task<IReadOnlyList<EmployeePerformanceSummaryDto>> CalculatePeriodSummaryAsync(
        string periodType,
        DateOnly start,
        DateOnly end,
        int? departmentId,
        int? employeeId)
    {
        var employees = employeeId.HasValue
            ? (await _employeeRepository.GetByIdWithDetailsAsync(employeeId.Value) is { } single
                ? new List<Employee> { single }
                : new List<Employee>())
            : (await _employeeRepository.GetAllWithDetailsAsync(departmentId)).ToList();

        var approvedEvaluations = await _evaluationRepository.GetApprovedInRangeAsync(departmentId, start, end);
        var evalsByEmployee = approvedEvaluations.GroupBy(e => e.EmployeeId).ToDictionary(g => g.Key, g => g.ToList());

        var calendarEntries = await _calendarRepository.GetRangeAsync(start, end);
        var nonWorkingDates = calendarEntries
            .Where(c => c.DayType == DayType.Weekend || c.DayType == DayType.PublicHoliday)
            .Select(c => c.CalendarDate)
            .ToHashSet();

        var workingDates = new List<DateOnly>();
        for (var d = start; d <= end; d = d.AddDays(1))
        {
            if (!nonWorkingDates.Contains(d))
                workingDates.Add(d);
        }

        var summaries = new List<EmployeePerformanceSummaryDto>();

        foreach (var emp in employees)
        {
            var evals = evalsByEmployee.TryGetValue(emp.Id, out var list) ? list : new List<DailyEvaluation>();
            var leaves = await _leaveRepository.GetApprovedLeavesInRangeAsync(emp.Id, start, end);

            var leaveDates = new HashSet<DateOnly>();
            foreach (var leave in leaves)
            {
                var lStart = leave.StartDate < start ? start : leave.StartDate;
                var lEnd = leave.EndDate > end ? end : leave.EndDate;
                for (var d = lStart; d <= lEnd; d = d.AddDays(1))
                {
                    if (!nonWorkingDates.Contains(d))
                        leaveDates.Add(d);
                }
            }

            var evaluatedDates = evals.Select(e => e.EvaluationDate).ToHashSet();
            var expectedWorkingDays = workingDates.Count(d => d >= emp.EmploymentDate);
            var approvedLeaveDays = leaveDates.Count(d => d >= emp.EmploymentDate);
            var missingDays = workingDates.Count(d =>
                d >= emp.EmploymentDate &&
                !leaveDates.Contains(d) &&
                !evaluatedDates.Contains(d));

            var approvedCount = evals.Count;
            var sumTotal = evals.Sum(e => e.TotalWeight);
            var sumMax = evals.Sum(e => e.MaximumTotalWeight);

            // Days without evaluations are excluded from the average denominator
            var avgWeight = approvedCount > 0 ? Math.Round(sumTotal / approvedCount, 2) : 0m;
            var avgMax = approvedCount > 0 ? Math.Round(sumMax / approvedCount, 2) : 0m;
            var pct = sumMax > 0 ? Math.Round((sumTotal / sumMax) * 100, 2) : 0m;

            summaries.Add(new EmployeePerformanceSummaryDto
            {
                EmployeeId = emp.Id,
                EmployeeCode = emp.EmployeeCode,
                EmployeeName = $"{emp.FirstName} {emp.LastName}",
                DepartmentName = emp.Department?.Name ?? string.Empty,
                PeriodType = periodType,
                PeriodStart = start,
                PeriodEnd = end,
                ApprovedEvaluatedDays = approvedCount,
                ExpectedWorkingDays = expectedWorkingDays,
                ApprovedLeaveDays = approvedLeaveDays,
                MissingEvaluationDays = missingDays,
                SumTotalWeight = sumTotal,
                SumMaximumTotalWeight = sumMax,
                AverageDailyWeight = avgWeight,
                AverageMaximumWeight = avgMax,
                Percentage = pct
            });
        }

        return summaries;
    }
}
