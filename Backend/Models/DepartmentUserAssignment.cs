using Backend.Models.Enums;

namespace Backend.Models;

public class DepartmentUserAssignment
{
    public int Id { get; set; }
    public int DepartmentId { get; set; }
    public Department Department { get; set; } = null!;

    public Guid UserId { get; set; }
    public User User { get; set; } = null!;

    public AssignmentType AssignmentType { get; set; }
    public DateOnly EffectiveFrom { get; set; }
    public DateOnly? EffectiveTo { get; set; }
    public bool IsActive { get; set; } = true;
    public DateTime AssignedAt { get; set; } = DateTime.UtcNow;
}
