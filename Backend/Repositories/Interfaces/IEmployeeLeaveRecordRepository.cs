using Backend.Models;

namespace Backend.Repositories.Interfaces;

public interface IEmployeeLeaveRecordRepository : IGenericRepository<EmployeeLeaveRecord>
{
    Task<IReadOnlyList<EmployeeLeaveRecord>> GetByEmployeeAsync(int? employeeId = null);
    Task<IReadOnlyList<EmployeeLeaveRecord>> GetApprovedLeavesInRangeAsync(int employeeId, DateOnly from, DateOnly to);
    Task<bool> HasApprovedLeaveOnDateAsync(int employeeId, DateOnly date);
}
