import React, { useMemo, useRef, useState } from 'react';
import { BarChart3, Download, X } from 'lucide-react';
import { useEpmsData } from '../context/EpmsDataContext';
import { Avatar } from '../components/common/Avatar';

export const ReportsPage: React.FC = () => {
  const { weeklyPerformance, monthlyPerformance, yearlyPerformance, departments, employees, evaluations, calendarDays, leaveRecords } = useEpmsData();
  const [period, setPeriod] = useState<'Weekly' | 'Monthly' | 'Yearly'>('Monthly');
  const today = new Date().toISOString().slice(0, 10);
  const monthStart = `${today.slice(0, 7)}-01`;
  const [startDate, setStartDate] = useState(monthStart);
  const [endDate, setEndDate] = useState(today);
  const [selectedDepartments, setSelectedDepartments] = useState<string[]>([]);
  const departmentDropdownRef = useRef<HTMLDetailsElement>(null);

  const source =
    period === 'Weekly'
      ? weeklyPerformance
      : period === 'Yearly'
        ? yearlyPerformance
        : monthlyPerformance;

  const customRange = startDate !== monthStart || endDate !== today;
  const rows = useMemo(() => {
    if (!customRange) return source.filter((r) => selectedDepartments.length === 0 || selectedDepartments.includes(r.departmentName));
    if (!startDate || !endDate || startDate > endDate) return [];
    const dates: string[] = [];
    for (let d = new Date(`${startDate}T00:00:00`); d <= new Date(`${endDate}T00:00:00`); d.setDate(d.getDate() + 1)) dates.push(d.toISOString().slice(0, 10));
    const nonWorking = new Set(calendarDays.filter((d) => ['Weekend', 'PublicHoliday'].includes(d.dayType)).map((d) => d.calendarDate.slice(0, 10)));
    return employees.filter((emp) => selectedDepartments.length === 0 || selectedDepartments.includes(departments.find((d) => d.id === emp.departmentId)?.name ?? '')).map((emp) => {
      const evals = evaluations.filter((e) => e.employeeId === emp.id && e.status === 'Approved' && e.evaluationDate >= startDate && e.evaluationDate <= endDate);
      const leaveDates = new Set<string>();
      leaveRecords.filter((l) => l.employeeId === emp.id && l.status === 'Approved').forEach((l) => dates.forEach((date) => { if (date >= l.startDate && date <= l.endDate && !nonWorking.has(date)) leaveDates.add(date); }));
      const eligible = dates.filter((date) => date >= emp.employmentDate && !nonWorking.has(date));
      const evaluated = new Set(evals.map((e) => e.evaluationDate.slice(0, 10)));
      const sumTotal = evals.reduce((sum, e) => sum + e.totalWeight, 0);
      const sumMax = evals.reduce((sum, e) => sum + e.maximumTotalWeight, 0);
      const departmentName = departments.find((d) => d.id === emp.departmentId)?.name ?? '';
      return { employeeId: emp.id, employeeCode: emp.employeeCode, employeeName: `${emp.firstName} ${emp.lastName}`, departmentName, periodType: 'Custom', periodStart: startDate, periodEnd: endDate, approvedEvaluatedDays: evals.length, expectedWorkingDays: eligible.length, approvedLeaveDays: leaveDates.size, missingEvaluationDays: eligible.filter((d) => !leaveDates.has(d) && !evaluated.has(d)).length, sumTotalWeight: sumTotal, sumMaximumTotalWeight: sumMax, averageDailyWeight: evals.length ? sumTotal / evals.length : 0, averageMaximumWeight: evals.length ? sumMax / evals.length : 0, percentage: sumMax ? (sumTotal / sumMax) * 100 : 0 };
    });
  }, [customRange, source, selectedDepartments, startDate, endDate, calendarDays, employees, evaluations, leaveRecords, departments]);

  const exportCsv = () => {
    const headers = [
      'Employee Code',
      'Employee Name',
      'Department',
      'Period',
      'Evaluated Days',
      'Expected Days',
      'Leave Days',
      'Missing Days',
      'Average Score %',
    ];
    const csvRows = [
      headers.join(','),
      ...rows.map((r) =>
        [
          r.employeeCode,
          `"${r.employeeName}"`,
          r.departmentName,
          customRange ? `${startDate} to ${endDate}` : period,
          r.approvedEvaluatedDays,
          r.expectedWorkingDays,
          r.approvedLeaveDays,
          r.missingEvaluationDays,
          r.percentage.toFixed(1),
        ].join(',')
      ),
    ];
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `jordan-river-herbs-${customRange ? `${startDate}-to-${endDate}` : period.toLowerCase()}-report.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportExcel = () => {
    const escapeXml = (value: string | number) =>
      String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');
    const textCell = (value: string | number) =>
      `<Cell><Data ss:Type="String">${escapeXml(value)}</Data></Cell>`;
    const numberCell = (value: number) =>
      `<Cell><Data ss:Type="Number">${value}</Data></Cell>`;
    const headers = [
      'Employee Code', 'Employee Name', 'Department', 'Period', 'Evaluated Days',
      'Expected Days', 'Leave Days', 'Missing Days', 'Average Score %',
    ];
    const rowsXml = [
      `<Row>${headers.map(textCell).join('')}</Row>`,
      ...rows.map((r) => `<Row>${[
        textCell(r.employeeCode),
        textCell(r.employeeName),
        textCell(r.departmentName),
        textCell(customRange ? `${startDate} to ${endDate}` : period),
        numberCell(r.approvedEvaluatedDays),
        numberCell(r.expectedWorkingDays),
        numberCell(r.approvedLeaveDays),
        numberCell(r.missingEvaluationDays),
        numberCell(Number(r.percentage.toFixed(1))),
      ].join('')}</Row>`),
    ].join('');
    const workbook = `<?xml version="1.0"?><?mso-application progid="Excel.Sheet"?>
      <Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
        xmlns:o="urn:schemas-microsoft-com:office:office"
        xmlns:x="urn:schemas-microsoft-com:office:excel"
        xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
        <Worksheet ss:Name="${period} Performance"><Table>${rowsXml}</Table></Worksheet>
      </Workbook>`;
    const blob = new Blob([workbook], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `jordan-river-herbs-${customRange ? `${startDate}-to-${endDate}` : period.toLowerCase()}-report.xls`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#142619]">Performance Reports</h2>
          <p className="text-sm text-[#576f5c]">
            Aggregated approved evaluation scores across working days and leave schedules.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={exportExcel}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#185128] hover:bg-[#114621] text-white text-sm font-semibold shadow-sm transition"
          >
            <Download className="w-4 h-4" />
            Export Excel
          </button>
          <button
            onClick={exportCsv}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#cbdcc8] bg-white hover:bg-[#f5f8f4] text-[#185128] text-sm font-semibold shadow-sm transition"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        </div>
      </div>

      <div className="card-surface p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 bg-[#eef4ec] p-1 rounded-xl">
          {(['Weekly', 'Monthly', 'Yearly'] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition ${
                period === p
                  ? 'bg-[#1f8a3b] text-white shadow-xs'
                  : 'text-[#314a37] hover:bg-white/60'
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-2 text-xs font-medium text-[#526957]">From
          <input aria-label="Report start date" type="date" value={startDate} max={endDate} onChange={(e) => setStartDate(e.target.value)} className="px-2 py-2 text-sm bg-[#f5f8f4] border border-[#dce6da] rounded-lg text-[#18291d]" />
        </label>
        <label className="flex items-center gap-2 text-xs font-medium text-[#526957]">To
          <input aria-label="Report end date" type="date" value={endDate} min={startDate} onChange={(e) => setEndDate(e.target.value)} className="px-2 py-2 text-sm bg-[#f5f8f4] border border-[#dce6da] rounded-lg text-[#18291d]" />
        </label>
        <details ref={departmentDropdownRef} className="relative">
          <summary className="cursor-pointer list-none px-3 py-2 text-sm bg-[#f5f8f4] border border-[#dce6da] rounded-lg text-[#18291d]">
            {selectedDepartments.length === 0 ? 'All Departments' : `${selectedDepartments.length} department${selectedDepartments.length === 1 ? '' : 's'}`}
          </summary>
          <div className="absolute right-0 z-10 mt-1 max-h-56 min-w-48 overflow-auto rounded-lg border border-[#dce6da] bg-white p-2 shadow-lg">
            <button type="button" aria-label="Close department menu" onClick={() => { if (departmentDropdownRef.current) departmentDropdownRef.current.open = false; }} className="mb-1 ml-auto flex items-center gap-1 rounded px-2 py-1 text-xs text-[#526957] hover:bg-[#f5f8f4]">
              <X className="h-3.5 w-3.5" /> Close
            </button>
            {departments.map((d) => <label key={d.id} className="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-sm text-[#18291d] hover:bg-[#f5f8f4]">
              <input type="checkbox" checked={selectedDepartments.includes(d.name)} onChange={(e) => setSelectedDepartments((prev) => e.target.checked ? [...prev, d.name] : prev.filter((name) => name !== d.name))} />{d.name}
            </label>)}
            {selectedDepartments.length > 0 && <button onClick={() => setSelectedDepartments([])} className="mt-1 w-full border-t pt-2 text-left text-xs text-[#185128]">Clear selection (all departments)</button>}
          </div>
        </details>
      </div>

      <div className="card-surface overflow-hidden">
        <div className="card-header-forest px-5 py-3 flex items-center justify-between">
          <h3 className="text-[15px] font-semibold flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[#bfe8c7]" />
            {customRange ? `${startDate} – ${endDate}` : period} Performance Summary
          </h3>
          <span className="text-xs text-[#d6f2dc]">Target Benchmark: 80.0%</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#e8efe6] bg-[#f8fbf7] text-xs font-semibold text-[#5a705e]">
                <th className="py-3 px-5">Employee</th>
                <th className="py-3 px-3">Department</th>
                <th className="py-3 px-3 text-center">Evaluated / Expected</th>
                <th className="py-3 px-3 text-center">Leave</th>
                <th className="py-3 px-3 text-center">Missing</th>
                <th className="py-3 px-3 text-right">Avg Weight</th>
                <th className="py-3 px-5 text-right">Performance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef3ec] text-sm">
              {rows.map((r) => (
                <tr key={r.employeeId} className="hover:bg-[#f6faf5]">
                  <td className="py-3 px-5">
                    <div className="flex items-center gap-2.5">
                      <Avatar name={r.employeeName} size="sm" />
                      <div>
                        <p className="font-semibold text-[#142619]">{r.employeeName}</p>
                        <p className="text-[11px] text-[#647a68]">{r.employeeCode}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-3 text-[#3c5241]">{r.departmentName}</td>
                  <td className="py-3 px-3 text-center font-medium text-[#18291d]">
                    {r.approvedEvaluatedDays} / {r.expectedWorkingDays}
                  </td>
                  <td className="py-3 px-3 text-center text-[#526957]">{r.approvedLeaveDays}</td>
                  <td className="py-3 px-3 text-center">
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                        r.missingEvaluationDays > 0
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-[#e6f6ea] text-[#1c7c34]'
                      }`}
                    >
                      {r.missingEvaluationDays}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-xs text-[#3b5240]">
                    {r.averageDailyWeight.toFixed(2)} / {r.averageMaximumWeight.toFixed(1)}
                  </td>
                  <td className="py-3 px-5 text-right">
                    <div className="inline-flex items-center gap-2.5">
                      <div className="w-20 h-2 rounded-full bg-[#e6efe4] overflow-hidden hidden sm:block">
                        <div
                          className="h-full rounded-full bg-[#229a42]"
                          style={{ width: `${Math.min(100, r.percentage)}%` }}
                        />
                      </div>
                      <span className="font-bold text-[#142619]">{r.percentage.toFixed(1)}%</span>
                    </div>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-sm text-[#6b806f]">
                    No approved performance records for this period yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
