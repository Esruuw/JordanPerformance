using Backend.DTOs.Organization;
using Backend.Models;
using Backend.Repositories.Interfaces;
using Backend.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace Backend.Services.Implementations;

public class EmployeeService : IEmployeeService
{
    private readonly IEmployeeRepository _employeeRepository;
    private readonly IDepartmentRepository _departmentRepository;

    public EmployeeService(
        IEmployeeRepository employeeRepository,
        IDepartmentRepository departmentRepository)
    {
        _employeeRepository = employeeRepository;
        _departmentRepository = departmentRepository;
    }

    public async Task<IReadOnlyList<EmployeeDto>> GetAllAsync(int? departmentId = null, int? employeeId = null)
    {
        var list = await _employeeRepository.GetAllWithDetailsAsync(departmentId, employeeId);
        return list.Select(MapToDto).ToList();
    }

    public async Task<EmployeeDto?> GetByIdAsync(int id)
    {
        var emp = await _employeeRepository.GetByIdWithDetailsAsync(id);
        return emp == null ? null : MapToDto(emp);
    }

    public async Task<EmployeeDto> CreateAsync(CreateEmployeeDto dto)
    {
        if (await _employeeRepository.ExistsAsync(e => e.EmployeeCode == dto.EmployeeCode))
            throw new InvalidOperationException($"EmployeeCode '{dto.EmployeeCode}' already exists.");

        if (dto.UserId.HasValue && await _employeeRepository.ExistsAsync(e => e.UserId == dto.UserId))
            throw new InvalidOperationException("This user is already linked to another employee.");

        var dept = await _departmentRepository.GetByIdAsync(dto.DepartmentId)
            ?? throw new KeyNotFoundException($"Department {dto.DepartmentId} not found.");

        var entity = new Employee
        {
            UserId = dto.UserId,
            EmployeeCode = dto.EmployeeCode.Trim(),
            FirstName = dto.FirstName.Trim(),
            MiddleName = dto.MiddleName?.Trim(),
            LastName = dto.LastName.Trim(),
            Gender = dto.Gender?.Trim(),
            EducationalQualification = dto.EducationalQualification?.Trim(),
            ProfessionalSpecialty = dto.ProfessionalSpecialty?.Trim(),
            EmploymentDate = dto.EmploymentDate,
            DepartmentId = dto.DepartmentId,
            EmploymentStatus = dto.EmploymentStatus.Trim(),
            CreatedAt = DateTime.UtcNow
        };

        await _employeeRepository.AddAsync(entity);
        await _employeeRepository.SaveChangesAsync();

        entity.Department = dept;
        return MapToDto(entity);
    }

    public async Task<EmployeeDto> UpdateAsync(int id, UpdateEmployeeDto dto)
    {
        var entity = await _employeeRepository.GetByIdWithDetailsAsync(id)
            ?? throw new KeyNotFoundException($"Employee {id} not found.");

        if (await _employeeRepository.ExistsAsync(e => e.EmployeeCode == dto.EmployeeCode && e.Id != id))
            throw new InvalidOperationException($"EmployeeCode '{dto.EmployeeCode}' already exists.");

        if (dto.UserId.HasValue && await _employeeRepository.ExistsAsync(e => e.UserId == dto.UserId && e.Id != id))
            throw new InvalidOperationException("This user is already linked to another employee.");

        var dept = await _departmentRepository.GetByIdAsync(dto.DepartmentId)
            ?? throw new KeyNotFoundException($"Department {dto.DepartmentId} not found.");

        entity.UserId = dto.UserId;
        entity.EmployeeCode = dto.EmployeeCode.Trim();
        entity.FirstName = dto.FirstName.Trim();
        entity.MiddleName = dto.MiddleName?.Trim();
        entity.LastName = dto.LastName.Trim();
        entity.Gender = dto.Gender?.Trim();
        entity.EducationalQualification = dto.EducationalQualification?.Trim();
        entity.ProfessionalSpecialty = dto.ProfessionalSpecialty?.Trim();
        entity.DepartmentId = dto.DepartmentId;
        entity.EmploymentDate = dto.EmploymentDate;
        entity.EmploymentStatus = dto.EmploymentStatus.Trim();
        entity.UpdatedAt = DateTime.UtcNow;

        _employeeRepository.Update(entity);
        await _employeeRepository.SaveChangesAsync();

        entity.Department = dept;
        return MapToDto(entity);
    }

    public async Task DeleteAsync(int id)
    {
        var entity = await _employeeRepository.GetByIdWithDetailsAsync(id)
            ?? throw new KeyNotFoundException($"Employee {id} not found.");
        _employeeRepository.Remove(entity);
        try
        {
            await _employeeRepository.SaveChangesAsync();
        }
        catch (DbUpdateException)
        {
            throw new InvalidOperationException("This employee has evaluation or leave history and cannot be deleted. Change their employment status to Inactive instead.");
        }
    }

    private static EmployeeDto MapToDto(Employee e) => new()
    {
        Id = e.Id,
        UserId = e.UserId,
        EmployeeCode = e.EmployeeCode,
        FirstName = e.FirstName,
        MiddleName = e.MiddleName,
        LastName = e.LastName,
        Gender = e.Gender,
        EducationalQualification = e.EducationalQualification,
        ProfessionalSpecialty = e.ProfessionalSpecialty,
        EmploymentDate = e.EmploymentDate,
        DepartmentId = e.DepartmentId,
        DepartmentName = e.Department?.Name ?? string.Empty,
        EmploymentStatus = e.EmploymentStatus,
        CreatedAt = e.CreatedAt,
        UpdatedAt = e.UpdatedAt
    };
}
