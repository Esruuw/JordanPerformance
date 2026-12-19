using Backend.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Backend.Data.Configurations;

public class DailyEvaluationConfiguration : IEntityTypeConfiguration<DailyEvaluation>
{
    public void Configure(EntityTypeBuilder<DailyEvaluation> builder)
    {
        builder.ToTable("DailyEvaluations");
        builder.HasKey(e => e.Id);
        builder.Property(e => e.EvaluationDate).IsRequired();
        builder.Property(e => e.TotalWeight).HasPrecision(8, 2);
        builder.Property(e => e.MaximumTotalWeight).HasPrecision(8, 2);
        builder.Property(e => e.Status).HasConversion<string>().IsRequired().HasMaxLength(30);
        builder.Property(e => e.CreatedAt).IsRequired();

        builder.HasIndex(e => new { e.EmployeeId, e.EvaluationDate }).IsUnique();
        builder.HasIndex(e => new { e.Status, e.EvaluationDate });
        builder.HasIndex(e => e.DepartmentId);

        builder.HasOne(e => e.Employee)
            .WithMany(emp => emp.DailyEvaluations)
            .HasForeignKey(e => e.EmployeeId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(e => e.Department)
            .WithMany(d => d.DailyEvaluations)
            .HasForeignKey(e => e.DepartmentId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(e => e.EvaluatedByUser)
            .WithMany()
            .HasForeignKey(e => e.EvaluatedBy)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
