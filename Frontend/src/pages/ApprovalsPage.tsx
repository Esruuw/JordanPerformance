import React, { useState } from 'react';
import { CheckCircle2, RotateCcw, ShieldCheck } from 'lucide-react';
import { useEpmsData } from '../context/EpmsDataContext';
import { Avatar } from '../components/common/Avatar';
import { StatusBadge } from '../components/common/StatusBadge';
import { useAuth } from '../context/AuthContext';

export const ApprovalsPage: React.FC = () => {
  const { user } = useAuth();
  const evaluationAccess = user?.permissions?.evaluations ?? 'No Access';
  const canCheck = evaluationAccess === 'Checked' || evaluationAccess === 'Full';
  const canApprove = evaluationAccess === 'Approved' || evaluationAccess === 'Full';
  const {
    evaluations,
    pendingChecking,
    pendingApproval,
    checkEvaluation,
    returnByManager,
    approveEvaluation,
    returnByHr,
  } = useEpmsData();

  const [tab, setTab] = useState<'manager' | 'hr' | 'history'>('manager');
  const [commentsMap, setCommentsMap] = useState<Record<number, string>>({});
  const [actionError, setActionError] = useState<string | null>(null);

  const completed = evaluations.filter(
    (e) =>
      e.status === 'Approved' ||
      e.status === 'ReturnedByManager' ||
      e.status === 'ReturnedByHR'
  );

  const list = tab === 'manager' ? pendingChecking : tab === 'hr' ? pendingApproval : completed;

  const runAction = async (fn: () => Promise<void>) => {
    setActionError(null);
    try {
      await fn();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Workflow action failed.');
    }
  };

  return (
    <div className="space-y-5 pb-8">
      <div>
        <h2 className="text-xl font-bold text-[#142619]">Approvals & Workflow Queue</h2>
        <p className="text-sm text-[#576f5c]">
          Two-stage performance verification: Department Manager Review → HR Final Approval.
        </p>
      </div>

      {actionError && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
          {actionError}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setTab('manager')}
          className={`px-4 py-2 rounded-xl text-sm font-semibold transition flex items-center gap-2 ${
            tab === 'manager'
              ? 'bg-[#185128] text-white shadow-sm'
              : 'bg-white text-[#2f4734] border border-[#dce6da] hover:bg-[#f2f7f0]'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          Manager Review ({pendingChecking.length})
        </button>
        <button
          onClick={() => setTab('hr')}
          className={`px-4 py-2 rounded-xl text-sm font-semibold transition flex items-center gap-2 ${
            tab === 'hr'
              ? 'bg-[#185128] text-white shadow-sm'
              : 'bg-white text-[#2f4734] border border-[#dce6da] hover:bg-[#f2f7f0]'
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          HR Final Approval ({pendingApproval.length})
        </button>
        <button
          onClick={() => setTab('history')}
          className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
            tab === 'history'
              ? 'bg-[#185128] text-white shadow-sm'
              : 'bg-white text-[#2f4734] border border-[#dce6da] hover:bg-[#f2f7f0]'
          }`}
        >
          Completed & Returned ({completed.length})
        </button>
      </div>

      <div className="space-y-4">
        {list.map((ev) => {
          const comment = commentsMap[ev.id] ?? '';
          return (
            <div key={ev.id} className="card-surface p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <Avatar name={ev.employeeName} size="lg" />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-[#142619]">{ev.employeeName}</h3>
                    <StatusBadge status={ev.status} />
                  </div>
                  <p className="text-xs text-[#556b59] mt-0.5">
                    {ev.departmentName} • Date: {ev.evaluationDate}
                  </p>
                  <p className="text-xs font-semibold text-[#1f8a3b] mt-1">
                    Score: {ev.percentage.toFixed(1)}% ({ev.totalWeight.toFixed(1)} /{' '}
                    {ev.maximumTotalWeight.toFixed(1)})
                  </p>
                </div>
              </div>

              {tab !== 'history' && (
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 lg:min-w-[420px]">
                  <input
                    type="text"
                    value={comment}
                    onChange={(e) =>
                      setCommentsMap((prev) => ({ ...prev, [ev.id]: e.target.value }))
                    }
                    placeholder="Comments (required if returning)..."
                    className="flex-1 px-3 py-2 text-xs bg-[#f5f8f4] border border-[#dce6da] rounded-lg focus:outline-none"
                  />
                  {tab === 'manager' ? canCheck ? (
                    <>
                      <button
                        onClick={() =>
                          void runAction(() => checkEvaluation(ev.id, comment || 'Verified by Manager'))
                        }
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-xs font-semibold"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" /> Check & Forward
                      </button>
                      <button
                        onClick={() =>
                          void runAction(() =>
                            returnByManager(ev.id, comment || 'Returned by Manager for review')
                          )
                        }
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> Return
                      </button>
                    </>
                  ) : null : canApprove ? (
                    <>
                      <button
                        onClick={() =>
                          void runAction(() => approveEvaluation(ev.id, comment || 'Final HR Approval'))
                        }
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1f8a3b] hover:bg-[#197230] text-white text-xs font-semibold"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Final Approve
                      </button>
                      <button
                        onClick={() =>
                          void runAction(() =>
                            returnByHr(ev.id, comment || 'Returned by HR for verification')
                          )
                        }
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> Return
                      </button>
                    </>
                  ) : null}
                </div>
              )}
            </div>
          );
        })}

        {list.length === 0 && (
          <div className="card-surface p-10 text-center text-sm text-[#5d7362]">
            No evaluations currently in this queue.
          </div>
        )}
      </div>
    </div>
  );
};
