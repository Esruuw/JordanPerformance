import React, { useEffect, useMemo, useState } from 'react';
import { BarChart3, Building2, Check, CheckCircle2, ClipboardCheck, ClipboardList, Crown, Filter, Home, Info, Pencil, Plus, RotateCcw, Save, Settings, Shield, Star, Trash2, UserRound, Users, UsersRound, X } from 'lucide-react';
import { useEpmsData } from '../context/EpmsDataContext';
import { DepartmentDto, EvaluationCriteriaDto, PositionDto, SystemUserDto } from '../types/epms';
import { epmsApi } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const DepartmentsPage: React.FC = () => {
  const { departments, employees, addDepartment, updateDepartment, deleteDepartment } = useEpmsData();
  const { user } = useAuth();
  const canManageDepartments = ['Manage', 'Full'].includes(user?.permissions?.departments ?? 'No Access');
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);

  const [editing, setEditing] = useState<DepartmentDto | null>(null);
  const [editForm, setEditForm] = useState({ name: '', code: '', description: '', isActive: true });

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setError(null);
    try {
      await addDepartment({
        name: name.trim(),
        code: code.trim() || undefined,
        description: description.trim() || undefined,
      });
      setName('');
      setCode('');
      setDescription('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create department.');
    }
  };

  const openEdit = (dept: DepartmentDto) => {
    setEditing(dept);
    setEditForm({
      name: dept.name,
      code: dept.code ?? '',
      description: dept.description ?? '',
      isActive: dept.isActive,
    });
    setError(null);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setError(null);
    try {
      await updateDepartment(editing.id, {
        name: editForm.name.trim(),
        code: editForm.code.trim() || undefined,
        description: editForm.description.trim() || undefined,
        isActive: editForm.isActive,
      });
      setEditing(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update department.');
    }
  };

  const handleDelete = async (dept: DepartmentDto) => {
    if (!window.confirm(`Delete department "${dept.name}"?`)) return;
    setError(null);
    try {
      await deleteDepartment(dept.id);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Cannot delete department. Ensure no employees or positions are linked to it.'
      );
    }
  };

  return (
    <div className="space-y-5 pb-8">
      <div>
        <h2 className="text-xl font-bold text-[#142619]">Departments</h2>
        <p className="text-sm text-[#576f5c]">
          Organizational units across Jordan River Herbs Plc.
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
          {error}
        </div>
      )}

      {canManageDepartments && <form onSubmit={handleAdd} className="card-surface p-5 space-y-3 max-w-2xl">
        <h3 className="text-sm font-bold text-[#142619] flex items-center gap-2">
          <Plus className="w-4 h-4 text-[#1f8a3b]" /> Add New Department
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Department name"
            className="px-3 py-2 text-sm border border-[#d5e0d2] rounded-lg"
          />
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Code (e.g. PROD)"
            className="px-3 py-2 text-sm border border-[#d5e0d2] rounded-lg"
          />
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short description"
            className="px-3 py-2 text-sm border border-[#d5e0d2] rounded-lg"
          />
        </div>
        <button
          type="submit"
          className="px-4 py-2 text-sm font-semibold text-white bg-[#1f8a3b] hover:bg-[#197230] rounded-lg"
        >
          Create Department
        </button>
      </form>}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {departments.map((dept) => {
          const empCount = employees.filter((e) => e.departmentId === dept.id).length;
          return (
            <div key={dept.id} className="card-surface overflow-hidden flex flex-col">
              <div className="card-header-forest px-4 py-3 flex items-center justify-between">
                <span className="font-semibold text-sm flex items-center gap-2 truncate">
                  <Building2 className="w-4 h-4 text-[#bfe8c7] shrink-0" />
                  <span className="truncate">{dept.name}</span>
                </span>
                {dept.code && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-white/15 font-mono shrink-0">
                    {dept.code}
                  </span>
                )}
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <p className="text-xs text-[#4b6250] leading-relaxed">
                  {dept.description || 'Core operational department.'}
                </p>
                <div className="flex items-center justify-between pt-2 border-t border-[#edf2eb] text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#1c4225]">
                    <Users className="w-3.5 h-3.5 text-[#28853a]" />
                    {empCount} Employees
                  </span>
                  {canManageDepartments && <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => openEdit(dept)}
                      className="p-1.5 rounded-lg text-[#285e35] hover:bg-[#eaf3e8] transition"
                      title="Edit department"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => void handleDelete(dept)}
                      className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition"
                      title="Delete department"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {editing && canManageDepartments && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-[#dce6da]">
            <div className="card-header-forest px-5 py-3.5 flex items-center justify-between">
              <h3 className="font-semibold">Edit Department</h3>
              <button onClick={() => setEditing(null)} className="text-white/80 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="p-5 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#3a513f] mb-1">Name</label>
                <input
                  required
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#d5e0d2] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3a513f] mb-1">Code</label>
                <input
                  value={editForm.code}
                  onChange={(e) => setEditForm({ ...editForm, code: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#d5e0d2] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3a513f] mb-1">Description</label>
                <input
                  value={editForm.description}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#d5e0d2] rounded-lg"
                />
              </div>
              <label className="flex items-center gap-2 text-xs font-semibold text-[#3a513f]">
                <input
                  type="checkbox"
                  checked={editForm.isActive}
                  onChange={(e) => setEditForm({ ...editForm, isActive: e.target.checked })}
                  className="accent-[#1f8a3b]"
                />
                Active Department
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="px-4 py-2 text-sm text-[#475f4c] hover:bg-[#f0f5ef] rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-semibold text-white bg-[#1f8a3b] hover:bg-[#197230] rounded-lg"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export const SystemUsersPage: React.FC<{
  onResetPin: (user: { id: string; username: string; fullName: string }) => void;
}> = ({ onResetPin }) => {
  const { employees } = useEpmsData();
  const { user: authUser } = useAuth();
  type SystemUser = { id: string; username: string; fullName: string; assignedRoles: string[]; status: string };
  const [users, setUsers] = useState<SystemUser[]>([]);

  const [showCreate, setShowCreate] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const [createForm, setCreateForm] = useState({
    username: '',
    password: '',
    fullName: '',
    assignedRoles: [] as string[],
    accountActive: true,
  });

  const [editForm, setEditForm] = useState({
    username: '',
    fullName: '',
    assignedRoles: [] as string[],
    accountActive: true,
  });

  const availableRoles = authUser?.roles.includes('Administrator')
    ? ['Super Admin', 'Human Resource', 'Manager', 'Department Controller', 'Employee']
    : ['Employee'];
  const roleSummaries = [
    { role: 'Super Admin', label: 'Super Admin', access: 'Full Access', icon: Crown, color: 'border-amber-200 bg-amber-50 text-amber-600', badge: 'bg-amber-100 text-amber-800' },
    { role: 'Human Resource', label: 'HR', access: 'Limited Access', icon: Users, color: 'border-blue-200 bg-blue-50 text-blue-600', badge: 'bg-blue-100 text-blue-800' },
    { role: 'Manager', label: 'Manager', access: 'Assigned Access', icon: UsersRound, color: 'border-violet-200 bg-violet-50 text-violet-600', badge: 'bg-violet-100 text-violet-800' },
    { role: 'Department Controller', label: 'Department Controller', access: 'Custom Access', icon: Shield, color: 'border-orange-200 bg-orange-50 text-orange-600', badge: 'bg-orange-100 text-orange-800' },
    { role: 'Employee', label: 'Employee', access: 'Own Access', icon: UserRound, color: 'border-teal-200 bg-teal-50 text-teal-600', badge: 'bg-teal-100 text-teal-800' },
  ];
  const roleToApi: Record<string, string> = {
    'Super Admin': 'Administrator',
    'Human Resource': 'HR',
    Manager: 'DepartmentManager',
    'Department Controller': 'DepartmentController',
    Employee: 'Employee',
  };
  const userAccess = authUser?.permissions?.users ?? 'No Access';
  const canCreateUsers = ['Create', 'Manage', 'Full'].includes(userAccess);
  const canManageUsers = ['Manage', 'Full'].includes(userAccess);

  const mapUser = (user: SystemUserDto): SystemUser => ({
    id: user.id,
    username: user.username,
    fullName: user.fullName || user.username,
    assignedRoles: user.roles.map((role) => Object.keys(roleToApi).find((label) => roleToApi[label] === role) || role),
    status: user.isActive ? 'Active' : 'Inactive',
  });

  useEffect(() => {
    void epmsApi.getSystemUsers()
      .then((items) => setUsers(items.map(mapUser)))
      .catch((err: unknown) => setError(err instanceof Error ? err.message : 'Failed to load system users.'));
  }, []);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createForm.username.trim() || !createForm.fullName.trim() || createForm.assignedRoles.length === 0) {
      setError('Please fill all required fields and select at least one role.');
      return;
    }
    
    setError(null);
    try {
      const created = await epmsApi.registerUser({
        username: createForm.username.trim(),
        fullName: createForm.fullName.trim(),
        password: createForm.password,
        roles: createForm.assignedRoles.map((role) => roleToApi[role]),
        isActive: createForm.accountActive,
      });
      setUsers((current) => [mapUser(created), ...current]);
      setShowCreate(false);
      setCreateForm({ username: '', password: '', fullName: '', assignedRoles: [], accountActive: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create user.');
    }
  };

  const handleEditUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    setUsers(users.map(u => 
      u.id === editingUser.id 
        ? {
            ...u,
            username: editForm.username.trim(),
            fullName: editForm.fullName.trim(),
            assignedRoles: [...editForm.assignedRoles],
            status: editForm.accountActive ? 'Active' : 'Inactive',
          }
        : u
    ));
    
    setEditingUser(null);
    setError(null);
  };

  const openEditUser = (user: any) => {
    setEditingUser(user);
    setEditForm({
      username: user.username,
      fullName: user.fullName,
      assignedRoles: [...user.assignedRoles],
      accountActive: user.status === 'Active',
    });
    setError(null);
  };

  const toggleRole = (role: string, isCreate: boolean) => {
    if (isCreate) {
      setCreateForm(prev => ({
        ...prev,
        assignedRoles: prev.assignedRoles.includes(role)
          ? prev.assignedRoles.filter(r => r !== role)
          : [...prev.assignedRoles, role]
      }));
    } else {
      setEditForm(prev => ({
        ...prev,
        assignedRoles: prev.assignedRoles.includes(role)
          ? prev.assignedRoles.filter(r => r !== role)
          : [...prev.assignedRoles, role]
      }));
    }
  };

  return (
    <div className="space-y-5 pb-8">
      <div>
        <h2 className="text-xl font-bold text-[#142619]">System Users & Roles</h2>
        <p className="text-sm text-[#576f5c]">
          Manage user accounts and assign system roles with specific permissions and access levels.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-3">
        {roleSummaries.map(({ role, label, access, icon: Icon, color, badge }) => {
          const count = users.filter((user) => user.assignedRoles.includes(role)).length;
          return (
            <div key={role} className={`flex items-center gap-3 rounded-xl border p-3.5 ${color}`}>
              <Icon className="w-8 h-8 shrink-0" />
              <div className="min-w-0">
                <p className="font-bold text-sm text-[#142619]">{label}</p>
                <p className="text-xs font-medium text-[#3a513f]">{count} {count === 1 ? 'User' : 'Users'}</p>
                <span className={`inline-flex mt-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${badge}`}>{access}</span>
              </div>
            </div>
          );
        })}
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        {/* System Users Table */}
        <div className="xl:col-span-2">
          <div className="card-surface overflow-hidden">
            <div className="card-header-forest px-5 py-3">
              <h3 className="text-[15px] font-semibold flex items-center gap-2">
                <Users className="w-4 h-4 text-[#bfe8c7]" /> SYSTEM USERS ({users.length})
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#e8efe6] bg-[#f8fbf7] text-xs font-semibold text-[#5a705e] uppercase">
                    <th className="py-3 px-5">Username</th>
                    <th className="py-3 px-4">Full Name</th>
                    <th className="py-3 px-4">Assigned Roles</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eef3ec] text-sm">
                  {users.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 px-5 text-center text-sm text-[#718274]">
                        No system users to display.
                      </td>
                    </tr>
                  ) : users.map((user) => (
                    <tr key={user.id} className="hover:bg-[#f6faf5] transition">
                      <td className="py-3 px-5 font-mono text-xs font-semibold text-[#2d5837]">
                        {user.username}
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-medium text-[#142619]">{user.fullName}</p>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex flex-wrap gap-1">
                          {user.assignedRoles.map((role) => (
                            <span
                              key={role}
                              className="inline-flex px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[#eef5ec] text-[#1c5e2b] border border-[#d4e6d0]"
                            >
                              {role}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            user.status === 'Active'
                              ? 'bg-[#d4f4dd] text-[#1c7c34]'
                              : 'bg-[#fef6e4] text-[#b77409]'
                          }`}
                        >
                          {user.status}
                        </span>
                      </td>
                      <td className="py-3 px-5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {canManageUsers && <button
                            onClick={() => openEditUser(user)}
                            className="px-2.5 py-1 text-xs font-medium text-[#1f8a3b] hover:bg-[#eaf3e8] rounded-md transition"
                          >Edit</button>}
                          {canManageUsers && <button
                            onClick={() => onResetPin(user)}
                            className="px-2.5 py-1 text-xs font-medium text-[#c77320] hover:bg-[#fef6e4] rounded-md transition"
                          >Reset PIN</button>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Create User Form */}
        {canCreateUsers && <div className="xl:col-span-1">
          <div className="card-surface overflow-hidden sticky top-5">
            <div className="card-header-forest px-5 py-3">
              <h3 className="text-[15px] font-semibold flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#bfe8c7]" /> CREATE USER
              </h3>
            </div>
            <form onSubmit={handleCreateUser} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#3a513f] mb-1 uppercase">
                  Username
                </label>
                <input
                  required
                  value={createForm.username}
                  onChange={(e) => setCreateForm({ ...createForm, username: e.target.value })}
                  placeholder="e.g., jdoe"
                  className="w-full px-3 py-2 text-sm border border-[#d5e0d2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1f8a3b]/30"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#3a513f] mb-1 uppercase">
                  Initial Password (Min 6 Chars)
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={createForm.password}
                  onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                  placeholder="••••••"
                  className="w-full px-3 py-2 text-sm border border-[#d5e0d2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1f8a3b]/30"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#3a513f] mb-1 uppercase">
                  Full Name
                </label>
                <select
                  required
                  value={createForm.fullName}
                  onChange={(e) => setCreateForm({ ...createForm, fullName: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#d5e0d2] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1f8a3b]/30"
                >
                  <option value="" disabled>Select an employee</option>
                  {employees.map((employee) => (
                    <option key={employee.id} value={employee.fullName}>{employee.fullName}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#3a513f] mb-2 uppercase">
                  Assigned Roles
                </label>
                <div className="space-y-2">
                  {availableRoles.map((role) => (
                    <label
                      key={role}
                      className="flex items-center gap-2 text-sm text-[#3a513f] cursor-pointer hover:bg-[#f6faf5] p-2 rounded-md transition"
                    >
                      <input
                        type="checkbox"
                        checked={createForm.assignedRoles.includes(role)}
                        onChange={() => toggleRole(role, true)}
                        className="w-4 h-4 accent-[#1f8a3b] rounded"
                      />
                      <span className="font-medium">{role}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm text-[#3a513f] cursor-pointer p-2 hover:bg-[#f6faf5] rounded-md transition">
                  <input
                    type="checkbox"
                    checked={createForm.accountActive}
                    onChange={(e) => setCreateForm({ ...createForm, accountActive: e.target.checked })}
                    className="w-4 h-4 accent-[#1f8a3b] rounded"
                  />
                  <span className="font-semibold">Account Active</span>
                </label>
              </div>

              <button
                type="submit"
                className="w-full px-4 py-2.5 text-sm font-bold text-white bg-[#114621] hover:bg-[#1f8a3b] rounded-lg shadow-sm transition uppercase"
              >
                Create User
              </button>
            </form>
          </div>
        </div>}
      </div>

      {/* Edit User Modal */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-[#dce6da]">
            <div className="card-header-forest px-5 py-3.5 flex items-center justify-between">
              <h3 className="font-semibold">Edit User</h3>
              <button onClick={() => setEditingUser(null)} className="text-white/80 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleEditUser} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#3a513f] mb-1 uppercase">
                  Username
                </label>
                <input
                  required
                  value={editForm.username}
                  onChange={(e) => setEditForm({ ...editForm, username: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#d5e0d2] rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#3a513f] mb-1 uppercase">
                  Full Name
                </label>
                <input
                  required
                  value={editForm.fullName}
                  onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#d5e0d2] rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#3a513f] mb-2 uppercase">
                  Assigned Roles
                </label>
                <div className="space-y-2">
                  {availableRoles.map((role) => (
                    <label
                      key={role}
                      className="flex items-center gap-2 text-sm text-[#3a513f] cursor-pointer hover:bg-[#f6faf5] p-2 rounded-md transition"
                    >
                      <input
                        type="checkbox"
                        checked={editForm.assignedRoles.includes(role)}
                        onChange={() => toggleRole(role, false)}
                        className="w-4 h-4 accent-[#1f8a3b] rounded"
                      />
                      <span className="font-medium">{role}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm text-[#3a513f] cursor-pointer p-2 hover:bg-[#f6faf5] rounded-md transition">
                  <input
                    type="checkbox"
                    checked={editForm.accountActive}
                    onChange={(e) => setEditForm({ ...editForm, accountActive: e.target.checked })}
                    className="w-4 h-4 accent-[#1f8a3b] rounded"
                  />
                  <span className="font-semibold">Account Active</span>
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="px-4 py-2 text-sm text-[#475f4c] hover:bg-[#f0f5ef] rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-semibold text-white bg-[#1f8a3b] hover:bg-[#197230] rounded-lg"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export const RolesPermissionsPage: React.FC = () => {
  const roleSummaries = [
    { id: 'Administrator', name: 'Super Admin', access: 'Full Access', icon: Crown, style: 'border-emerald-300 bg-emerald-50 text-emerald-700' },
    { id: 'HR', name: 'HR', access: 'Limited Access', icon: Users, style: 'border-blue-200 bg-blue-50 text-blue-700' },
    { id: 'DepartmentManager', name: 'Manager', access: 'Assigned Access', icon: UsersRound, style: 'border-violet-200 bg-violet-50 text-violet-700' },
    { id: 'DepartmentController', name: 'Department Controller', access: 'Custom Access', icon: Shield, style: 'border-orange-200 bg-orange-50 text-orange-700' },
    { id: 'Employee', name: 'Employee', access: 'Own Access', icon: UserRound, style: 'border-teal-200 bg-teal-50 text-teal-700' },
  ];
  const modules = [
    { key: 'dashboard', name: 'Dashboard', description: 'View dashboard and analytics.', icon: Home },
    { key: 'users', name: 'Users', description: 'Manage all users and roles.', icon: Users },
    { key: 'departments', name: 'Departments', description: 'Manage departments.', icon: Building2 },
    { key: 'employees', name: 'Employees', description: 'Manage employees.', icon: UsersRound },
    { key: 'criteria', name: 'Criteria', description: 'Manage performance criteria.', icon: ClipboardList },
    { key: 'evaluations', name: 'Evaluations', description: 'Conduct and review evaluations.', icon: ClipboardCheck },
    { key: 'approvals', name: 'Approvals', description: 'Check and approve evaluations.', icon: CheckCircle2 },
    { key: 'reports', name: 'Reports', description: 'View and generate reports.', icon: BarChart3 },
    { key: 'notifications', name: 'Notifications', description: 'View and manage notifications.', icon: Info },
    { key: 'settings', name: 'Settings', description: 'Configure system settings.', icon: Settings },
    { key: 'rolesPermissions', name: 'Roles & Permissions', description: 'Configure role access levels.', icon: Shield },
  ];
  const permissionLevels = ['Full', 'Manage', 'Create', 'Review', 'Approved', 'Monitor', 'Checked', 'View', 'Assigned', 'Own', 'No Access'];
  const defaults: Record<string, Record<string, string>> = {
    Administrator: Object.fromEntries(modules.map(({ key }) => [key, 'Full'])),
    HR: { dashboard: 'Full', users: 'No Access', departments: 'Manage', employees: 'Manage', criteria: 'View', evaluations: 'Review', approvals: 'Review', reports: 'Full', notifications: 'View', settings: 'No Access', rolesPermissions: 'No Access' },
    DepartmentManager: { dashboard: 'Assigned', users: 'No Access', departments: 'View', employees: 'View', criteria: 'Review', evaluations: 'Monitor', approvals: 'Monitor', reports: 'Assigned', notifications: 'View', settings: 'No Access', rolesPermissions: 'No Access' },
    DepartmentController: { dashboard: 'Assigned', users: 'No Access', departments: 'View', employees: 'View', criteria: 'Manage', evaluations: 'Create', approvals: 'No Access', reports: 'Assigned', notifications: 'View', settings: 'No Access', rolesPermissions: 'No Access' },
    Employee: { dashboard: 'Own', users: 'No Access', departments: 'No Access', employees: 'Own', criteria: 'No Access', evaluations: 'Own', approvals: 'No Access', reports: 'Own', notifications: 'Own', settings: 'No Access', rolesPermissions: 'No Access' },
  };
  const [users, setUsers] = useState<SystemUserDto[]>([]);
  const [selectedRole, setSelectedRole] = useState('Administrator');
  const [permissionsByRole, setPermissionsByRole] = useState<Record<string, Record<string, string>>>(defaults);
  const [savedMessage, setSavedMessage] = useState('');
  const [permissionError, setPermissionError] = useState<string | null>(null);

  useEffect(() => {
    void epmsApi.getSystemUsers().then(setUsers).catch(() => setUsers([]));
    void epmsApi.getRolePermissions().then((roles) => {
      setPermissionsByRole(Object.fromEntries(roles.map((role) => [
        role.roleName,
        Object.fromEntries(role.permissions.map((permission) => [permission.moduleKey, permission.accessLevel])),
      ])));
    }).catch((err: unknown) => setPermissionError(err instanceof Error ? err.message : 'Could not load role permissions.'));
  }, []);

  const selectedRoleInfo = roleSummaries.find((role) => role.id === selectedRole)!;
  const selectedPermissions = permissionsByRole[selectedRole] ?? defaults[selectedRole];
  const togglePermission = (moduleKey: string, permission: string) => {
    setPermissionsByRole((current) => ({
      ...current,
      [selectedRole]: { ...current[selectedRole], [moduleKey]: permission },
    }));
    setSavedMessage('');
    setPermissionError(null);
  };
  const resetPermissions = async () => {
    setPermissionError(null);
    setSavedMessage('');
    try {
      const reset = await epmsApi.saveRolePermissions(selectedRole, modules.map(({ key }) => ({ moduleKey: key, accessLevel: defaults[selectedRole][key] })));
      setPermissionsByRole((current) => ({
        ...current,
        [selectedRole]: Object.fromEntries(reset.permissions.map((permission) => [permission.moduleKey, permission.accessLevel])),
      }));
      setSavedMessage('Permissions reset to defaults.');
    } catch (err) {
      setPermissionError(err instanceof Error ? err.message : 'Failed to reset role permissions.');
    }
  };
  const savePermissions = async () => {
    setPermissionError(null);
    setSavedMessage('');
    try {
      const saved = await epmsApi.saveRolePermissions(selectedRole, modules.map(({ key }) => ({ moduleKey: key, accessLevel: selectedPermissions[key] ?? 'No Access' })));
      setPermissionsByRole((current) => ({
        ...current,
        [selectedRole]: Object.fromEntries(saved.permissions.map((permission) => [permission.moduleKey, permission.accessLevel])),
      }));
      setSavedMessage('Permissions saved to the database.');
    } catch (err) {
      setPermissionError(err instanceof Error ? err.message : 'Failed to save role permissions.');
    }
  };

  return (
    <div className="space-y-5 pb-8">
      <div>
        <h2 className="text-xl font-bold text-[#142619]">Roles &amp; Permissions</h2>
        <p className="text-sm text-[#576f5c]">Select a role to view and manage its module permissions.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-3">
        {roleSummaries.map(({ id, name, access, icon: Icon, style }) => {
          const count = users.filter((user) => user.roles.includes(id)).length;
          const isSelected = selectedRole === id;
          return (
            <button key={id} type="button" onClick={() => { setSelectedRole(id); setSavedMessage(''); }}
              aria-pressed={isSelected}
              className={`relative flex items-center gap-3 rounded-xl border p-3 text-left transition ${style} ${isSelected ? 'ring-2 ring-[#1f8a3b] ring-offset-1' : 'hover:shadow-sm'}`}>
              {isSelected && <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-[#168b52] text-white"><Check className="h-3.5 w-3.5" /></span>}
              <Icon className="h-8 w-8 shrink-0" />
              <span className="min-w-0">
                <span className="block truncate text-sm font-bold text-[#142619]">{name}</span>
                <span className="block text-xs font-medium text-[#3a513f]">{count} {count === 1 ? 'User' : 'Users'}</span>
                <span className="mt-1 inline-flex rounded-full bg-white/70 px-2 py-0.5 text-[10px] font-semibold">{access}</span>
              </span>
            </button>
          );
        })}
      </div>

      {permissionError && <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{permissionError}</div>}

      <section className="card-surface overflow-hidden">
        <div className="border-b border-[#e8efe6] px-5 py-4">
          <div className="flex items-center gap-3">
            <selectedRoleInfo.icon className="h-8 w-8 text-amber-500" />
            <div>
              <h3 className="font-bold text-[#142619]">{selectedRoleInfo.name} Permissions</h3>
              <p className="text-xs text-[#576f5c]">{selectedRoleInfo.name} permissions for the system modules.</p>
            </div>
          </div>
        </div>
        <div className="overflow-x-auto px-3 pt-3">
          <table className="w-full min-w-[620px] text-left border-collapse">
            <thead>
              <tr className="bg-[#f1f5fa] text-xs font-bold text-[#33415c]">
                <th className="rounded-l-lg px-4 py-3">Module</th>
                <th className="px-4 py-3">Description</th>
                <th className="rounded-r-lg px-4 py-3 text-center">All Permissions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e6ebf2] text-sm text-[#243b29]">
              {modules.map(({ key, name, description, icon: Icon }) => (
                <tr key={key} className="hover:bg-[#f8fbf7]">
                  <th scope="row" className="px-4 py-2.5 font-semibold"><span className="inline-flex items-center gap-3"><Icon className="h-4 w-4 text-[#285e9b]" />{name}</span></th>
                  <td className="px-4 py-2.5 text-[#475b70]">{description}</td>
                  <td className="px-4 py-2.5 text-center">
                    <select
                      aria-label={`${selectedRoleInfo.name}: ${name} permission`}
                      value={selectedPermissions[key] ?? 'No Access'}
                      disabled={selectedRole === 'Administrator'}
                      onChange={(event) => togglePermission(key, event.target.value)}
                      className="min-w-32 rounded-lg border border-[#d5e0d2] bg-white px-3 py-2 text-sm font-medium text-[#243b29] focus:outline-none focus:ring-2 focus:ring-[#168b52]/30 disabled:bg-[#f3f6f2] disabled:opacity-80"
                    >
                      {permissionLevels.map((level) => <option key={level} value={level}>{level}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mx-3 my-3 flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs text-emerald-800">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          {selectedRole === 'Administrator' ? 'Super Admin role includes all permissions.' : `${selectedRoleInfo.name} permissions can be adjusted and saved here.`}
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#eef3ec] px-4 py-3">
          {savedMessage && <span className="mr-auto text-xs font-medium text-emerald-700">{savedMessage}</span>}
          <button type="button" onClick={() => void resetPermissions()} disabled={selectedRole === 'Administrator'} className="inline-flex items-center gap-2 rounded-lg border border-[#cad6e2] px-3 py-2 text-sm font-semibold text-[#33415c] hover:bg-[#f5f8fb] disabled:cursor-not-allowed disabled:opacity-50"><RotateCcw className="h-4 w-4" />Reset</button>
          <button type="button" onClick={() => void savePermissions()} disabled={selectedRole === 'Administrator'} className="inline-flex items-center gap-2 rounded-lg bg-[#168b52] px-3 py-2 text-sm font-semibold text-white hover:bg-[#117343] disabled:cursor-not-allowed disabled:opacity-50"><Save className="h-4 w-4" />Save Permissions</button>
        </div>
      </section>
    </div>
  );
};

export const CriteriaPage: React.FC = () => {
  const { criteria, departments, addCriteria, updateCriteria } = useEpmsData();
  const { user } = useAuth();
  const criteriaAccess = user?.permissions?.criteria ?? 'No Access';
  const canCreateCriteria = ['Create', 'Manage', 'Full'].includes(criteriaAccess);
  const canManageCriteria = ['Manage', 'Full'].includes(criteriaAccess);
  const [showAddForm, setShowAddForm] = useState(false);
  const [deptFilter, setDeptFilter] = useState<string>('ALL');
  const [departmentId, setDepartmentId] = useState<string>('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [maxWeight, setMaxWeight] = useState(5);
  const [error, setError] = useState<string | null>(null);

  const [editing, setEditing] = useState<EvaluationCriteriaDto | null>(null);
  const [editForm, setEditForm] = useState({
    departmentId: '',
    name: '',
    description: '',
    defaultMaximumWeight: 5,
    isActive: true,
  });

  const filteredCriteria = useMemo(() => {
    if (deptFilter === 'ALL') return criteria;
    if (deptFilter === 'GLOBAL') return criteria.filter((c) => c.departmentId == null);
    const id = Number(deptFilter);
    return criteria.filter((c) => c.departmentId === id);
  }, [criteria, deptFilter]);

  const getCriteriaDepartmentName = (criterion: EvaluationCriteriaDto) => {
    if (criterion.departmentId == null) return 'Global';
    return criterion.departmentName
      || departments.find((department) => department.id === criterion.departmentId)?.name
      || `Department ${criterion.departmentId}`;
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setError(null);
    try {
      await addCriteria({
        departmentId: departmentId ? Number(departmentId) : null,
        name: name.trim(),
        description: description.trim() || undefined,
        defaultMaximumWeight: Number(maxWeight) || 5,
      });
      setName('');
      setDescription('');
      setMaxWeight(5);
      setShowAddForm(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create criterion.');
    }
  };

  const openEdit = (c: EvaluationCriteriaDto) => {
    setEditing(c);
    setEditForm({
      departmentId: c.departmentId ? String(c.departmentId) : '',
      name: c.name,
      description: c.description ?? '',
      defaultMaximumWeight: c.defaultMaximumWeight,
      isActive: c.isActive,
    });
    setError(null);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setError(null);
    try {
      await updateCriteria(editing.id, {
        departmentId: editForm.departmentId ? Number(editForm.departmentId) : null,
        name: editForm.name.trim(),
        description: editForm.description.trim() || undefined,
        defaultMaximumWeight: Number(editForm.defaultMaximumWeight) || 5,
        isActive: editForm.isActive,
      });
      setEditing(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update criterion.');
    }
  };

  return (
    <div className="space-y-5 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#142619]">Evaluation Criteria</h2>
          <p className="text-sm text-[#576f5c]">
            Department-specific weighted KPI criteria (0.01 – 5.0 scale).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
        {canCreateCriteria && <button type="button" onClick={() => { setError(null); setShowAddForm((visible) => !visible); }} className="inline-flex items-center gap-2 rounded-xl bg-[#1f8a3b] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#197230]">
          {showAddForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />} {showAddForm ? 'Close' : 'Add Criterion'}
        </button>}
        {/* Department Filter Dropdown */}
        <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-xl border border-[#dce6da] shadow-2xs">
          <Filter className="w-4 h-4 text-[#1f8a3b]" />
          <label className="text-xs font-semibold text-[#3a513f]">Department:</label>
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="text-sm font-medium text-[#142619] bg-transparent focus:outline-none"
          >
            <option value="ALL">All Departments</option>
            <option value="GLOBAL">Global (Shared)</option>
            {departments.map((d) => (
              <option key={d.id} value={String(d.id)}>
                {d.name}
              </option>
            ))}
          </select>
        </div>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
          {error}
        </div>
      )}

      {showAddForm && canCreateCriteria && <form onSubmit={handleAdd} className="card-surface p-5 space-y-3 max-w-3xl">
        <h3 className="text-sm font-bold text-[#142619] flex items-center gap-2">
          <Plus className="w-4 h-4 text-[#1f8a3b]" /> Add Evaluation Criterion
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <select
            value={departmentId}
            onChange={(e) => setDepartmentId(e.target.value)}
            className="px-3 py-2 text-sm border border-[#d5e0d2] rounded-lg"
          >
            <option value="">Global (All Departments)</option>
            {departments.map((d) => (
              <option key={d.id} value={String(d.id)}>
                {d.name}
              </option>
            ))}
          </select>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Criterion name"
            className="px-3 py-2 text-sm border border-[#d5e0d2] rounded-lg"
          />
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description"
            className="px-3 py-2 text-sm border border-[#d5e0d2] rounded-lg"
          />
          <input
            type="number"
            step="0.5"
            min="0.5"
            max="5"
            value={maxWeight}
            onChange={(e) => setMaxWeight(Number(e.target.value))}
            className="px-3 py-2 text-sm border border-[#d5e0d2] rounded-lg"
          />
        </div>
        <button
          type="submit"
          className="px-4 py-2 text-sm font-semibold text-white bg-[#1f8a3b] hover:bg-[#197230] rounded-lg"
        >
          Save Criterion
        </button>
      </form>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredCriteria.map((c) => (
          <div key={c.id} className="card-surface p-5 flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#e6f6ea] text-[#1f8a3b] flex items-center justify-center shrink-0">
                <Star className="w-5 h-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-bold text-sm text-[#142619]">{c.name}</h3>
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#eef5ec] text-[#1c5e2b] border border-[#d4e6d0]">
                    {getCriteriaDepartmentName(c)}
                  </span>
                </div>
                <p className="text-xs text-[#576f5c] mt-1">{c.description}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="px-2.5 py-1 rounded-lg bg-[#185128] text-white text-xs font-bold">
                Max {c.defaultMaximumWeight.toFixed(1)}
              </span>
              {canManageCriteria && <button
                onClick={() => openEdit(c)}
                className="p-1.5 rounded-lg text-[#285e35] hover:bg-[#eaf3e8] transition"
                title="Edit criterion"
              >
                <Pencil className="w-4 h-4" />
              </button>}
            </div>
          </div>
        ))}
        {filteredCriteria.length === 0 && (
          <div className="col-span-full card-surface p-8 text-center text-sm text-[#6b806f]">
            No criteria found for this department.
          </div>
        )}
      </div>

      {editing && canManageCriteria && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-[#dce6da]">
            <div className="card-header-forest px-5 py-3.5 flex items-center justify-between">
              <h3 className="font-semibold">Edit Evaluation Criterion</h3>
              <button onClick={() => setEditing(null)} className="text-white/80 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="p-5 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#3a513f] mb-1">
                  Department
                </label>
                <select
                  value={editForm.departmentId}
                  onChange={(e) => setEditForm({ ...editForm, departmentId: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#d5e0d2] rounded-lg"
                >
                  <option value="">Global (All Departments)</option>
                  {departments.map((d) => (
                    <option key={d.id} value={String(d.id)}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3a513f] mb-1">Name</label>
                <input
                  required
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#d5e0d2] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3a513f] mb-1">
                  Description
                </label>
                <input
                  value={editForm.description}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#d5e0d2] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3a513f] mb-1">
                  Default Maximum Weight (0.01 - 5.0)
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  max="5"
                  required
                  value={editForm.defaultMaximumWeight}
                  onChange={(e) =>
                    setEditForm({ ...editForm, defaultMaximumWeight: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 text-sm border border-[#d5e0d2] rounded-lg"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="px-4 py-2 text-sm text-[#475f4c] hover:bg-[#f0f5ef] rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-semibold text-white bg-[#1f8a3b] hover:bg-[#197230] rounded-lg"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
