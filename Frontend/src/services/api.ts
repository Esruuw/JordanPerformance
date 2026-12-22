import {
  AuditLogDto,
  AuthUser,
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
  SystemUserDto,
  RolePermissionsDto,
} from '../types/epms';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

let unauthorizedHandler: (() => void) | null = null;

export function setUnauthorizedHandler(handler: () => void) {
  unauthorizedHandler = handler;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const rawAuth = localStorage.getItem('jrh_auth');
  let token: string | undefined;
  if (rawAuth) {
    try {
      token = (JSON.parse(rawAuth) as AuthUser).token;
    } catch {
      token = undefined;
    }
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    if (unauthorizedHandler && !path.startsWith('/auth/login')) {
      unauthorizedHandler();
    }
  }

  if (!response.ok) {
    const text = await response.text().catch(() => response.statusText);
    let message = text || `HTTP ${response.status}`;
    try {
      const parsed = JSON.parse(text);
      if (parsed?.error) message = parsed.error;
      else if (parsed?.message) message = parsed.message;
      else if (parsed?.title) message = parsed.title;
    } catch {
      // keep raw text
    }
    throw new ApiError(response.status, message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export const epmsApi = {
  login: (username: string, password: string) =>
    apiRequest<AuthUser>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),
  getSystemUsers: () => apiRequest<SystemUserDto[]>('/auth/users'),
  registerUser: (payload: { username: string; fullName: string; password: string; roles: string[]; isActive: boolean }) =>
    apiRequest<SystemUserDto>('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  resetUserPin: (id: string, pin: string) =>
    apiRequest<void>(`/auth/users/${id}/pin`, { method: 'PUT', body: JSON.stringify({ pin }) }),
  getMyPermissions: () => apiRequest<Record<string, string>>('/permissions/me'),
  getRolePermissions: () => apiRequest<RolePermissionsDto[]>('/permissions/roles'),
  saveRolePermissions: (roleName: string, permissions: { moduleKey: string; accessLevel: string }[]) =>
    apiRequest<RolePermissionsDto>(`/permissions/roles/${encodeURIComponent(roleName)}`, {
      method: 'PUT', body: JSON.stringify({ permissions }),
    }),

  getEmployees: () => apiRequest<EmployeeDto[]>('/employees'),
  createEmployee: (payload: CreateEmployeeDto) =>
    apiRequest<EmployeeDto>('/employees', { method: 'POST', body: JSON.stringify(payload) }),
  updateEmployee: (id: number, payload: unknown) =>
    apiRequest<EmployeeDto>(`/employees/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteEmployee: (id: number) => apiRequest<void>(`/employees/${id}`, { method: 'DELETE' }),

  getDepartments: () => apiRequest<DepartmentDto[]>('/departments'),
  createDepartment: (payload: { name: string; code?: string; description?: string }) =>
    apiRequest<DepartmentDto>('/departments', { method: 'POST', body: JSON.stringify(payload) }),
  updateDepartment: (id: number, payload: { name: string; code?: string; description?: string; isActive: boolean }) =>
    apiRequest<DepartmentDto>(`/departments/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteDepartment: (id: number) =>
    apiRequest<void>(`/departments/${id}`, { method: 'DELETE' }),

  getPositions: () => apiRequest<PositionDto[]>('/positions'),
  createPosition: (payload: { departmentId: number; name: string; code: string; description?: string }) =>
    apiRequest<PositionDto>('/positions', { method: 'POST', body: JSON.stringify(payload) }),
  updatePosition: (id: number, payload: { name: string; code: string; description?: string; isActive: boolean }) =>
    apiRequest<PositionDto>(`/positions/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deletePosition: (id: number) =>
    apiRequest<void>(`/positions/${id}`, { method: 'DELETE' }),

  getCriteria: (departmentId?: number) =>
    apiRequest<EvaluationCriteriaDto[]>(
      `/evaluation-criteria${departmentId ? `?departmentId=${departmentId}` : ''}`
    ),
  createCriteria: (payload: { departmentId?: number | null; name: string; description?: string; defaultMaximumWeight: number }) =>
    apiRequest<EvaluationCriteriaDto>('/evaluation-criteria', { method: 'POST', body: JSON.stringify(payload) }),
  updateCriteria: (id: number, payload: { departmentId?: number | null; name: string; description?: string; defaultMaximumWeight: number; isActive: boolean }) =>
    apiRequest<EvaluationCriteriaDto>(`/evaluation-criteria/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),

  getDailyEvaluations: (params?: string) =>
    apiRequest<DailyEvaluationDto[]>(`/daily-evaluations${params ? `?${params}` : ''}`),
  createDailyEvaluation: (payload: {
    employeeId: number;
    evaluationDate: string;
    details: { evaluationCriteriaId: number; weight: number }[];
  }) =>
    apiRequest<DailyEvaluationDto>('/daily-evaluations', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateDailyEvaluation: (id: number, payload: {
    details: { evaluationCriteriaId: number; weight: number }[];
  }) =>
    apiRequest<DailyEvaluationDto>(`/daily-evaluations/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  submitEvaluation: (id: number, comments?: string) =>
    apiRequest<DailyEvaluationDto>(`/daily-evaluations/${id}/submit`, {
      method: 'POST',
      body: JSON.stringify({ comments }),
    }),

  getPendingChecking: () => apiRequest<DailyEvaluationDto[]>('/evaluations/pending-checking'),
  checkEvaluation: (id: number, comments?: string) =>
    apiRequest<DailyEvaluationDto>(`/evaluations/${id}/check`, {
      method: 'POST',
      body: JSON.stringify({ comments }),
    }),
  returnByManager: (id: number, comments: string) =>
    apiRequest<DailyEvaluationDto>(`/evaluations/${id}/return-by-manager`, {
      method: 'POST',
      body: JSON.stringify({ comments }),
    }),

  getPendingApproval: () => apiRequest<DailyEvaluationDto[]>('/evaluations/pending-approval'),
  approveEvaluation: (id: number, comments?: string) =>
    apiRequest<DailyEvaluationDto>(`/evaluations/${id}/approve`, {
      method: 'POST',
      body: JSON.stringify({ comments }),
    }),
  returnByHr: (id: number, comments: string) =>
    apiRequest<DailyEvaluationDto>(`/evaluations/${id}/return-by-hr`, {
      method: 'POST',
      body: JSON.stringify({ comments }),
    }),

  getWeeklyPerformance: (params?: string) =>
    apiRequest<EmployeePerformanceSummaryDto[]>(`/performance/weekly${params ? `?${params}` : ''}`),
  getMonthlyPerformance: (params?: string) =>
    apiRequest<EmployeePerformanceSummaryDto[]>(`/performance/monthly${params ? `?${params}` : ''}`),
  getYearlyPerformance: (params?: string) =>
    apiRequest<EmployeePerformanceSummaryDto[]>(`/performance/yearly${params ? `?${params}` : ''}`),
  getMyPerformance: (periodType = 'monthly') =>
    apiRequest<EmployeePerformanceSummaryDto>(`/my-performance?periodType=${periodType}`),

  getNotifications: () => apiRequest<NotificationDto[]>('/notifications'),
  markNotificationRead: (id: number) =>
    apiRequest<void>(`/notifications/${id}/read`, { method: 'POST' }),

  getAuditLogs: () => apiRequest<AuditLogDto[]>('/audit-logs'),

  getWorkingCalendar: () => apiRequest<WorkingCalendarDto[]>('/working-calendar'),
  upsertWorkingCalendar: (payload: { calendarDate: string; dayType: string; description?: string }) =>
    apiRequest<WorkingCalendarDto>('/working-calendar', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getLeaveRecords: () => apiRequest<EmployeeLeaveRecordDto[]>('/leave-records'),
  updateLeaveStatus: (id: number, status: string) =>
    apiRequest<EmployeeLeaveRecordDto>(`/leave-records/${id}/status`, {
      method: 'POST',
      body: JSON.stringify({ status }),
    }),
};
