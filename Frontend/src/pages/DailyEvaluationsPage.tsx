import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, ClipboardPlus, Eye, Pencil, Search, Send, ShieldCheck, X } from 'lucide-react';
import { useEpmsData } from '../context/EpmsDataContext';
import { DailyEvaluationDto } from '../types/epms';
import { Avatar } from '../components/common/Avatar';
import { StatusBadge } from '../components/common/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { epmsApi } from '../services/api';

export const DailyEvaluationsPage: React.FC<{ globalSearch: string }> = ({ globalSearch }) => {
  const { employees, departments, criteria, evaluations, createEvaluation, updateEvaluation, submitEvaluation, refreshAll } = useEpmsData();
  const { user } = useAuth();
  const evaluationAccess = user?.permissions?.evaluations ?? 'No Access';
  const canCreateEvaluations = ['Create', 'Manage', 'Full'].includes(evaluationAccess);
  const canCheckEvaluations = evaluationAccess === 'Checked' || evaluationAccess === 'Full';
  const canApproveEvaluations = evaluationAccess === 'Approved' || evaluationAccess === 'Full';
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [listDepartmentId, setListDepartmentId] = useState('ALL');
  const [listStartDate, setListStartDate] = useState('');
  const [listEndDate, setListEndDate] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [selectedEval, setSelectedEval] = useState<DailyEvaluationDto | null>(null);
  const [editingEval, setEditingEval] = useState<DailyEvaluationDto | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [workflowActionSaving, setWorkflowActionSaving] = useState(false);
  const [workflowActionError, setWorkflowActionError] = useState<string | null>(null);
  const [evaluationCriteria, setEvaluationCriteria] = useState<typeof criteria>([]);
  const [criteriaLoading, setCriteriaLoading] = useState(false);
  const [criteriaLoadError, setCriteriaLoadError] = useState<string | null>(null);

  const [selectedEmpId, setSelectedEmpId] = useState<number>(employees[0]?.id ?? 0);
  const [selectedDepartmentId, setSelectedDepartmentId] = useState<string>('');
  const [evalDate, setEvalDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [scores, setScores] = useState<Record<number, number>>({});
  const [criteriaSearch, setCriteriaSearch] = useState('');

  useEffect(() => {
    if (selectedEmpId === 0 && employees.length > 0) setSelectedEmpId(employees[0].id);
  }, [employees, selectedEmpId]);

  const departmentEmployees = selectedDepartmentId
    ? employees.filter((emp) => emp.departmentId === Number(selectedDepartmentId))
    : employees;

  const selectedEmployee = employees.find((emp) => emp.id === selectedEmpId);
  useEffect(() => {
    if (!showNew || !selectedEmployee) return;
    let cancelled = false;
    setCriteriaLoading(true);
    setCriteriaLoadError(null);
    epmsApi.getCriteria(selectedEmployee.departmentId)
      .then((items) => {
        if (!cancelled) setEvaluationCriteria(items);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setEvaluationCriteria([]);
          setCriteriaLoadError(err instanceof Error ? err.message : 'Could not load criteria for this department.');
        }
      })
      .finally(() => { if (!cancelled) setCriteriaLoading(false); });
    return () => { cancelled = true; };
  }, [showNew, selectedEmployee?.departmentId]);

  const departmentCriteria = evaluationCriteria.filter(
    (criterion) => criterion.isActive &&
      (criterion.departmentId == null || criterion.departmentId === selectedEmployee?.departmentId)
  );
  const visibleCriteria = departmentCriteria.filter((criterion) => {
    const query = criteriaSearch.trim().toLowerCase();
    return !query || criterion.name.toLowerCase().includes(query) || (criterion.description ?? '').toLowerCase().includes(query);
  });

  const filtered = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    return evaluations.filter((ev) => {
      const matchStatus = statusFilter === 'ALL' || ev.status === statusFilter;
      const matchDepartment = listDepartmentId === 'ALL' || String(ev.departmentId) === listDepartmentId;
      const evaluationDate = ev.evaluationDate.slice(0, 10);
      const matchDate = (!listStartDate || evaluationDate >= listStartDate) && (!listEndDate || evaluationDate <= listEndDate);
      const matchQ =
        !q ||
        ev.employeeName.toLowerCase().includes(q) ||
        ev.departmentName.toLowerCase().includes(q) ||
        ev.employeeCode.toLowerCase().includes(q);
      return matchStatus && matchDepartment && matchDate && matchQ;
    });
  }, [evaluations, statusFilter, listDepartmentId, listStartDate, listEndDate, globalSearch]);

  const getScore = (critId: number, maxW: number) =>
    scores[critId] !== undefined ? scores[critId] : Math.min(maxW, 4.0);

  const totalScore = departmentCriteria.reduce(
    (sum, c) => sum + getScore(c.id, c.defaultMaximumWeight),
    0
  );
  const maxScore = departmentCriteria.reduce((sum, c) => sum + c.defaultMaximumWeight, 0);
  const livePct = maxScore > 0 ? ((totalScore / maxScore) * 100).toFixed(1) : '0.0';


  const handleSave = async (submitNow: boolean) => {
    const empId = selectedEmpId || departmentEmployees[0]?.id;
    if (!empId || departmentCriteria.length === 0) {
      setFormError('Please ensure at least one employee and evaluation criterion exist.');
      return;
    }
    setFormError(null);
    setSaving(true);
    try {
      const payload = departmentCriteria.map((c) => ({
        evaluationCriteriaId: c.id,
        weight: getScore(c.id, c.defaultMaximumWeight),
      }));
      if (editingEval) {
        await updateEvaluation(editingEval.id, payload);
      } else {
        await createEvaluation(empId, evalDate, payload, submitNow);
      }
      setShowNew(false);
      setEditingEval(null);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save evaluation.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#142619]">Daily Evaluations</h2>
          <p className="text-sm text-[#576f5c]">
            Record daily employee KPI scores and submit them through the approval workflow.
          </p>
        </div>
        {canCreateEvaluations && <button
          onClick={() => {
            setEditingEval(null);
            setSelectedDepartmentId('');
            setScores({});
            setCriteriaSearch('');
            setSelectedEmpId((prev) => prev || employees[0]?.id || 0);
            setFormError(null);
            setShowNew(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1f8a3b] hover:bg-[#197230] text-white text-sm font-semibold shadow-sm transition"
        >
          <ClipboardPlus className="w-4 h-4" />
          New Daily Evaluation
        </button>}
      </div>

      <div className="flex flex-wrap gap-2">
        {['ALL', 'Draft', 'Submitted', 'Checked', 'Approved', 'ReturnedByManager', 'ReturnedByHR'].map(
          (st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition ${
                statusFilter === st
                  ? 'bg-[#185128] text-white border-[#185128]'
                  : 'bg-white text-[#3b5240] border-[#dce6da] hover:bg-[#f2f7f0]'
              }`}
            >
              {st === 'ALL' ? 'All Evaluations' : st}
            </button>
          )
        )}
      </div>

      <div className="card-surface flex flex-wrap items-end gap-3 p-4">
        <label className="flex min-w-48 flex-1 flex-col gap-1 text-xs font-semibold text-[#526957]">
          Department
          <select value={listDepartmentId} onChange={(e) => setListDepartmentId(e.target.value)} className="rounded-lg border border-[#dce6da] bg-[#f5f8f4] px-3 py-2 text-sm font-normal text-[#18291d]">
            <option value="ALL">All Departments</option>
            {departments.map((department) => <option key={department.id} value={department.id}>{department.name}</option>)}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs font-semibold text-[#526957]">
          From date
          <input aria-label="Filter evaluations from date" type="date" value={listStartDate} max={listEndDate || undefined} onChange={(e) => setListStartDate(e.target.value)} className="rounded-lg border border-[#dce6da] bg-[#f5f8f4] px-3 py-2 text-sm font-normal text-[#18291d]" />
        </label>
        <label className="flex flex-col gap-1 text-xs font-semibold text-[#526957]">
          To date
          <input aria-label="Filter evaluations to date" type="date" value={listEndDate} min={listStartDate || undefined} onChange={(e) => setListEndDate(e.target.value)} className="rounded-lg border border-[#dce6da] bg-[#f5f8f4] px-3 py-2 text-sm font-normal text-[#18291d]" />
        </label>
        {(listDepartmentId !== 'ALL' || listStartDate || listEndDate) && <button type="button" onClick={() => { setListDepartmentId('ALL'); setListStartDate(''); setListEndDate(''); }} className="rounded-lg px-3 py-2 text-sm font-semibold text-[#185128] hover:bg-[#eef5ec]">Clear filters</button>}
      </div>

      <div className="card-surface overflow-hidden">
        <div className="card-header-forest px-5 py-3 flex items-center justify-between">
          <h3 className="text-[15px] font-semibold">Evaluation Records ({filtered.length})</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#e8efe6] bg-[#f8fbf7] text-xs font-semibold text-[#5a705e]">
                <th className="py-3 px-5">Employee</th>
                <th className="py-3 px-3">Department</th>
                <th className="py-3 px-3">Date</th>
                <th className="py-3 px-3">Weight</th>
                <th className="py-3 px-3">Score</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef3ec] text-sm">
              {filtered.map((ev) => (
                <tr key={ev.id} className="hover:bg-[#f6faf5] transition">
                  <td className="py-3 px-5">
                    <div className="flex items-center gap-2.5">
                      <Avatar name={ev.employeeName} size="sm" />
                      <div>
                        <p className="font-semibold text-[#142619]">{ev.employeeName}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-3 text-[#3c5241]">{ev.departmentName}</td>
                  <td className="py-3 px-3 text-[#3c5241]">{ev.evaluationDate}</td>
                  <td className="py-3 px-3 text-xs font-mono text-[#4b6250]">
                    {ev.totalWeight.toFixed(1)} / {ev.maximumTotalWeight.toFixed(1)}
                  </td>
                  <td className="py-3 px-3 font-bold text-[#142619]">{ev.percentage.toFixed(1)}%</td>
                  <td className="py-3 px-3">
                    <StatusBadge status={ev.status} />
                  </td>
                  <td className="py-3 px-5 text-right">
                    <div className="inline-flex items-center gap-2">
                      {canCreateEvaluations && ev.status === 'Draft' && (
                        <button
                          onClick={() => void submitEvaluation(ev.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#1f8a3b] hover:bg-[#197230] text-white text-xs font-semibold"
                        >
                          <Send className="w-3 h-3" /> Submit
                        </button>
                      )}
                      {canCreateEvaluations && <button
                        type="button"
                        disabled={ev.status !== 'Draft' && ev.status !== 'Submitted'}
                        onClick={() => {
                          setEditingEval(ev);
                          setSelectedDepartmentId(String(ev.departmentId));
                          setSelectedEmpId(ev.employeeId);
                          setEvalDate(ev.evaluationDate);
                          setScores(Object.fromEntries(ev.details.map((detail) => [detail.evaluationCriteriaId, detail.weight])));
                          setCriteriaSearch('');
                          setFormError(null);
                          setShowNew(true);
                        }}
                        aria-label={`Edit evaluation for ${ev.employeeName}`}
                        title={ev.status === 'Draft' || ev.status === 'Submitted' ? 'Edit evaluation' : 'Editing is unavailable after manager check'}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#d4e0d1] text-[#28472e] hover:bg-[#eef5ec] text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
                      >
                        <Pencil className="w-3.5 h-3.5" /> Edit
                      </button>}
                      <button
                        onClick={() => setSelectedEval(ev)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#d4e0d1] text-[#28472e] hover:bg-[#eef5ec] text-xs font-semibold"
                      >
                        <Eye className="w-3.5 h-3.5" /> Details
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-sm text-[#6b806f]">
                    No evaluations found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showNew && canCreateEvaluations && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden border border-[#dce6da]">
            <div className="card-header-forest px-5 py-3.5 flex items-center justify-between">
              <h3 className="font-semibold">{editingEval ? 'Edit Daily Performance Evaluation' : 'Record Daily Performance Evaluation'}</h3>
              <button onClick={() => { setShowNew(false); setEditingEval(null); }} className="text-white/80 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4 max-h-[82vh] overflow-y-auto">
              {formError && (
                <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#3a513f] mb-1">
                    Department
                  </label>
                  <select
                    value={selectedDepartmentId}
                    disabled={!!editingEval}
                    onChange={(e) => {
                      const departmentId = e.target.value;
                      const nextEmployees = departmentId
                        ? employees.filter((emp) => emp.departmentId === Number(departmentId))
                        : employees;
                      setSelectedDepartmentId(departmentId);
                      setSelectedEmpId(nextEmployees[0]?.id ?? 0);
                    }}
                    className="w-full px-3 py-2 text-sm border border-[#d5e0d2] rounded-lg"
                  >
                    <option value="">All departments</option>
                    {departments.filter((department) => department.isActive).map((department) => (
                      <option key={department.id} value={department.id}>{department.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3a513f] mb-1">
                    Employee
                  </label>
                  <select
                    value={selectedEmpId || departmentEmployees[0]?.id || ''}
                    disabled={!!editingEval}
                    onChange={(e) => setSelectedEmpId(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm border border-[#d5e0d2] rounded-lg"
                  >
                    {departmentEmployees.map((emp) => (
                      <option key={emp.id} value={emp.id}>
                        {emp.fullName} ({emp.departmentName})
                      </option>
                    ))}
                  </select>
                  {departmentEmployees.length === 0 && (
                    <p className="mt-1 text-xs text-[#6b806f]">No employees in this department.</p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3a513f] mb-1">
                    Evaluation Date
                  </label>
                  <input
                    type="date"
                    value={evalDate}
                    disabled={!!editingEval}
                    onChange={(e) => setEvalDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#d5e0d2] rounded-lg"
                  />
                </div>
              </div>

              <div className="space-y-3 pt-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#4b6250]">
                    KPI Criteria Scoring
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-[#e6f6ea] text-[#1c7c34] text-xs font-bold">
                    Live Score: {totalScore.toFixed(1)} / {maxScore.toFixed(1)} ({livePct}%)
                  </span>
                </div>

                {!criteriaLoading && departmentCriteria.length > 0 && <label className="relative block">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#718574]" />
                  <input type="search" value={criteriaSearch} onChange={(e) => setCriteriaSearch(e.target.value)} placeholder="Search KPI criteria..." aria-label="Search KPI criteria" className="w-full rounded-lg border border-[#d5e0d2] bg-white py-2 pl-9 pr-3 text-sm text-[#18291d] placeholder:text-[#839486] focus:outline-none focus:ring-2 focus:ring-[#28853a]/30" />
                </label>}

                {criteriaLoading && <p className="rounded-lg bg-[#f7faf6] p-3 text-sm text-[#526957]">Loading criteria for {selectedEmployee?.departmentName}…</p>}
                {criteriaLoadError && <p className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{criteriaLoadError}</p>}
                {!criteriaLoading && !criteriaLoadError && departmentCriteria.length === 0 && <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">No active KPI criteria are configured for {selectedEmployee?.departmentName || 'this department'}. Add or activate criteria for this department, or select an employee from another department.</p>}

                {!criteriaLoading && visibleCriteria.map((c) => {
                  const val = getScore(c.id, c.defaultMaximumWeight);
                  return (
                    <div
                      key={c.id}
                      className="p-3 rounded-xl bg-[#f7faf6] border border-[#e2ece0] space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-[#142619]">{c.name}</span>
                        <span className="text-sm font-bold text-[#1f8a3b]">
                          {val.toFixed(1)} / {c.defaultMaximumWeight.toFixed(1)}
                        </span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max={c.defaultMaximumWeight}
                        step="0.1"
                        value={val}
                        onChange={(e) =>
                          setScores((prev) => ({ ...prev, [c.id]: Number(e.target.value) }))
                        }
                        className="w-full accent-[#1f8a3b]"
                      />
                    </div>
                  );
                })}
                {!criteriaLoading && departmentCriteria.length > 0 && visibleCriteria.length === 0 && <p className="rounded-lg bg-[#f7faf6] p-3 text-sm text-[#526957]">No KPI criteria match “{criteriaSearch}”.</p>}
              </div>

              <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-[#eef3ec]">
                <button
                  type="button"
                  onClick={() => { setShowNew(false); setEditingEval(null); }}
                  className="px-4 py-2 text-sm font-medium text-[#475f4c] hover:bg-[#f0f5ef] rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={saving || criteriaLoading || departmentCriteria.length === 0}
                  onClick={() => void handleSave(false)}
                  className="px-4 py-2 text-sm font-semibold text-[#185128] bg-[#e6f2e4] hover:bg-[#d7ead4] rounded-lg"
                >
                  {editingEval ? 'Save Changes' : 'Save Draft'}
                </button>
                {!editingEval && <button
                  type="button"
                  disabled={saving || criteriaLoading || departmentCriteria.length === 0}
                  onClick={() => void handleSave(true)}
                  className="px-4 py-2 text-sm font-semibold text-white bg-[#1f8a3b] hover:bg-[#197230] rounded-lg shadow-sm"
                >
                  Submit for Review
                </button>}
              </div>
            </div>
          </div>
        </div>
      )}

      {selectedEval && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden border border-[#dce6da]">
            <div className="card-header-forest px-5 py-3.5 flex items-center justify-between">
              <h3 className="font-semibold">
                Evaluation #{selectedEval.id} — {selectedEval.employeeName}
              </h3>
              <button
                onClick={() => setSelectedEval(null)}
                className="text-white/80 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4 max-h-[80vh] overflow-y-auto">
              {workflowActionError && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-2.5 text-xs text-rose-700">{workflowActionError}</p>}
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-[#5d7362]">
                    {selectedEval.departmentName}
                  </p>
                  <p className="text-xs text-[#5d7362] mt-0.5">
                    Date: {selectedEval.evaluationDate} • Prepared by: {selectedEval.evaluatedByUsername}
                  </p>
                </div>
                <StatusBadge status={selectedEval.status} />
              </div>

              <div className="space-y-2">
                {selectedEval.details.map((d) => (
                  <div
                    key={d.id}
                    className="flex items-center justify-between p-2.5 rounded-lg bg-[#f7faf6] border border-[#e6efe4] text-sm"
                  >
                    <span className="font-medium text-[#1b3120]">{d.criterionNameSnapshot}</span>
                    <span className="font-bold text-[#1f8a3b]">
                      {d.weight.toFixed(1)} / {d.maximumWeight.toFixed(1)}
                    </span>
                  </div>
                ))}
              </div>

              {selectedEval.workflowHistory.length > 0 && (
                <div className="pt-2 border-t border-[#eef3ec]">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#5a705e] mb-2">
                    Workflow History
                  </p>
                  <div className="space-y-2">
                    {selectedEval.workflowHistory.map((h) => (
                      <div key={h.id} className="text-xs bg-[#f9fbf8] p-2.5 rounded-lg border border-[#ebf1e9]">
                        <div className="flex justify-between font-semibold text-[#18301d]">
                          <span>
                            {h.actionType} ({h.newStatus})
                          </span>
                          <span>by {h.actionByUsername}</span>
                        </div>
                        {h.comments && <p className="text-[#556b59] mt-1">"{h.comments}"</p>}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2 border-t border-[#eef3ec] pt-3">
                {canCheckEvaluations && selectedEval.status === 'Submitted' && (
                  <button
                    disabled={workflowActionSaving}
                    onClick={async () => {
                      setWorkflowActionSaving(true);
                      setWorkflowActionError(null);
                      try {
                        const updated = await epmsApi.checkEvaluation(selectedEval.id, 'Verified by Manager');
                        await refreshAll();
                        setSelectedEval(updated);
                      } catch (err) {
                        setWorkflowActionError(err instanceof Error ? err.message : 'Could not save the check action.');
                      } finally {
                        setWorkflowActionSaving(false);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563eb] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1d4ed8] disabled:cursor-wait disabled:opacity-60"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" /> {workflowActionSaving ? 'Saving…' : 'Check & Forward'}
                  </button>
                )}
                {canApproveEvaluations && selectedEval.status === 'Checked' && (
                  <button
                    disabled={workflowActionSaving}
                    onClick={async () => {
                      setWorkflowActionSaving(true);
                      setWorkflowActionError(null);
                      try {
                        const updated = await epmsApi.approveEvaluation(selectedEval.id, 'Final HR Approval');
                        await refreshAll();
                        setSelectedEval(updated);
                      } catch (err) {
                        setWorkflowActionError(err instanceof Error ? err.message : 'Could not save the approval action.');
                      } finally {
                        setWorkflowActionSaving(false);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#1f8a3b] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#197230] disabled:cursor-wait disabled:opacity-60"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> {workflowActionSaving ? 'Saving…' : 'Approve'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
