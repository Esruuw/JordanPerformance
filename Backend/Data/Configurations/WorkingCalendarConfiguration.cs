using Backend.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Backend.Data.Configurations;

public class WorkingCalendarConfiguration : IEntityTypeConfiguration<WorkingCalendar>
{
    public void Configure(EntityTypeBuilder<WorkingCalendar> builder)
    {
        builder.ToTable("WorkingCalendar");
        builder.HasKey(w => w.Id);
        builder.Property(w => w.CalendarDate).IsRequired();
        builder.HasIndex(w => w.CalendarDate).IsUnique();
        builder.Property(w => w.DayType).HasConversion<string>().IsRequired().HasMaxLength(30);
        builder.Property(w => w.Description).HasMaxLength(250);
    }
}
