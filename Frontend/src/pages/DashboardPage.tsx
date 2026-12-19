import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CalendarCheck,
  Check,
  Clock,
  Hourglass,
  Leaf,
  TrendingUp,
  Trophy,
  UserCheck,
  Users,
} from 'lucide-react';
import { NavSection } from '../types/epms';
import { useEpmsData } from '../context/EpmsDataContext';
import { Avatar } from '../components/common/Avatar';
import { StatusBadge } from '../components/common/StatusBadge';

interface DashboardPageProps {
  onNavigate: (section: NavSection) => void;
}

type Timeframe = 'Daily' | 'Weekly' | 'Monthly' | 'Yearly';

const DEPT_BAR_COLORS = ['#155724', '#52a366', '#8bc34a', '#c8e6c9'];

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate }) => {
  const { employees, departments, evaluations, loading, error } = useEpmsData();
  const [timeframe, setTimeframe] = useState<Timeframe>('Daily');

  const todayStr = new Date().toISOString().slice(0, 10);

  // Live KPI metrics computed from backend records
  const totalEmployees = employees.length;
  const evaluatedTodayCount = useMemo(
    () => evaluations.filter((e) => e.evaluationDate === todayStr).length,
    [evaluations, todayStr]
  );

  const submittedTotal = evaluations.filter((e) => e.status === 'Submitted').length;
  const checkedTotal = evaluations.filter((e) => e.status === 'Checked').length;
  const approvedTotal = evaluations.filter((e) => e.status === 'Approved').length;
  const pendingActionCount = submittedTotal + checkedTotal;

  const avgPerformance = useMemo(() => {
    const scored = evaluations.filter((e) => e.status === 'Approved');
    const source = scored.length > 0 ? scored : evaluations;
    if (source.length === 0) return 0;
    return source.reduce((acc, e) => acc + e.percentage, 0) / source.length;
  }, [evaluations]);

  // Workflow percentages
  const workflowTotal = Math.max(1, evaluations.length);
  const pct = (n: number) => Math.round((n / workflowTotal) * 100);

  // Department average performance from backend evaluations
  const deptPerformance = useMemo(() => {
    return departments.slice(0, 4).map((dept) => {
      const deptEvals = evaluations.filter((e) => e.departmentId === dept.id);
      const avg =
        deptEvals.length > 0
          ? deptEvals.reduce((s, e) => s + e.percentage, 0) / deptEvals.length
          : 0;
      return { id: dept.id, name: dept.name, score: avg };
    });
  }, [departments, evaluations]);

  // Performance trend points grouped from backend evaluations
  const trendPoints = useMemo(() => {
    const buckets = new Map<string, { sum: number; count: number }>();
    const sorted = [...evaluations].sort((a, b) =>
      a.evaluationDate.localeCompare(b.evaluationDate)
    );

    for (const ev of sorted) {
      let key = ev.evaluationDate;
      if (timeframe === 'Monthly') {
        key = ev.evaluationDate.slice(0, 7);
      } else if (timeframe === 'Yearly') {
        key = ev.evaluationDate.slice(0, 4);
      } else if (timeframe === 'Weekly') {
        const d = new Date(ev.evaluationDate);
        const startOfYear = new Date(d.getFullYear(), 0, 1);
        const week = Math.ceil(
          ((d.getTime() - startOfYear.getTime()) / 86400000 + startOfYear.getDay() + 1) / 7
        );
        key = `Wk ${week}`;
      }
      const prev = buckets.get(key) ?? { sum: 0, count: 0 };
      buckets.set(key, { sum: prev.sum + ev.percentage, count: prev.count + 1 });
    }

    return Array.from(buckets.entries())
      .slice(-7)
      .map(([label, { sum, count }]) => ({
        label,
        value: Number((sum / count).toFixed(1)),
      }));
  }, [evaluations, timeframe]);

  const recentEvaluations = useMemo(() => {
    return evaluations.slice(0, 5);
  }, [evaluations]);

  // SVG Chart Geometry
  const chartW = 620;
  const chartH = 210;
  const padL = 42;
  const padR = 32;
  const padT = 32;
  const padB = 34;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;
  const yMin = 0;
  const yMax = 100;

  const coords = trendPoints.map((pt, i) => {
    const x =
      trendPoints.length === 1
        ? padL + plotW / 2
        : padL + (i / (trendPoints.length - 1)) * plotW;
    const y = padT + ((yMax - pt.value) / (yMax - yMin)) * plotH;
    return { ...pt, x, y };
  });

  const linePath = coords
    .map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ');

  const areaPath =
    coords.length > 0
      ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`
      : '';

  const targetY = padT + ((yMax - 80) / (yMax - yMin)) * plotH;
  const lastPt = coords[coords.length - 1];

  return (
    <div className="space-y-5 pb-8">
      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
          {error}
        </div>
      )}

      {/* Hero Banner + Overlapping KPI Cards */}
      <section className="relative">
        <div className="relative h-40 sm:h-48 w-full rounded-2xl overflow-hidden shadow-md border border-[#d6e4d3]">
          <img
            src="/images/hero-farm.jpg"
            alt="Jordan River Herbs Farm"
            className="w-full h-full object-cover object-center"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(14,48,22,0.08) 0%, rgba(14,48,22,0.32) 100%)',
            }}
          />
          <div className="absolute top-4 right-4 sm:top-5 sm:right-6">
            <span className="inline-block px-4 py-1.5 rounded-full bg-[#0f381a]/70 backdrop-blur-[2px] text-white font-display-italic text-sm sm:text-base shadow">
              Healthy People. Prosperous Business.
            </span>
          </div>
        </div>

        {/* 4 Overlapping KPI Stat Cards */}
        <div className="relative z-10 -mt-14 sm:-mt-16 px-3 sm:px-6 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="card-surface p-4 sm:p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-[#1f8a3b] text-white flex items-center justify-center shrink-0 shadow-sm">
              <Users className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-[#4d6251]">Total Employees</p>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-2xl font-extrabold text-[#122417] tracking-tight">
                  {loading ? '—' : totalEmployees}
                </span>
                <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#1f8a3b]">
                  <TrendingUp className="w-3.5 h-3.5" /> Active
                </span>
              </div>
              <p className="text-[11px] text-[#6d8271] mt-0.5">in directory</p>
            </div>
          </div>

          <div className="card-surface p-4 sm:p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-[#1f8a3b] text-white flex items-center justify-center shrink-0 shadow-sm">
              <CalendarCheck className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-[#4d6251]">Evaluated Today</p>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-2xl font-extrabold text-[#122417] tracking-tight">
                  {loading ? '—' : evaluatedTodayCount}
                </span>
                <span className="text-xs font-semibold text-[#1f8a3b]">
                  {totalEmployees > 0
                    ? `${Math.round((evaluatedTodayCount / totalEmployees) * 100)}%`
                    : '0%'}
                </span>
              </div>
              <p className="text-[11px] text-[#6d8271] mt-0.5">
                of {totalEmployees} employees
              </p>
            </div>
          </div>

          <div
            onClick={() => onNavigate('approvals')}
            className="card-surface p-4 sm:p-5 flex items-center gap-4 cursor-pointer hover:border-[#d69316]/60 transition"
          >
            <div className="w-12 h-12 rounded-full bg-[#d69316] text-white flex items-center justify-center shrink-0 shadow-sm">
              <Clock className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-[#4d6251]">Pending Evaluations</p>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-2xl font-extrabold text-[#122417] tracking-tight">
                  {loading ? '—' : pendingActionCount}
                </span>
              </div>
              <p className="text-[11px] text-[#6d8271] mt-0.5">require action</p>
            </div>
          </div>

          <div className="card-surface p-4 sm:p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-[#1f8a3b] text-white flex items-center justify-center shrink-0 shadow-sm">
              <Trophy className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-[#4d6251]">Average Performance</p>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-2xl font-extrabold text-[#122417] tracking-tight">
                  {loading ? '—' : `${avgPerformance.toFixed(1)}%`}
                </span>
              </div>
              <p className="text-[11px] text-[#6d8271] mt-0.5">across evaluations</p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Grid */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Performance Trend */}
        <div className="xl:col-span-7 card-surface overflow-hidden flex flex-col">
          <div className="card-header-forest px-5 py-3 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-[15px] font-semibold tracking-tight">Performance Trend</h2>
            <div className="flex items-center gap-1 bg-white/10 p-1 rounded-lg">
              {(['Daily', 'Weekly', 'Monthly', 'Yearly'] as Timeframe[]).map((tf) => (
                <button
                  key={tf}
                  onClick={() => setTimeframe(tf)}
                  className={`px-3 py-1 rounded-md text-xs font-semibold transition ${
                    timeframe === tf
                      ? 'bg-[#34a049] text-white shadow-xs'
                      : 'text-white/85 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {tf}
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
            <div className="flex items-center justify-center gap-6 text-xs text-[#3b5240] mb-2">
              <span className="inline-flex items-center gap-2 font-medium">
                <span className="w-3 h-0.5 bg-[#28853a]" />
                Average Performance
              </span>
              <span className="inline-flex items-center gap-2 font-medium">
                <span className="w-5 border-t-2 border-dashed border-[#9eb0a1]" />
                Target (80%)
              </span>
            </div>

            {coords.length > 0 ? (
              <div className="w-full overflow-x-auto">
                <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full h-auto min-w-[460px]">
                  <defs>
                    <linearGradient id="trendAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#34a049" stopOpacity="0.22" />
                      <stop offset="100%" stopColor="#34a049" stopOpacity="0.02" />
                    </linearGradient>
                  </defs>

                  {[0, 25, 50, 75, 100].map((tick) => {
                    const y = padT + ((yMax - tick) / (yMax - yMin)) * plotH;
                    return (
                      <g key={tick}>
                        <line
                          x1={padL}
                          y1={y}
                          x2={chartW - padR}
                          y2={y}
                          stroke="#e5ece3"
                          strokeWidth="1"
                        />
                        <text
                          x={padL - 8}
                          y={y + 4}
                          textAnchor="end"
                          fontSize="11"
                          fill="#6d8271"
                          fontWeight="500"
                        >
                          {tick}
                        </text>
                      </g>
                    );
                  })}

                  <line
                    x1={padL}
                    y1={targetY}
                    x2={chartW - padR}
                    y2={targetY}
                    stroke="#94a898"
                    strokeWidth="1.5"
                    strokeDasharray="5 4"
                  />

                  <path d={areaPath} fill="url(#trendAreaGrad)" />
                  <path
                    d={linePath}
                    fill="none"
                    stroke="#28853a"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {coords.map((c, idx) => {
                    const isLast = idx === coords.length - 1;
                    return (
                      <g key={c.label}>
                        <circle
                          cx={c.x}
                          cy={c.y}
                          r={isLast ? 5.5 : 4.5}
                          fill="#ffffff"
                          stroke="#28853a"
                          strokeWidth="2.5"
                        />
                        {!isLast ? (
                          <text
                            x={c.x}
                            y={c.y - 11}
                            textAnchor="middle"
                            fontSize="11"
                            fontWeight="600"
                            fill="#1c3322"
                          >
                            {c.value.toFixed(1)}%
                          </text>
                        ) : (
                          <g transform={`translate(${c.x - 28}, ${c.y - 31})`}>
                            <rect width="56" height="22" rx="6" fill="#1f8a3b" />
                            <text
                              x="28"
                              y="14.5"
                              textAnchor="middle"
                              fontSize="11.5"
                              fontWeight="700"
                              fill="#ffffff"
                            >
                              {lastPt.value.toFixed(1)}%
                            </text>
                          </g>
                        )}
                        <text
                          x={c.x}
                          y={chartH - 10}
                          textAnchor="middle"
                          fontSize="11"
                          fontWeight="500"
                          fill="#5d7362"
                        >
                          {c.label}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            ) : (
              <div className="py-16 text-center text-sm text-[#6b806f]">
                No evaluation records yet. Create daily evaluations to view performance trends.
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Evaluation Workflow + Department Performance */}
        <div className="xl:col-span-5 flex flex-col gap-5">
          <div className="card-surface overflow-hidden">
            <div className="card-header-forest px-5 py-3 flex items-center justify-between">
              <h2 className="text-[15px] font-semibold">Evaluation Workflow</h2>
              <button
                onClick={() => onNavigate('approvals')}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#d6f2dc] hover:text-white transition"
              >
                View Details <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="p-4 sm:p-5">
              <div className="grid grid-cols-4 gap-2 items-start text-center">
                <div className="flex flex-col items-center">
                  <div className="w-10 h-10 rounded-full bg-[#229a42] text-white flex items-center justify-center shadow-xs">
                    <Check className="w-5 h-5 stroke-[2.5]" />
                  </div>
                  <p className="text-xs font-bold text-[#142619] mt-2">Submitted</p>
                  <p className="text-xs font-semibold text-[#1f8a3b]">({evaluations.length})</p>
                  <p className="text-xs font-medium text-[#526957]">
                    {evaluations.length > 0 ? '100%' : '0%'}
                  </p>
                </div>

                <div className="flex flex-col items-center">
                  <div className="w-10 h-10 rounded-full bg-[#3b82f6] text-white flex items-center justify-center shadow-xs">
                    <UserCheck className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-bold text-[#142619] mt-2 leading-tight">
                    Manager Review
                  </p>
                  <p className="text-xs font-semibold text-[#2563eb]">({submittedTotal})</p>
                  <p className="text-xs font-medium text-[#526957]">{pct(submittedTotal)}%</p>
                </div>

                <div className="flex flex-col items-center">
                  <div className="w-10 h-10 rounded-full bg-[#e69a1a] text-white flex items-center justify-center shadow-xs">
                    <Hourglass className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-bold text-[#142619] mt-2 leading-tight">
                    HR Approval
                  </p>
                  <p className="text-xs font-semibold text-[#d69316]">({checkedTotal})</p>
                  <p className="text-xs font-medium text-[#526957]">{pct(checkedTotal)}%</p>
                </div>

                <div className="flex flex-col items-center">
                  <div className="w-10 h-10 rounded-full bg-[#229a42] text-white flex items-center justify-center shadow-xs">
                    <Check className="w-5 h-5 stroke-[2.5]" />
                  </div>
                  <p className="text-xs font-bold text-[#142619] mt-2">Approved</p>
                  <p className="text-xs font-semibold text-[#1f8a3b]">({approvedTotal})</p>
                  <p className="text-xs font-medium text-[#526957]">{pct(approvedTotal)}%</p>
                </div>
              </div>
            </div>
          </div>

          <div className="card-surface overflow-hidden flex-1 flex flex-col">
            <div className="card-header-forest px-5 py-3 flex items-center justify-between">
              <h2 className="text-[15px] font-semibold">Department Performance</h2>
              <button
                onClick={() => onNavigate('reports')}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#d6f2dc] hover:text-white transition"
              >
                View Report <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="p-4 sm:p-5 flex-1 flex items-end">
              {deptPerformance.length > 0 ? (
                <div className="w-full grid grid-cols-4 gap-4 items-end pt-4">
                  {deptPerformance.map((dept, i) => {
                    const barHeight = Math.max(24, Math.round((dept.score / 100) * 115));
                    return (
                      <div key={dept.id} className="flex flex-col items-center">
                        <span className="text-xs font-bold text-[#172b1c] mb-1.5">
                          {dept.score.toFixed(1)}%
                        </span>
                        <div
                          className="w-full max-w-[54px] rounded-t-md transition-all duration-500 shadow-xs"
                          style={{
                            height: `${barHeight}px`,
                            backgroundColor: DEPT_BAR_COLORS[i % DEPT_BAR_COLORS.length],
                          }}
                        />
                        <span className="text-[11.5px] font-medium text-[#3c5241] mt-2 text-center truncate w-full">
                          {dept.name}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="w-full py-10 text-center text-xs text-[#6b806f]">
                  No departments found.
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Row */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-7 card-surface overflow-hidden">
          <div className="card-header-forest px-5 py-3 flex items-center justify-between">
            <h2 className="text-[15px] font-semibold">Recent Evaluations</h2>
            <button
              onClick={() => onNavigate('evaluations')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#d6f2dc] hover:text-white transition"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#e8efe6] bg-[#f8fbf7] text-[11.5px] font-semibold text-[#5a705e]">
                  <th className="py-2.5 px-5">Employee</th>
                  <th className="py-2.5 px-3">Department</th>
                  <th className="py-2.5 px-3">Evaluation Date</th>
                  <th className="py-2.5 px-3">Score</th>
                  <th className="py-2.5 px-5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eef3ec] text-[13px]">
                {recentEvaluations.map((ev) => (
                  <tr
                    key={ev.id}
                    onClick={() => onNavigate('evaluations')}
                    className="hover:bg-[#f6faf5] cursor-pointer transition"
                  >
                    <td className="py-3 px-5">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={ev.employeeName} size="sm" />
                        <span className="font-semibold text-[#15281a]">{ev.employeeName}</span>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-[#415746]">{ev.departmentName}</td>
                    <td className="py-3 px-3 text-[#415746]">{ev.evaluationDate}</td>
                    <td className="py-3 px-3 font-bold text-[#142619]">
                      {ev.percentage.toFixed(1)}%
                    </td>
                    <td className="py-3 px-5 text-right">
                      <StatusBadge status={ev.status} />
                    </td>
                  </tr>
                ))}
                {recentEvaluations.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-sm text-[#6b806f]">
                      No evaluations recorded yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Our Goal Banner Card */}
        <div className="xl:col-span-5 relative rounded-2xl overflow-hidden border border-[#d9e7d6] shadow-sm bg-gradient-to-r from-[#e9f2e6] via-[#eff6ec] to-[#f4f9f2] flex flex-col justify-between p-5 sm:p-6 min-h-[195px]">
          <img
            src="/images/herbs-goal.jpg"
            alt="Fresh herbs in wooden bowl"
            className="hidden sm:block absolute right-0 bottom-0 h-full w-48 object-cover object-center opacity-90 pointer-events-none"
            style={{
              maskImage: 'linear-gradient(to left, rgba(0,0,0,1) 55%, rgba(0,0,0,0) 100%)',
              WebkitMaskImage:
                'linear-gradient(to left, rgba(0,0,0,1) 55%, rgba(0,0,0,0) 100%)',
            }}
          />

          <div className="relative z-10 sm:max-w-[66%] space-y-2.5">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-[#dff0db] border border-[#bde0b7] flex items-center justify-center">
                <Leaf className="w-5 h-5 text-[#228538]" />
              </div>
              <h3 className="text-lg font-bold text-[#14361d]">Our Goal</h3>
            </div>
            <p className="text-[13.5px] leading-relaxed text-[#2d4733] font-medium">
              Build a high-performing team to achieve excellence in herbal production.
            </p>
          </div>

          <div className="relative z-10 sm:max-w-[66%] mt-5">
            <div className="flex items-center justify-between text-[11.5px] font-semibold text-[#2d5837] mb-1.5">
              <span>Excellence Progress</span>
              <span>{avgPerformance.toFixed(1)}% / 90%</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-white/80 border border-[#cde0ca] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#228538] to-[#4caf50]"
                style={{ width: `${Math.min(100, avgPerformance)}%` }}
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
