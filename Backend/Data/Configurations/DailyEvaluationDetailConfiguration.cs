using Backend.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Backend.Data.Configurations;

public class DailyEvaluationDetailConfiguration : IEntityTypeConfiguration<DailyEvaluationDetail>
{
    public void Configure(EntityTypeBuilder<DailyEvaluationDetail> builder)
    {
        builder.ToTable("DailyEvaluationDetails", t =>
        {
            t.HasCheckConstraint("CK_DailyEvaluationDetails_Weight_Min", "\"Weight\" >= 0");
            t.HasCheckConstraint("CK_DailyEvaluationDetails_Weight_Max", "\"Weight\" <= \"MaximumWeight\"");
            t.HasCheckConstraint("CK_DailyEvaluationDetails_MaximumWeight", "\"MaximumWeight\" <= 5");
        });

        builder.HasKey(d => d.Id);
        builder.Property(d => d.CriterionNameSnapshot).IsRequired().HasMaxLength(250);
        builder.Property(d => d.Weight).HasPrecision(5, 2).IsRequired();
        builder.Property(d => d.MaximumWeight).HasPrecision(5, 2).IsRequired();
        builder.Property(d => d.CreatedAt).IsRequired();

        builder.HasIndex(d => new { d.DailyEvaluationId, d.EvaluationCriteriaId }).IsUnique();

        builder.HasOne(d => d.DailyEvaluation)
            .WithMany(e => e.Details)
            .HasForeignKey(d => d.DailyEvaluationId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(d => d.EvaluationCriteria)
            .WithMany(c => c.EvaluationDetails)
            .HasForeignKey(d => d.EvaluationCriteriaId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
