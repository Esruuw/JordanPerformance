using Backend.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Backend.Data.Configurations;

public class EmployeeLeaveRecordConfiguration : IEntityTypeConfiguration<EmployeeLeaveRecord>
{
    public void Configure(EntityTypeBuilder<EmployeeLeaveRecord> builder)
    {
        builder.ToTable("EmployeeLeaveRecords", t =>
        {
            t.HasCheckConstraint("CK_EmployeeLeaveRecords_Dates", "\"StartDate\" <= \"EndDate\"");
        });

        builder.HasKey(l => l.Id);
        builder.Property(l => l.LeaveType).IsRequired().HasMaxLength(50);
        builder.Property(l => l.StartDate).IsRequired();
        builder.Property(l => l.EndDate).IsRequired();
        builder.Property(l => l.Status).IsRequired().HasMaxLength(30);
        builder.Property(l => l.Reason).HasMaxLength(500);
        builder.Property(l => l.CreatedAt).IsRequired();

        builder.HasOne(l => l.Employee)
            .WithMany(e => e.LeaveRecords)
            .HasForeignKey(l => l.EmployeeId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(l => l.ApprovedByUser)
            .WithMany()
            .HasForeignKey(l => l.ApprovedBy)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
