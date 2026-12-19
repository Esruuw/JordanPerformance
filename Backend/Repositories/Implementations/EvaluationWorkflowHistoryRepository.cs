using Backend.Data;
using Backend.Models;
using Backend.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace Backend.Repositories.Implementations;

public class EvaluationWorkflowHistoryRepository : GenericRepository<EvaluationWorkflowHistory>, IEvaluationWorkflowHistoryRepository
{
    public EvaluationWorkflowHistoryRepository(AppDbContext context) : base(context) { }

    public async Task<IReadOnlyList<EvaluationWorkflowHistory>> GetByEvaluationIdAsync(long dailyEvaluationId)
    {
        return await Context.EvaluationWorkflowHistory
            .AsNoTracking()
            .Include(h => h.ActionByUser)
            .Where(h => h.DailyEvaluationId == dailyEvaluationId)
            .OrderBy(h => h.ActionDate)
            .ToListAsync();
    }
}
