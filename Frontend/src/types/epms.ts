export type RoleName =
  | 'Administrator'
  | 'DepartmentController'
  | 'DepartmentManager'
  | 'HR'
  | 'Employee';

export type NavSection =
  | 'dashboard'
  | 'employees'
  | 'departments'
  | 'positions'
  | 'users'
  | 'resetPin'
  | 'criteria'
  | 'evaluations'
  | 'approvals'
  | 'reports'
  | 'notifications'
  | 'settings';

export interface AuthUser {
  token: string;
  userId: string;
  username: string;
  email?: string;
  roles: RoleName[];
  permissions: Record<string, string>;
  expiresAt: string;
}

export interface SystemUserDto {
  id: string;
  username: string;
  fullName?: string | null;
  email?: string | null;
  isActive: boolean;
  lastLoginAt?: string | null;
  roles: string[];
}

export interface RolePermissionsDto {
  roleName: string;
  permissions: { moduleKey: string; accessLevel: string }[];
}

export interface DepartmentDto {
  id: number;
  name: string;
  code?: string | null;
  description?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string | null;
}

export interface PositionDto {
  id: number;
  departmentId: number;
  departmentName: string;
  name: string;
  code: string;
  description?: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface EvaluationCriteriaDto {
  id: number;
  departmentId?: number | null;
  departmentName?: string | null;
  name: string;
  description?: string | null;
  defaultMaximumWeight: number;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string | null;
}

export interface EmployeeDto {
  id: number;
  userId?: string | null;
  employeeCode: string;
  firstName: string;
  middleName?: string | null;
  lastName: string;
  fullName: string;
  gender?: string | null;
  educationalQualification?: string | null;
  professionalSpecialty?: string | null;
  employmentDate: string;
  departmentId: number;
  departmentName: string;
  employmentStatus: string;
  createdAt: string;
  updatedAt?: string | null;
}

export interface CreateEmployeeDto {
  userId?: string | null;
  employeeCode: string;
  firstName: string;
  middleName?: string | null;
  lastName: string;
  gender?: string | null;
  educationalQualification?: string | null;
  professionalSpecialty?: string | null;
  employmentDate: string;
  departmentId: number;
  employmentStatus: string;
}

export interface DailyEvaluationDetailDto {
  id: number;
  evaluationCriteriaId: number;
  criterionNameSnapshot: string;
  weight: number;
  maximumWeight: number;
}

export interface WorkflowHistoryDto {
  id: number;
  dailyEvaluationId: number;
  actionBy: string;
  actionByUsername: string;
  actionType: string;
  previousStatus?: string | null;
  newStatus: string;
  comments?: string | null;
  actionDate: string;
}

export type EvaluationStatus =
  | 'Draft'
  | 'Submitted'
  | 'Checked'
  | 'Approved'
  | 'ReturnedByManager'
  | 'ReturnedByHR';

export interface DailyEvaluationDto {
  id: number;
  employeeId: number;
  employeeCode: string;
  employeeName: string;
  evaluationDate: string;
  departmentId: number;
  departmentName: string;
  evaluatedBy: string;
  evaluatedByUsername: string;
  totalWeight: number;
  maximumTotalWeight: number;
  percentage: number;
  status: EvaluationStatus;
  submittedAt?: string | null;
  createdAt: string;
  updatedAt?: string | null;
  details: DailyEvaluationDetailDto[];
  workflowHistory: WorkflowHistoryDto[];
}

export interface EmployeePerformanceSummaryDto {
  employeeId: number;
  employeeCode: string;
  employeeName: string;
  departmentName: string;
  periodType: string;
  periodStart: string;
  periodEnd: string;
  approvedEvaluatedDays: number;
  expectedWorkingDays: number;
  approvedLeaveDays: number;
  missingEvaluationDays: number;
  sumTotalWeight: number;
  sumMaximumTotalWeight: number;
  averageDailyWeight: number;
  averageMaximumWeight: number;
  percentage: number;
}

export interface NotificationDto {
  id: number;
  userId: string;
  title: string;
  message: string;
  notificationType: string;
  referenceId?: number | null;
  isRead: boolean;
  createdAt: string;
}

export interface AuditLogDto {
  id: number;
  userId: string;
  username: string;
  action: string;
  entityName: string;
  entityId: string;
  oldValues?: string | null;
  newValues?: string | null;
  ipAddress?: string | null;
  createdAt: string;
}

export interface WorkingCalendarDto {
  id: number;
  calendarDate: string;
  dayType: string;
  description?: string | null;
}

export interface EmployeeLeaveRecordDto {
  id: number;
  employeeId: number;
  employeeName: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  status: string;
  reason?: string | null;
  approvedBy?: string | null;
  createdAt: string;
}
