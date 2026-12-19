using Backend.DTOs.Calendar;
using Backend.Models;
using Backend.Repositories.Interfaces;
using Backend.Services.Interfaces;

namespace Backend.Services.Implementations;

public class EmployeeLeaveRecordService : IEmployeeLeaveRecordService
{
    private readonly IEmployeeLeaveRecordRepository _leaveRepository;
    private readonly IEmployeeRepository _employeeRepository;

    public EmployeeLeaveRecordService(IEmployeeLeaveRecordRepository leaveRepository, IEmployeeRepository employeeRepository)
    {
        _leaveRepository = leaveRepository;
        _employeeRepository = employeeRepository;
    }

    public async Task<IReadOnlyList<EmployeeLeaveRecordDto>> GetAllAsync(int? employeeId = null)
    {
        var list = await _leaveRepository.GetByEmployeeAsync(employeeId);
        return list.Select(l => new EmployeeLeaveRecordDto
        {
            Id = l.Id,
            EmployeeId = l.EmployeeId,
            EmployeeName = l.Employee != null ? $"{l.Employee.FirstName} {l.Employee.LastName}" : string.Empty,
            LeaveType = l.LeaveType,
            StartDate = l.StartDate,
            EndDate = l.EndDate,
            Status = l.Status,
            Reason = l.Reason,
            ApprovedBy = l.ApprovedBy,
            CreatedAt = l.CreatedAt
        }).ToList();
    }

    public async Task<EmployeeLeaveRecordDto> CreateAsync(CreateEmployeeLeaveRecordDto dto)
    {
        if (dto.EndDate < dto.StartDate)
            throw new InvalidOperationException("EndDate cannot be earlier than StartDate.");

        var employee = await _employeeRepository.GetByIdAsync(dto.EmployeeId)
            ?? throw new KeyNotFoundException($"Employee {dto.EmployeeId} not found.");

        var entity = new EmployeeLeaveRecord
        {
            EmployeeId = dto.EmployeeId,
            LeaveType = dto.LeaveType.Trim(),
            StartDate = dto.StartDate,
            EndDate = dto.EndDate,
            Status = "Pending",
            Reason = dto.Reason?.Trim(),
            CreatedAt = DateTime.UtcNow
        };

        await _leaveRepository.AddAsync(entity);
        await _leaveRepository.SaveChangesAsync();

        return new EmployeeLeaveRecordDto
        {
            Id = entity.Id,
            EmployeeId = entity.EmployeeId,
            EmployeeName = $"{employee.FirstName} {employee.LastName}",
            LeaveType = entity.LeaveType,
            StartDate = entity.StartDate,
            EndDate = entity.EndDate,
            Status = entity.Status,
            Reason = entity.Reason,
            ApprovedBy = entity.ApprovedBy,
            CreatedAt = entity.CreatedAt
        };
    }

    public async Task<EmployeeLeaveRecordDto> UpdateStatusAsync(int id, UpdateLeaveStatusDto dto, Guid approverUserId)
    {
        var entity = await _leaveRepository.GetByIdAsync(id)
            ?? throw new KeyNotFoundException($"Leave record {id} not found.");

        var employee = await _employeeRepository.GetByIdAsync(entity.EmployeeId);

        entity.Status = dto.Status.Trim();
        entity.ApprovedBy = approverUserId;
        _leaveRepository.Update(entity);
        await _leaveRepository.SaveChangesAsync();

        return new EmployeeLeaveRecordDto
        {
            Id = entity.Id,
            EmployeeId = entity.EmployeeId,
            EmployeeName = employee != null ? $"{employee.FirstName} {employee.LastName}" : string.Empty,
            LeaveType = entity.LeaveType,
            StartDate = entity.StartDate,
            EndDate = entity.EndDate,
            Status = entity.Status,
            Reason = entity.Reason,
            ApprovedBy = entity.ApprovedBy,
            CreatedAt = entity.CreatedAt
        };
    }
}
