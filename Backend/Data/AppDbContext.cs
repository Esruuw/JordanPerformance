using Backend.Models;
using Microsoft.EntityFrameworkCore;

namespace Backend.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    public DbSet<User> Users => Set<User>();
    public DbSet<Role> Roles => Set<Role>();
    public DbSet<RoleModulePermission> RoleModulePermissions => Set<RoleModulePermission>();
    public DbSet<UserRole> UserRoles => Set<UserRole>();
    public DbSet<Department> Departments => Set<Department>();
    public DbSet<Position> Positions => Set<Position>();
    public DbSet<Employee> Employees => Set<Employee>();
    public DbSet<DepartmentUserAssignment> DepartmentUserAssignments => Set<DepartmentUserAssignment>();
    public DbSet<EvaluationCriteria> EvaluationCriteria => Set<EvaluationCriteria>();
    public DbSet<PositionEvaluationCriteria> PositionEvaluationCriteria => Set<PositionEvaluationCriteria>();
    public DbSet<WorkingCalendar> WorkingCalendar => Set<WorkingCalendar>();
    public DbSet<EmployeeLeaveRecord> EmployeeLeaveRecords => Set<EmployeeLeaveRecord>();
    public DbSet<DailyEvaluation> DailyEvaluations => Set<DailyEvaluation>();
    public DbSet<DailyEvaluationDetail> DailyEvaluationDetails => Set<DailyEvaluationDetail>();
    public DbSet<EvaluationWorkflowHistory> EvaluationWorkflowHistory => Set<EvaluationWorkflowHistory>();
    public DbSet<Notification> Notifications => Set<Notification>();
    public DbSet<AuditLog> AuditLogs => Set<AuditLog>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(AppDbContext).Assembly);
    }
}
