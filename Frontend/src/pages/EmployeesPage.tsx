import React, { useEffect, useMemo, useState } from 'react';
import { Filter, Pencil, Plus, Search, Trash2, UserPlus, X } from 'lucide-react';
import { useEpmsData } from '../context/EpmsDataContext';
import { Avatar } from '../components/common/Avatar';
import { useAuth } from '../context/AuthContext';
import { epmsApi } from '../services/api';
import { RolePermissionsDto, SystemUserDto } from '../types/epms';

interface EmployeesPageProps {
  globalSearch: string;
}

export const EmployeesPage: React.FC<EmployeesPageProps> = ({ globalSearch }) => {
  const { employees, departments, addEmployee, updateEmployee, deleteEmployee } = useEpmsData();
  const { user } = useAuth();
  const canCreateEmployees = ['Create', 'Manage', 'Full'].includes(user?.permissions?.employees ?? 'No Access');
  const [localSearch, setLocalSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState<string>('ALL');
  const [showAdd, setShowAdd] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [systemUsers, setSystemUsers] = useState<SystemUserDto[]>([]);
  const [rolePermissions, setRolePermissions] = useState<RolePermissionsDto[]>([]);

  useEffect(() => {
    let cancelled = false;
    Promise.allSettled([epmsApi.getSystemUsers(), epmsApi.getRolePermissions()]).then(([usersResult, permissionsResult]) => {
      if (cancelled) return;
      if (usersResult.status === 'fulfilled') setSystemUsers(usersResult.value);
      if (permissionsResult.status === 'fulfilled') setRolePermissions(permissionsResult.value);
    });
    return () => { cancelled = true; };
  }, []);

  const roleForEmployee = (employee: typeof employees[number]) => {
    if (employee.userId) {
      const linkedAccount = systemUsers.find((account) => account.id.toLowerCase() === employee.userId?.toLowerCase());
      if (linkedAccount) return linkedAccount;
    }

    // Employees and System Users are often created separately, so their user IDs
    // may not be linked. Use a unique exact full-name match as a fallback.
    const normalizedName = employee.fullName.trim().replace(/\s+/g, ' ').toLowerCase();
    const matchingNames = systemUsers.filter((account) =>
      (account.fullName ?? '').trim().replace(/\s+/g, ' ').toLowerCase() === normalizedName
    );
    if (matchingNames.length === 1) return matchingNames[0];

    const normalizedCode = employee.employeeCode.trim().toLowerCase();
    const matchingUsernames = systemUsers.filter((account) => account.username.trim().toLowerCase() === normalizedCode);
    return matchingUsernames.length === 1 ? matchingUsernames[0] : null;
  };

  const permissionSummary = (roles: string[]) => roles.map((role) => {
    const configured = rolePermissions.find((item) => item.roleName.toLowerCase() === role.toLowerCase());
    if (!configured) return `${role}: permissions unavailable`;
    const granted = configured.permissions.filter((permission) => !['No Access', 'None'].includes(permission.accessLevel));
    return `${role}: ${granted.length ? granted.map((permission) => `${permission.moduleKey} (${permission.accessLevel})`).join(', ') : 'No module access'}`;
  }).join('\n');

  const grantedPermissionCount = (roles: string[]) => roles.reduce((count, role) => {
    const configured = rolePermissions.find((item) => item.roleName.toLowerCase() === role.toLowerCase());
    return count + (configured?.permissions.filter((permission) => !['No Access', 'None'].includes(permission.accessLevel)).length ?? 0);
  }, 0);

  const [form, setForm] = useState({
    employeeCode: '',
    firstName: '',
    lastName: '',
    departmentId: departments[0]?.id ?? 0,
    employmentDate: new Date().toISOString().slice(0, 10),
    employmentStatus: 'Active',
    gender: 'Male',
    educationalQualification: '',
    professionalSpecialty: '',
  });

  const filtered = useMemo(() => {
    const q = (localSearch || globalSearch).trim().toLowerCase();
    return employees.filter((e) => {
      const matchesDept = deptFilter === 'ALL' || String(e.departmentId) === deptFilter;
      const matchesQuery =
        !q ||
        e.fullName.toLowerCase().includes(q) ||
        e.employeeCode.toLowerCase().includes(q) ||
        e.departmentName.toLowerCase().includes(q);
      return matchesDept && matchesQuery;
    });
  }, [employees, localSearch, globalSearch, deptFilter]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);
    try {
      const payload = {
        employeeCode: form.employeeCode.trim(),
        userId: employees.find((emp) => emp.id === editingEmployee)?.userId ?? undefined,
        firstName: form.firstName.trim(),
        middleName: employees.find((emp) => emp.id === editingEmployee)?.middleName ?? undefined,
        lastName: form.lastName.trim(),
        departmentId: Number(form.departmentId || departments[0]?.id),
        employmentDate: form.employmentDate,
        employmentStatus: form.employmentStatus,
        gender: form.gender,
        educationalQualification: form.educationalQualification.trim() || undefined,
        professionalSpecialty: form.professionalSpecialty.trim() || undefined,
      };
      if (editingEmployee === null) await addEmployee(payload);
      else await updateEmployee(editingEmployee, payload);
      setShowAdd(false);
      setEditingEmployee(null);
      setForm({
        employeeCode: '',
        firstName: '',
        lastName: '',
        departmentId: departments[0]?.id ?? 0,
        employmentDate: new Date().toISOString().slice(0, 10),
        employmentStatus: 'Active',
        gender: 'Male',
        educationalQualification: '',
        professionalSpecialty: '',
      });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to create employee.');
    } finally {
      setSubmitting(false);
    }
  };

  const beginEdit = (emp: typeof employees[number]) => {
    setForm({ employeeCode: emp.employeeCode, firstName: emp.firstName, lastName: emp.lastName, departmentId: emp.departmentId, employmentDate: emp.employmentDate, employmentStatus: emp.employmentStatus, gender: emp.gender || 'Male', educationalQualification: emp.educationalQualification || '', professionalSpecialty: emp.professionalSpecialty || '' });
    setEditingEmployee(emp.id);
    setFormError(null);
    setShowAdd(true);
  };

  const handleDelete = async (emp: typeof employees[number]) => {
    if (!window.confirm(`Delete ${emp.fullName}? This cannot be undone.`)) return;
    try {
      await deleteEmployee(emp.id);
    } catch (err) {
      window.alert(err instanceof Error ? err.message : 'Failed to delete employee.');
    }
  };

  return (
    <div className="space-y-5 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#142619]">Employees Directory</h2>
          <p className="text-sm text-[#576f5c]">
            Manage employee profiles, department assignments, and active status.
          </p>
        </div>
        {canCreateEmployees && <button
          onClick={() => {
            setForm((f) => ({
              ...f,
              departmentId: f.departmentId || departments[0]?.id || 0,
            }));
            setShowAdd(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1f8a3b] hover:bg-[#197230] text-white text-sm font-semibold shadow-sm transition"
        >
          <UserPlus className="w-4 h-4" />
          Add Employee
        </button>}
      </div>

      <div className="card-surface p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-[#6d8271] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder="Filter by name, code, or department..."
            className="w-full pl-9 pr-4 py-2 text-sm bg-[#f5f8f4] border border-[#dce6da] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#28853a]/30"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-[#576f5c]" />
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="px-3 py-2 text-sm bg-[#f5f8f4] border border-[#dce6da] rounded-lg text-[#18291d] focus:outline-none"
          >
            <option value="ALL">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={String(d.id)}>
                {d.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="card-surface overflow-hidden">
        <div className="card-header-forest px-5 py-3 flex items-center justify-between">
          <h3 className="text-[15px] font-semibold">
            Registered Staff ({filtered.length})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#e8efe6] bg-[#f8fbf7] text-xs font-semibold text-[#5a705e]">
                <th className="py-3 px-5">Code</th>
                <th className="py-3 px-4">Employee</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Hire Date</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-5 text-right">Status</th>
                {(canCreateEmployees || ['Manage', 'Full'].includes(user?.permissions?.employees ?? 'No Access')) && <th className="py-3 px-4 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef3ec] text-sm">
              {filtered.map((emp) => (
                <tr key={emp.id} className="hover:bg-[#f6faf5] transition">
                  <td className="py-3 px-5 font-mono text-xs font-semibold text-[#2d5837]">
                    {emp.employeeCode}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <Avatar name={emp.fullName} size="sm" />
                      <div>
                        <p className="font-semibold text-[#142619]">{emp.fullName}</p>
                        <p className="text-xs text-[#647a68]">
                          {emp.professionalSpecialty || emp.educationalQualification || 'Staff Member'}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-[#374d3c]">{emp.departmentName}</td>
                  <td className="py-3 px-4 text-[#526957]">{emp.employmentDate}</td>
                  <td className="py-3 px-4">
                    {(() => {
                      const account = roleForEmployee(emp);
                      const roles = account?.roles.length ? account.roles : ['Employee'];
                      const isDefaultRole = !account?.roles.length;
                      return <div className="flex flex-wrap gap-1" title={`${isDefaultRole ? 'Default role (no role assigned in System Users). ' : ''}${permissionSummary(roles)}`}>
                        <div className="flex flex-wrap gap-1">{roles.map((role) => <span key={role} className="inline-flex rounded-full border border-[#d4e6d0] bg-[#eef5ec] px-2 py-0.5 text-[11px] font-semibold text-[#1c5e2b]">{role}</span>)}</div>
                        <span className="w-full text-[11px] text-[#647a68]">{grantedPermissionCount(roles)} module permissions</span>
                      </div>;
                    })()}
                  </td>
                  <td className="py-3 px-5 text-right">
                    <span
                      className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        emp.employmentStatus === 'Active'
                          ? 'bg-[#e6f6ea] text-[#1c7c34]'
                          : 'bg-[#fef6e4] text-[#b77409]'
                      }`}
                    >
                      {emp.employmentStatus}
                    </span>
                  </td>
                  {(canCreateEmployees || ['Manage', 'Full'].includes(user?.permissions?.employees ?? 'No Access')) && <td className="py-3 px-4 text-right whitespace-nowrap">
                    <button onClick={() => beginEdit(emp)} aria-label={`Edit ${emp.fullName}`} className="rounded-lg p-2 text-[#185128] hover:bg-[#eaf4e9]"><Pencil className="h-4 w-4" /></button>
                    <button onClick={() => void handleDelete(emp)} aria-label={`Delete ${emp.fullName}`} className="rounded-lg p-2 text-rose-700 hover:bg-rose-50"><Trash2 className="h-4 w-4" /></button>
                  </td>}
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-sm text-[#6b806f]">
                    No employees found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showAdd && canCreateEmployees && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden border border-[#dce6da]">
            <div className="card-header-forest px-5 py-3.5 flex items-center justify-between">
              <h3 className="font-semibold flex items-center gap-2">
                {editingEmployee === null ? <Plus className="w-4 h-4" /> : <Pencil className="w-4 h-4" />} {editingEmployee === null ? 'Register New Employee' : 'Edit Employee'}
              </h3>
              <button onClick={() => { setShowAdd(false); setEditingEmployee(null); }} className="text-white/80 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="p-5 space-y-4">
              {formError && (
                <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                  {formError}
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#3a513f] mb-1">
                    Employee Code
                  </label>
                  <input
                    required
                    value={form.employeeCode}
                    onChange={(e) => setForm({ ...form, employeeCode: e.target.value })}
                    placeholder="e.g. JRH-1001"
                    className="w-full px-3 py-2 text-sm border border-[#d5e0d2] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3a513f] mb-1">
                    Employment Date
                  </label>
                  <input
                    type="date"
                    required
                    value={form.employmentDate}
                    onChange={(e) => setForm({ ...form, employmentDate: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-[#d5e0d2] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3a513f] mb-1">
                    First Name
                  </label>
                  <input
                    required
                    value={form.firstName}
                    onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-[#d5e0d2] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3a513f] mb-1">
                    Last Name
                  </label>
                  <input
                    required
                    value={form.lastName}
                    onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-[#d5e0d2] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3a513f] mb-1">
                    Department
                  </label>
                  <select
                    required
                    value={form.departmentId}
                    onChange={(e) => setForm({ ...form, departmentId: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-sm border border-[#d5e0d2] rounded-lg"
                  >
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3a513f] mb-1">
                    Gender
                  </label>
                  <select
                    required
                    value={form.gender}
                    onChange={(e) => setForm({ ...form, gender: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-[#d5e0d2] rounded-lg"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3a513f] mb-1">Employment Status</label>
                  <select required value={form.employmentStatus} onChange={(e) => setForm({ ...form, employmentStatus: e.target.value })} className="w-full px-3 py-2 text-sm border border-[#d5e0d2] rounded-lg">
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3a513f] mb-1">
                  Specialty / Qualification
                </label>
                <input
                  value={form.professionalSpecialty}
                  onChange={(e) => setForm({ ...form, professionalSpecialty: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#d5e0d2] rounded-lg"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => { setShowAdd(false); setEditingEmployee(null); }}
                  className="px-4 py-2 text-sm font-medium text-[#475f4c] hover:bg-[#f0f5ef] rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 text-sm font-semibold text-white bg-[#1f8a3b] hover:bg-[#197230] disabled:opacity-60 rounded-lg shadow-sm"
                >
                  {submitting ? 'Saving...' : editingEmployee === null ? 'Save Employee' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
