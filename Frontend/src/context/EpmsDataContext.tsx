import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  AuditLogDto,
  CreateEmployeeDto,
  DailyEvaluationDto,
  DepartmentDto,
  EmployeeDto,
  EmployeeLeaveRecordDto,
  EmployeePerformanceSummaryDto,
  EvaluationCriteriaDto,
  NotificationDto,
  PositionDto,
  WorkingCalendarDto,
} from '../types/epms';
import { epmsApi } from '../services/api';
import { useAuth } from './AuthContext';

interface EpmsDataContextValue {
  loading: boolean;
  error: string | null;
  employees: EmployeeDto[];
  departments: DepartmentDto[];
  positions: PositionDto[];
  criteria: EvaluationCriteriaDto[];
  evaluations: DailyEvaluationDto[];
  pendingChecking: DailyEvaluationDto[];
  pendingApproval: DailyEvaluationDto[];
  weeklyPerformance: EmployeePerformanceSummaryDto[];
  monthlyPerformance: EmployeePerformanceSummaryDto[];
  yearlyPerformance: EmployeePerformanceSummaryDto[];
  notifications: NotificationDto[];
  auditLogs: AuditLogDto[];
  calendarDays: WorkingCalendarDto[];
  leaveRecords: EmployeeLeaveRecordDto[];
  unreadCount: number;
  refreshAll: () => Promise<void>;
  addEmployee: (emp: CreateEmployeeDto) => Promise<void>;
  updateEmployee: (id: number, employee: CreateEmployeeDto) => Promise<void>;
  deleteEmployee: (id: number) => Promise<void>;
  addDepartment: (dept: { name: string; code?: string; description?: string }) => Promise<void>;
  updateDepartment: (id: number, dept: { name: string; code?: string; description?: string; isActive: boolean }) => Promise<void>;
  deleteDepartment: (id: number) => Promise<void>;
  addPosition: (pos: { departmentId: number; name: string; code: string; description?: string }) => Promise<void>;
  updatePosition: (id: number, pos: { name: string; code: string; description?: string; isActive: boolean }) => Promise<void>;
  deletePosition: (id: number) => Promise<void>;
  addCriteria: (crit: { departmentId?: number | null; name: string; description?: string; defaultMaximumWeight: number }) => Promise<void>;
  updateCriteria: (id: number, crit: { departmentId?: number | null; name: string; description?: string; defaultMaximumWeight: number; isActive: boolean }) => Promise<void>;
  createEvaluation: (
    employeeId: number,
    evaluationDate: string,
    scores: { evaluationCriteriaId: number; weight: number }[],
    submitNow: boolean
  ) => Promise<void>;
  updateEvaluation: (id: number, scores: { evaluationCriteriaId: number; weight: number }[]) => Promise<void>;
  submitEvaluation: (id: number) => Promise<void>;
  checkEvaluation: (id: number, comments?: string) => Promise<void>;
  returnByManager: (id: number, comments: string) => Promise<void>;
  approveEvaluation: (id: number, comments?: string) => Promise<void>;
  returnByHr: (id: number, comments: string) => Promise<void>;
  markNotificationRead: (id: number) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  upsertWorkingDay: (calendarDate: string, dayType: string, description?: string) => Promise<void>;
  updateLeaveStatus: (id: number, status: 'Approved' | 'Rejected') => Promise<void>;
}

const EpmsDataContext = createContext<EpmsDataContextValue | null>(null);

