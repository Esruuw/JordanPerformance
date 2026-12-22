using Backend.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Backend.Data.Configurations;

public class PositionEvaluationCriteriaConfiguration : IEntityTypeConfiguration<PositionEvaluationCriteria>
{
    public void Configure(EntityTypeBuilder<PositionEvaluationCriteria> builder)
    {
        builder.ToTable("PositionEvaluationCriteria", t =>
        {
            t.HasCheckConstraint("CK_PositionEvaluationCriteria_MaximumWeight", "\"MaximumWeight\" >= 0 AND \"MaximumWeight\" <= 5");
        });

        builder.HasKey(pc => pc.Id);
        builder.Property(pc => pc.MaximumWeight).HasPrecision(5, 2).IsRequired();
        builder.Property(pc => pc.DisplayOrder).IsRequired();
        builder.Property(pc => pc.EffectiveFrom).IsRequired();
        builder.Property(pc => pc.IsActive).HasDefaultValue(true);

        builder.HasIndex(pc => new { pc.PositionId, pc.EvaluationCriteriaId, pc.EffectiveFrom });

        builder.HasOne(pc => pc.Position)
            .WithMany(p => p.PositionCriteria)
            .HasForeignKey(pc => pc.PositionId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(pc => pc.EvaluationCriteria)
            .WithMany(c => c.PositionCriteria)
            .HasForeignKey(pc => pc.EvaluationCriteriaId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
