using Backend.Data;
using Backend.Models;
using Backend.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace Backend.Repositories.Implementations;

public class PositionEvaluationCriteriaRepository : GenericRepository<PositionEvaluationCriteria>, IPositionEvaluationCriteriaRepository
{
    public PositionEvaluationCriteriaRepository(AppDbContext context) : base(context) { }

    public async Task<IReadOnlyList<PositionEvaluationCriteria>> GetActiveCriteriaForPositionAsync(int positionId, DateOnly asOfDate)
    {
        return await Context.PositionEvaluationCriteria
            .AsNoTracking()
            .Include(pc => pc.Position)
            .Include(pc => pc.EvaluationCriteria)
            .Where(pc =>
                pc.PositionId == positionId &&
                pc.IsActive &&
                pc.EvaluationCriteria.IsActive &&
                pc.EffectiveFrom <= asOfDate &&
                (pc.EffectiveTo == null || pc.EffectiveTo >= asOfDate))
            .OrderBy(pc => pc.DisplayOrder)
            .ToListAsync();
    }

    public async Task<IReadOnlyList<PositionEvaluationCriteria>> GetAllForPositionAsync(int positionId)
    {
        return await Context.PositionEvaluationCriteria
            .AsNoTracking()
            .Include(pc => pc.Position)
            .Include(pc => pc.EvaluationCriteria)
            .Where(pc => pc.PositionId == positionId)
            .OrderBy(pc => pc.DisplayOrder)
            .ToListAsync();
    }
}
