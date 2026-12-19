using Backend.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Backend.Data.Configurations;

public class DepartmentUserAssignmentConfiguration : IEntityTypeConfiguration<DepartmentUserAssignment>
{
    public void Configure(EntityTypeBuilder<DepartmentUserAssignment> builder)
    {
        builder.ToTable("DepartmentUserAssignments");
        builder.HasKey(a => a.Id);

        builder.Property(a => a.AssignmentType)
            .HasConversion<string>()
            .IsRequired()
            .HasMaxLength(30);

        builder.Property(a => a.EffectiveFrom).IsRequired();
        builder.Property(a => a.IsActive).HasDefaultValue(true);
        builder.Property(a => a.AssignedAt).IsRequired();

        builder.HasIndex(a => new { a.DepartmentId, a.UserId, a.AssignmentType, a.IsActive });

        builder.HasOne(a => a.Department)
            .WithMany(d => d.UserAssignments)
            .HasForeignKey(a => a.DepartmentId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(a => a.User)
            .WithMany(u => u.DepartmentAssignments)
            .HasForeignKey(a => a.UserId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
