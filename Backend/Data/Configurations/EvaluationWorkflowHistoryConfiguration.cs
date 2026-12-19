using Backend.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Backend.Data.Configurations;

public class EvaluationWorkflowHistoryConfiguration : IEntityTypeConfiguration<EvaluationWorkflowHistory>
{
    public void Configure(EntityTypeBuilder<EvaluationWorkflowHistory> builder)
    {
        builder.ToTable("EvaluationWorkflowHistory");
        builder.HasKey(h => h.Id);
        builder.Property(h => h.ActionType).IsRequired().HasMaxLength(30);
        builder.Property(h => h.PreviousStatus).HasConversion<string>().HasMaxLength(30);
        builder.Property(h => h.NewStatus).HasConversion<string>().IsRequired().HasMaxLength(30);
        builder.Property(h => h.Comments).HasMaxLength(1000);
        builder.Property(h => h.ActionDate).IsRequired();

        builder.HasIndex(h => h.DailyEvaluationId);

        builder.HasOne(h => h.DailyEvaluation)
            .WithMany(e => e.WorkflowHistory)
            .HasForeignKey(h => h.DailyEvaluationId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(h => h.ActionByUser)
            .WithMany()
            .HasForeignKey(h => h.ActionBy)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