export const EpmsDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [employees, setEmployees] = useState<EmployeeDto[]>([]);
  const [departments, setDepartments] = useState<DepartmentDto[]>([]);
  const [positions, setPositions] = useState<PositionDto[]>([]);
  const [criteria, setCriteria] = useState<EvaluationCriteriaDto[]>([]);
  const [evaluations, setEvaluations] = useState<DailyEvaluationDto[]>([]);
  const [pendingChecking, setPendingChecking] = useState<DailyEvaluationDto[]>([]);
  const [pendingApproval, setPendingApproval] = useState<DailyEvaluationDto[]>([]);
  const [weeklyPerformance, setWeeklyPerformance] = useState<EmployeePerformanceSummaryDto[]>([]);
  const [monthlyPerformance, setMonthlyPerformance] = useState<EmployeePerformanceSummaryDto[]>([]);
  const [yearlyPerformance, setYearlyPerformance] = useState<EmployeePerformanceSummaryDto[]>([]);
  const [notifications, setNotifications] = useState<NotificationDto[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogDto[]>([]);
  const [calendarDays, setCalendarDays] = useState<WorkingCalendarDto[]>([]);
  const [leaveRecords, setLeaveRecords] = useState<EmployeeLeaveRecordDto[]>([]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const refreshAll = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    setError(null);

    try {
      const results = await Promise.allSettled([
        epmsApi.getEmployees(),
        epmsApi.getDepartments(),
        epmsApi.getPositions(),
        epmsApi.getCriteria(),
        epmsApi.getDailyEvaluations(),
        epmsApi.getPendingChecking(),
        epmsApi.getPendingApproval(),
        epmsApi.getWeeklyPerformance(),
        epmsApi.getMonthlyPerformance(),
        epmsApi.getYearlyPerformance(),
        epmsApi.getNotifications(),
        epmsApi.getAuditLogs(),
        epmsApi.getWorkingCalendar(),
        epmsApi.getLeaveRecords(),
      ]);

      if (results[0].status === 'fulfilled') setEmployees(results[0].value);
      if (results[1].status === 'fulfilled') setDepartments(results[1].value);
      if (results[2].status === 'fulfilled') setPositions(results[2].value);
      if (results[3].status === 'fulfilled') setCriteria(results[3].value);
      if (results[4].status === 'fulfilled') setEvaluations(results[4].value);
      if (results[5].status === 'fulfilled') setPendingChecking(results[5].value);
      if (results[6].status === 'fulfilled') setPendingApproval(results[6].value);
      if (results[7].status === 'fulfilled') setWeeklyPerformance(results[7].value);
      if (results[8].status === 'fulfilled') setMonthlyPerformance(results[8].value);
      if (results[9].status === 'fulfilled') setYearlyPerformance(results[9].value);
      if (results[10].status === 'fulfilled') setNotifications(results[10].value);
      if (results[11].status === 'fulfilled') setAuditLogs(results[11].value);
      if (results[12].status === 'fulfilled') setCalendarDays(results[12].value);
      if (results[13].status === 'fulfilled') setLeaveRecords(results[13].value);

      const coreFailed = results.slice(0, 5).every((r) => r.status === 'rejected');
      if (coreFailed) {
        setError('Could not load data from the backend API. Verify Backend is running.');
      }
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      void refreshAll();
    } else {
      setEmployees([]);
      setDepartments([]);
      setPositions([]);
      setCriteria([]);
      setEvaluations([]);
      setPendingChecking([]);
      setPendingApproval([]);
      setWeeklyPerformance([]);
      setMonthlyPerformance([]);
      setYearlyPerformance([]);
      setNotifications([]);
      setAuditLogs([]);
      setCalendarDays([]);
      setLeaveRecords([]);
    }
  }, [isAuthenticated, refreshAll]);

  const addEmployee = async (emp: CreateEmployeeDto) => {
    const created = await epmsApi.createEmployee(emp);
    setEmployees((prev) => [created, ...prev]);
  };

  const updateEmployee = async (id: number, employee: CreateEmployeeDto) => {
    const updated = await epmsApi.updateEmployee(id, employee);
    setEmployees((prev) => prev.map((item) => item.id === id ? updated : item));
  };

  const deleteEmployee = async (id: number) => {
    await epmsApi.deleteEmployee(id);
    setEmployees((prev) => prev.filter((item) => item.id !== id));
  };

  const addDepartment = async (dept: { name: string; code?: string; description?: string }) => {
    const created = await epmsApi.createDepartment(dept);
    setDepartments((prev) => [...prev, created]);
  };

  const updateDepartment = async (
    id: number,
    dept: { name: string; code?: string; description?: string; isActive: boolean }
  ) => {
    const updated = await epmsApi.updateDepartment(id, dept);
    setDepartments((prev) => prev.map((d) => (d.id === id ? updated : d)));
  };

  const deleteDepartment = async (id: number) => {
    await epmsApi.deleteDepartment(id);
    setDepartments((prev) => prev.filter((d) => d.id !== id));
  };

  const addPosition = async (pos: {
    departmentId: number;
    name: string;
    code: string;
    description?: string;
  }) => {
    const created = await epmsApi.createPosition(pos);
    setPositions((prev) => [...prev, created]);
  };

  const updatePosition = async (
    id: number,
    pos: { name: string; code: string; description?: string; isActive: boolean }
  ) => {
    const updated = await epmsApi.updatePosition(id, pos);
    setPositions((prev) => prev.map((p) => (p.id === id ? updated : p)));
  };

  const deletePosition = async (id: number) => {
    await epmsApi.deletePosition(id);
    setPositions((prev) => prev.filter((p) => p.id !== id));
  };

  const addCriteria = async (crit: {
    departmentId?: number | null;
    name: string;
    description?: string;
    defaultMaximumWeight: number;
  }) => {
    const created = await epmsApi.createCriteria(crit);
    setCriteria((prev) => [...prev, created]);
  };

  const updateCriteria = async (
    id: number,
    crit: {
      departmentId?: number | null;
      name: string;
      description?: string;
      defaultMaximumWeight: number;
      isActive: boolean;
    }
  ) => {
    const updated = await epmsApi.updateCriteria(id, crit);
    setCriteria((prev) => prev.map((c) => (c.id === id ? updated : c)));
  };

  const createEvaluation = async (
    employeeId: number,
    evaluationDate: string,
    scores: { evaluationCriteriaId: number; weight: number }[],
    submitNow: boolean
  ) => {
    let created = await epmsApi.createDailyEvaluation({
      employeeId,
      evaluationDate,
      details: scores,
    });
    if (submitNow) {
      created = await epmsApi.submitEvaluation(created.id);
    }
    setEvaluations((prev) => [created, ...prev]);
    await refreshAll();
  };

  const updateEvaluation = async (id: number, scores: { evaluationCriteriaId: number; weight: number }[]) => {
    await epmsApi.updateDailyEvaluation(id, { details: scores });
    await refreshAll();
  };

  const submitEvaluation = async (id: number) => {
    await epmsApi.submitEvaluation(id);
    await refreshAll();
  };

  const checkEvaluation = async (id: number, comments?: string) => {
    await epmsApi.checkEvaluation(id, comments);
    await refreshAll();
  };

  const returnByManager = async (id: number, comments: string) => {
    await epmsApi.returnByManager(id, comments);
    await refreshAll();
  };

  const approveEvaluation = async (id: number, comments?: string) => {
    await epmsApi.approveEvaluation(id, comments);
    await refreshAll();
  };

  const returnByHr = async (id: number, comments: string) => {
    await epmsApi.returnByHr(id, comments);
    await refreshAll();
  };

  const markNotificationRead = async (id: number) => {
    await epmsApi.markNotificationRead(id);
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  };

  const markAllNotificationsRead = async () => {
    const unread = notifications.filter((n) => !n.isRead);
    await Promise.all(unread.map((n) => epmsApi.markNotificationRead(n.id)));
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const upsertWorkingDay = async (
    calendarDate: string,
    dayType: string,
    description?: string
  ) => {
    await epmsApi.upsertWorkingCalendar({ calendarDate, dayType, description });
    const updated = await epmsApi.getWorkingCalendar();
    setCalendarDays(updated);
  };

  const updateLeaveStatus = async (id: number, status: 'Approved' | 'Rejected') => {
    const updated = await epmsApi.updateLeaveStatus(id, status);
    setLeaveRecords((prev) => prev.map((l) => (l.id === id ? updated : l)));
  };

  return (
    <EpmsDataContext.Provider
      value={{
        loading,
        error,
        employees,
        departments,
        positions,
        criteria,
        evaluations,
        pendingChecking,
        pendingApproval,
        weeklyPerformance,
        monthlyPerformance,
        yearlyPerformance,
        notifications,
        auditLogs,
        calendarDays,
        leaveRecords,
        unreadCount,
        refreshAll,
        addEmployee,
        updateEmployee,
        deleteEmployee,
        addDepartment,
        updateDepartment,
        deleteDepartment,
        addPosition,
        updatePosition,
        deletePosition,
        addCriteria,
        updateCriteria,
        createEvaluation,
        updateEvaluation,
        submitEvaluation,
        checkEvaluation,
        returnByManager,
        approveEvaluation,
        returnByHr,
        markNotificationRead,
        markAllNotificationsRead,
        upsertWorkingDay,
        updateLeaveStatus,
      }}
    >
      {children}
    </EpmsDataContext.Provider>
  );
};

export function useEpmsData() {
  const ctx = useContext(EpmsDataContext);
  if (!ctx) throw new Error('useEpmsData must be used inside EpmsDataProvider');
  return ctx;
}
