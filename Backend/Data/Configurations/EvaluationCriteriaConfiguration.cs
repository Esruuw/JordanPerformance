using Backend.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Backend.Data.Configurations;

public class EvaluationCriteriaConfiguration : IEntityTypeConfiguration<EvaluationCriteria>
{
    public void Configure(EntityTypeBuilder<EvaluationCriteria> builder)
    {
        builder.ToTable("EvaluationCriteria", t =>
        {
            t.HasCheckConstraint("CK_EvaluationCriteria_DefaultMaximumWeight", "\"DefaultMaximumWeight\" >= 0 AND \"DefaultMaximumWeight\" <= 5");
        });

        builder.HasKey(c => c.Id);
        builder.Property(c => c.Name).IsRequired().HasMaxLength(250);
        builder.Property(c => c.Description).HasMaxLength(1000);
        builder.Property(c => c.DefaultMaximumWeight).HasPrecision(5, 2).HasDefaultValue(5.00m);
        builder.Property(c => c.IsActive).HasDefaultValue(true);
        builder.Property(c => c.CreatedAt).IsRequired();

        builder.HasOne(c => c.Department)
            .WithMany()
            .HasForeignKey(c => c.DepartmentId)
            .OnDelete(DeleteBehavior.SetNull);
    }
}
