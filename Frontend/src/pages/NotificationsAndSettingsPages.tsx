import React, { useState } from 'react';
import { Bell, Calendar, CheckCheck, FileClock, Plane, ShieldAlert } from 'lucide-react';
import { useEpmsData } from '../context/EpmsDataContext';

export const NotificationsPage: React.FC = () => {
  const { notifications, markNotificationRead, markAllNotificationsRead, unreadCount } =
    useEpmsData();

  return (
    <div className="space-y-5 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#142619]">Notifications</h2>
          <p className="text-sm text-[#576f5c]">
            Workflow alerts, approval reminders, and department milestones ({unreadCount} unread).
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={() => void markAllNotificationsRead()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1f8a3b] hover:bg-[#197230] text-white text-xs font-semibold shadow-xs"
          >
            <CheckCheck className="w-4 h-4" />
            Mark All Read
          </button>
        )}
      </div>

      <div className="space-y-3">
        {notifications.map((n) => (
          <div
            key={n.id}
            onClick={() => {
              if (!n.isRead) void markNotificationRead(n.id);
            }}
            className={`card-surface p-4 flex items-start justify-between gap-4 cursor-pointer transition ${
              !n.isRead ? 'border-l-4 border-l-[#229a42] bg-[#f8fcf7]' : 'opacity-85'
            }`}
          >
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 bg-[#e6f6ea] text-[#1f8a3b]">
                <Bell className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-[#142619]">{n.title}</h3>
                  {!n.isRead && <span className="w-2 h-2 rounded-full bg-[#e03e3e]" />}
                </div>
                <p className="text-xs text-[#4a614f] mt-1">{n.message}</p>
                <p className="text-[11px] text-[#7a8f7e] mt-1.5">
                  {new Date(n.createdAt).toLocaleString()}
                </p>
              </div>
            </div>
            {!n.isRead && (
              <span className="text-[11px] font-semibold text-[#1f8a3b] shrink-0">
                Mark read
              </span>
            )}
          </div>
        ))}
        {notifications.length === 0 && (
          <div className="card-surface p-10 text-center text-sm text-[#6b806f]">
            You have no notifications.
          </div>
        )}
      </div>
    </div>
  );
};

export const SettingsPage: React.FC = () => {
  const { calendarDays, leaveRecords, auditLogs, upsertWorkingDay, updateLeaveStatus } =
    useEpmsData();
  const [tab, setTab] = useState<'calendar' | 'leaves' | 'audit'>('calendar');
  const [newCalDate, setNewCalDate] = useState(new Date().toISOString().slice(0, 10));
  const [newDayType, setNewDayType] = useState('WorkingDay');
  const [newDesc, setNewDesc] = useState('');

  const handleAddCalendar = async (e: React.FormEvent) => {
    e.preventDefault();
    await upsertWorkingDay(newCalDate, newDayType, newDesc.trim() || undefined);
    setNewDesc('');
  };

  return (
    <div className="space-y-5 pb-8">
      <div>
        <h2 className="text-xl font-bold text-[#142619]">System Settings & Governance</h2>
        <p className="text-sm text-[#576f5c]">
          Working calendar, employee leave records, and system audit trail.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setTab('calendar')}
          className={`px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 ${
            tab === 'calendar'
              ? 'bg-[#185128] text-white'
              : 'bg-white text-[#2f4734] border border-[#dce6da]'
          }`}
        >
          <Calendar className="w-4 h-4" /> Working Calendar
        </button>
        <button
          onClick={() => setTab('leaves')}
          className={`px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 ${
            tab === 'leaves'
              ? 'bg-[#185128] text-white'
              : 'bg-white text-[#2f4734] border border-[#dce6da]'
          }`}
        >
          <Plane className="w-4 h-4" /> Leave Records
        </button>
        <button
          onClick={() => setTab('audit')}
          className={`px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 ${
            tab === 'audit'
              ? 'bg-[#185128] text-white'
              : 'bg-white text-[#2f4734] border border-[#dce6da]'
          }`}
        >
          <FileClock className="w-4 h-4" /> Audit Logs
        </button>
      </div>

      {tab === 'calendar' && (
        <div className="space-y-4">
          <form onSubmit={handleAddCalendar} className="card-surface p-4 flex flex-wrap gap-3 items-end">
            <div>
              <label className="block text-xs font-semibold text-[#3a513f] mb-1">Date</label>
              <input
                type="date"
                required
                value={newCalDate}
                onChange={(e) => setNewCalDate(e.target.value)}
                className="px-3 py-2 text-sm border border-[#d5e0d2] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3a513f] mb-1">Day Type</label>
              <select
                value={newDayType}
                onChange={(e) => setNewDayType(e.target.value)}
                className="px-3 py-2 text-sm border border-[#d5e0d2] rounded-lg"
              >
                <option value="WorkingDay">WorkingDay</option>
                <option value="Weekend">Weekend</option>
                <option value="PublicHoliday">PublicHoliday</option>
              </select>
            </div>
            <div className="flex-1 min-w-[180px]">
              <label className="block text-xs font-semibold text-[#3a513f] mb-1">Description</label>
              <input
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Optional note"
                className="w-full px-3 py-2 text-sm border border-[#d5e0d2] rounded-lg"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#1f8a3b] text-white text-sm font-semibold"
            >
              Save Day
            </button>
          </form>

          <div className="card-surface overflow-hidden">
            <div className="card-header-forest px-5 py-3">
              <h3 className="text-[15px] font-semibold">Working Calendar ({calendarDays.length})</h3>
            </div>
            <div className="divide-y divide-[#eef3ec]">
              {calendarDays.map((day) => (
                <div key={day.id} className="px-5 py-3 flex items-center justify-between text-sm">
                  <div>
                    <span className="font-semibold text-[#142619]">{day.calendarDate}</span>
                    {day.description && (
                      <span className="ml-3 text-xs text-[#5d7362]">{day.description}</span>
                    )}
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      day.dayType === 'WorkingDay'
                        ? 'bg-[#e6f6ea] text-[#1c7c34]'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {day.dayType}
                  </span>
                </div>
              ))}
              {calendarDays.length === 0 && (
                <div className="p-6 text-center text-sm text-[#6b806f]">No calendar entries.</div>
              )}
            </div>
          </div>
        </div>
      )}

      {tab === 'leaves' && (
        <div className="card-surface overflow-hidden">
          <div className="card-header-forest px-5 py-3">
            <h3 className="text-[15px] font-semibold">Employee Leave Requests</h3>
          </div>
          <div className="divide-y divide-[#eef3ec]">
            {leaveRecords.map((lr) => (
              <div
                key={lr.id}
                className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-sm"
              >
                <div>
                  <p className="font-semibold text-[#142619]">
                    {lr.employeeName} — <span className="text-[#1f8a3b]">{lr.leaveType}</span>
                  </p>
                  <p className="text-xs text-[#5d7362]">
                    {lr.startDate} to {lr.endDate} {lr.reason ? `• ${lr.reason}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {lr.status === 'Pending' ? (
                    <>
                      <button
                        onClick={() => void updateLeaveStatus(lr.id, 'Approved')}
                        className="px-3 py-1 rounded-lg bg-[#1f8a3b] text-white text-xs font-semibold"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => void updateLeaveStatus(lr.id, 'Rejected')}
                        className="px-3 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-xs font-semibold"
                      >
                        Reject
                      </button>
                    </>
                  ) : (
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        lr.status === 'Approved'
                          ? 'bg-[#e6f6ea] text-[#1c7c34]'
                          : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {lr.status}
                    </span>
                  )}
                </div>
              </div>
            ))}
            {leaveRecords.length === 0 && (
              <div className="p-6 text-center text-sm text-[#6b806f]">No leave records found.</div>
            )}
          </div>
        </div>
      )}

      {tab === 'audit' && (
        <div className="card-surface overflow-hidden">
          <div className="card-header-forest px-5 py-3 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-[#bfe8c7]" />
            <h3 className="text-[15px] font-semibold">System Audit Trail</h3>
          </div>
          <div className="divide-y divide-[#eef3ec]">
            {auditLogs.map((log) => (
              <div key={log.id} className="px-5 py-3 text-xs flex flex-wrap justify-between gap-2">
                <div>
                  <span className="font-bold text-[#142619]">{log.action}</span>
                  <span className="text-[#526957]"> by {log.username} — </span>
                  <span className="text-[#2f4734]">
                    {log.entityName} #{log.entityId}
                  </span>
                </div>
                <span className="text-[#7a8f7e]">
                  {new Date(log.createdAt).toLocaleString()}
                </span>
              </div>
            ))}
            {auditLogs.length === 0 && (
              <div className="p-6 text-center text-sm text-[#6b806f]">No audit logs available.</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
