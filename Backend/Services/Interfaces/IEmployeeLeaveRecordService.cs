using Backend.DTOs.Calendar;

namespace Backend.Services.Interfaces;

public interface IEmployeeLeaveRecordService
{
    Task<IReadOnlyList<EmployeeLeaveRecordDto>> GetAllAsync(int? employeeId = null);
    Task<EmployeeLeaveRecordDto> CreateAsync(CreateEmployeeLeaveRecordDto dto);
    Task<EmployeeLeaveRecordDto> UpdateStatusAsync(int id, UpdateLeaveStatusDto dto, Guid approverUserId);
}
