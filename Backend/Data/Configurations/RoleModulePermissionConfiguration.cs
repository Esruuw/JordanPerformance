using Backend.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Backend.Data.Configurations;

public class RoleModulePermissionConfiguration : IEntityTypeConfiguration<RoleModulePermission>
{
    public void Configure(EntityTypeBuilder<RoleModulePermission> builder)
    {
        builder.ToTable("RoleModulePermissions");
        builder.HasKey(permission => new { permission.RoleId, permission.ModuleKey });
        builder.Property(permission => permission.ModuleKey).HasMaxLength(50).IsRequired();
        builder.Property(permission => permission.AccessLevel).HasMaxLength(20).IsRequired();
        builder.HasOne(permission => permission.Role)
            .WithMany(role => role.ModulePermissions)
            .HasForeignKey(permission => permission.RoleId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
