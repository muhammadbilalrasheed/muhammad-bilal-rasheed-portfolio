import React, { useEffect, useState } from 'react';
import {
  Users,
  Search,
  ExternalLink,
  ShieldCheck,
  ShieldAlert,
  Ban,
  CheckCircle2,
  Lock,
  X,
  UserCheck,
} from 'lucide-react';
import { AppUser, UserRole } from '../types';
import { getUsers, updateUserRole, setUserBlocked } from '../lib/firestore';
import { useAdminAuth } from '../context/AdminAuthContext';
import Toast, { ToastMessage } from '../components/admin/Toast';

interface AdminUsersProps {
  onViewLiveSite: () => void;
  onUnauthorizedRedirect?: (message: string) => void;
}

const PROTECTED_MAIN_ADMIN_EMAIL = 'micleofficials@gmail.com';

function isProtectedMainAdmin(target: Partial<AppUser>): boolean {
  return (target.email || '').trim().toLowerCase() === PROTECTED_MAIN_ADMIN_EMAIL;
}

function formatCreatedDate(value?: string | number | Date): string {
  if (!value) return '—';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return '—';
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function getInitials(name?: string, email?: string): string {
  const source = (name || email || 'U').trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.substring(0, 2).toUpperCase();
}

interface PendingAction {
  type: 'role' | 'block';
  user: AppUser;
  nextRole?: UserRole;
  nextBlocked?: boolean;
}

export default function AdminUsers({
  onViewLiveSite,
  onUnauthorizedRedirect,
}: AdminUsersProps) {
  const { user: authUser, appUser, isAdmin, loading: authLoading } = useAdminAuth();

  const [users, setUsers] = useState<AppUser[]>([]);
  const [firestoreDocCount, setFirestoreDocCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRole, setSelectedRole] = useState<'all' | UserRole>('all');
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
  const [isUpdating, setIsUpdating] = useState<boolean>(false);

  const isAuthorizedAdmin = Boolean(
    authUser &&
      isAdmin &&
      (appUser?.role === 'admin' ||
        (authUser.email || '').toLowerCase().trim() === PROTECTED_MAIN_ADMIN_EMAIL)
  );

  // Admin-only guard: non-admin signed-in users are redirected back to dashboard with toast
  useEffect(() => {
    if (!authLoading && !isAuthorizedAdmin) {
      onUnauthorizedRedirect?.(
        'Admin-only access: only administrators can access User Management.'
      );
    }
  }, [authLoading, isAuthorizedAdmin, onUnauthorizedRedirect]);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const fetched = await getUsers();
      setFirestoreDocCount(fetched.length);

      // Ensure protected main admin doc is visible even if the Firestore users collection has no doc yet
      const hasMainAdmin = fetched.some((u) => isProtectedMainAdmin(u));
      if (!hasMainAdmin && authUser && isProtectedMainAdmin({ email: authUser.email || '' })) {
        const fallbackAdmin: AppUser = {
          id: authUser.uid,
          uid: authUser.uid,
          name: appUser?.name || authUser.displayName || 'Micke',
          email: authUser.email || 'Micleofficials@gmail.com',
          role: 'admin',
          blocked: false,
          status: 'active',
          photoURL: appUser?.photoURL || authUser.photoURL || undefined,
          createdAt: authUser.metadata?.creationTime || undefined,
        };
        setUsers([fallbackAdmin, ...fetched]);
      } else {
        setUsers(fetched);
      }
    } catch (err) {
      console.error('Failed to load Firestore users:', err);
      setToast({
        type: 'error',
        message: 'Failed to load users from Firestore. Please check permissions.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthorizedAdmin) {
      loadUsers();
    }
  }, [isAuthorizedAdmin]);

  // Escape closes confirm modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && pendingAction && !isUpdating) {
        setPendingAction(null);
      }
    };
    if (pendingAction) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [pendingAction, isUpdating]);

  if (!authLoading && !isAuthorizedAdmin) {
    return (
      <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200 shadow-xs text-center max-w-xl mx-auto my-8">
        <div className="w-14 h-14 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-4">
          <ShieldAlert className="w-7 h-7" />
        </div>
        <h3 className="text-xl font-black text-slate-950">Admin-Only Access</h3>
        <p className="text-xs sm:text-sm text-slate-600 mt-2">
          Redirecting you back to the dashboard overview...
        </p>
      </div>
    );
  }

  const filteredUsers = users.filter((u) => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const matchName = (u.name || '').toLowerCase().includes(q);
      const matchEmail = (u.email || '').toLowerCase().includes(q);
      if (!matchName && !matchEmail) {
        return false;
      }
    }
    if (selectedRole !== 'all' && u.role !== selectedRole) {
      return false;
    }
    return true;
  });

  const handleRequestRoleChange = (targetUser: AppUser, nextRole: UserRole) => {
    if (isProtectedMainAdmin(targetUser)) {
      setToast({
        type: 'error',
        message: 'Main admin Micleofficials@gmail.com is protected and cannot be demoted.',
      });
      return;
    }
    if (targetUser.role === nextRole) return;
    setPendingAction({
      type: 'role',
      user: targetUser,
      nextRole,
    });
  };

  const handleRequestBlockToggle = (targetUser: AppUser) => {
    if (isProtectedMainAdmin(targetUser)) {
      setToast({
        type: 'error',
        message: 'Main admin Micleofficials@gmail.com is protected and cannot be blocked.',
      });
      return;
    }
    const currentlyBlocked = Boolean(targetUser.blocked || targetUser.status === 'blocked');
    setPendingAction({
      type: 'block',
      user: targetUser,
      nextBlocked: !currentlyBlocked,
    });
  };

  const handleConfirmAction = async () => {
    if (!pendingAction) return;
    const { type, user: target, nextRole, nextBlocked } = pendingAction;

    if (isProtectedMainAdmin(target)) {
      setPendingAction(null);
      setToast({
        type: 'error',
        message: 'Main admin Micleofficials@gmail.com is protected.',
      });
      return;
    }

    const docId = target.id || target.uid;
    if (!docId) return;

    setIsUpdating(true);
    try {
      if (type === 'role' && nextRole) {
        await updateUserRole(docId, nextRole, target.email);
        setToast({
          type: 'success',
          message: `Updated ${target.name || target.email}'s role to ${nextRole}.`,
        });
      } else if (type === 'block' && typeof nextBlocked === 'boolean') {
        await setUserBlocked(docId, nextBlocked, target.email);
        setToast({
          type: 'success',
          message: nextBlocked
            ? `Blocked access for ${target.name || target.email}.`
            : `Restored access for ${target.name || target.email}.`,
        });
      }
      setPendingAction(null);
      await loadUsers();
    } catch (err: unknown) {
      console.error('Error updating user:', err);
      const errMsg =
        (err as { message?: string })?.message ||
        'Failed to update user in Firestore. Please check admin permissions.';
      setToast({
        type: 'error',
        message: errMsg,
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const renderRoleBadge = (role: UserRole) => {
    if (role === 'admin') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#C8F542] text-black">
          <ShieldCheck className="w-3 h-3" />
          Admin
        </span>
      );
    }
    if (role === 'editor') {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-black text-white">
          Editor
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700">
        Viewer
      </span>
    );
  };

  const renderStatusBadge = (u: AppUser) => {
    const isBlocked = Boolean(u.blocked || u.status === 'blocked');
    if (isBlocked) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-red-50 text-red-700">
          <Ban className="w-3 h-3" />
          Blocked
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-800">
        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
        Active
      </span>
    );
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <Toast toast={toast} onClose={() => setToast(null)} />

      {/* Page Title & CTA Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight">
              Team &amp;{' '}
              <span className="font-italic-serif font-normal text-black text-3xl sm:text-4xl">
                Users
              </span>
            </h2>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#C8F542] text-black shadow-2xs">
              {users.length} {users.length === 1 ? 'Account' : 'Accounts'}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 font-medium">
            Manage Firestore user roles and access permissions synced to collection{' '}
            <code className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-[11px] font-mono text-slate-800">
              users
            </code>
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onViewLiveSite}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white border border-slate-200 text-xs font-bold text-slate-800 hover:bg-slate-100 transition-colors shadow-2xs min-h-[44px]"
          >
            <span>View Live Site</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search users by name or email..."
              className="w-full pl-10 pr-9 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-black focus:ring-2 focus:ring-[#C8F542] transition-all min-h-[44px]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-black min-h-[44px]"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Role Segmented Control */}
          <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-2xl shrink-0 overflow-x-auto">
            {(['all', 'admin', 'editor', 'viewer'] as const).map((roleOpt) => (
              <button
                key={roleOpt}
                type="button"
                onClick={() => setSelectedRole(roleOpt)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold capitalize transition-all min-h-[36px] ${
                  selectedRole === roleOpt
                    ? 'bg-white text-black shadow-xs font-black'
                    : 'text-slate-600 hover:text-black'
                }`}
              >
                {roleOpt}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Users Table / Mobile Cards */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-[#FAFAFA] text-[11px] font-black uppercase tracking-wider text-slate-500">
                <th className="py-4 px-6">User</th>
                <th className="py-4 px-4">Email</th>
                <th className="py-4 px-4">Role</th>
                <th className="py-4 px-4">Status</th>
                <th className="py-4 px-4">Created</th>
                <th className="py-4 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                [1, 2, 3].map((i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-slate-200" />
                        <div className="h-4 w-32 bg-slate-200 rounded" />
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="h-4 w-44 bg-slate-200 rounded" />
                    </td>
                    <td className="py-4 px-4">
                      <div className="h-6 w-20 bg-slate-200 rounded-full" />
                    </td>
                    <td className="py-4 px-4">
                      <div className="h-6 w-16 bg-slate-200 rounded-full" />
                    </td>
                    <td className="py-4 px-4">
                      <div className="h-4 w-24 bg-slate-200 rounded" />
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="h-9 w-36 bg-slate-200 rounded-xl ml-auto" />
                    </td>
                  </tr>
                ))
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center text-slate-500">
                    <Users className="w-12 h-12 mx-auto text-slate-300 mb-3" />
                    <p className="text-base font-bold text-slate-800">
                      {searchQuery || selectedRole !== 'all'
                        ? 'No users match your filter criteria'
                        : 'No user records in Firestore yet'}
                    </p>
                    <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                      {searchQuery || selectedRole !== 'all'
                        ? 'Try clearing your search or role filter above.'
                        : 'Users appear here automatically when they sign in or are granted access in Firestore.'}
                    </p>
                    {(searchQuery || selectedRole !== 'all') && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          setSelectedRole('all');
                        }}
                        className="mt-4 px-5 py-2 rounded-full bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-800 transition-colors min-h-[44px]"
                      >
                        Reset Filters
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                filteredUsers.map((item, idx) => {
                  const protectedAdmin = isProtectedMainAdmin(item);
                  const isBlocked = Boolean(item.blocked || item.status === 'blocked');

                  return (
                    <tr
                      key={item.id || item.uid || idx}
                      className="group hover:bg-[#FAFAFA] transition-colors"
                    >
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3 min-w-0">
                          {item.photoURL ? (
                            <img
                              src={item.photoURL}
                              alt={item.name}
                              className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-black text-[#C8F542] flex items-center justify-center font-black text-xs border border-slate-200 shrink-0">
                              {getInitials(item.name, item.email)}
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-bold text-sm text-slate-950 truncate">
                                {item.name || 'Unnamed User'}
                              </span>
                              {protectedAdmin && (
                                <span
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F4F4EE] border border-slate-200 text-slate-700"
                                  title="Protected main administrator account"
                                >
                                  <Lock className="w-2.5 h-2.5" />
                                  Protected
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-4">
                        <span className="text-xs font-medium text-slate-700">
                          {item.email || '—'}
                        </span>
                      </td>

                      <td className="py-4 px-4">{renderRoleBadge(item.role)}</td>

                      <td className="py-4 px-4">{renderStatusBadge(item)}</td>

                      <td className="py-4 px-4">
                        <span className="text-xs font-medium text-slate-500">
                          {formatCreatedDate(item.createdAt)}
                        </span>
                      </td>

                      <td className="py-4 px-6 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          <select
                            aria-label={`Role for ${item.email}`}
                            value={item.role}
                            disabled={protectedAdmin || isUpdating}
                            title={
                              protectedAdmin
                                ? 'Protected main admin account — role cannot be changed'
                                : 'Change user role'
                            }
                            onChange={(e) =>
                              handleRequestRoleChange(item, e.target.value as UserRole)
                            }
                            className={`px-3 py-2 rounded-xl border text-xs font-bold min-h-[44px] transition-all focus:outline-none focus:ring-2 focus:ring-[#C8F542] ${
                              protectedAdmin
                                ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                                : 'bg-white border-slate-200 text-slate-900 hover:border-black cursor-pointer'
                            }`}
                          >
                            <option value="admin">Admin</option>
                            <option value="editor">Editor</option>
                            <option value="viewer">Viewer</option>
                          </select>

                          <button
                            type="button"
                            disabled={protectedAdmin || isUpdating}
                            title={
                              protectedAdmin
                                ? 'Protected main admin account — cannot be blocked or deleted'
                                : isBlocked
                                ? 'Unblock user access'
                                : 'Block user access'
                            }
                            onClick={() => handleRequestBlockToggle(item)}
                            className={`px-3.5 py-2 rounded-xl text-xs font-bold min-h-[44px] inline-flex items-center gap-1.5 transition-all ${
                              protectedAdmin
                                ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                                : isBlocked
                                ? 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200'
                                : 'bg-red-50 text-red-700 hover:bg-red-100 border border-red-200'
                            }`}
                          >
                            {protectedAdmin ? (
                              <>
                                <Lock className="w-3.5 h-3.5" />
                                <span>Protected</span>
                              </>
                            ) : isBlocked ? (
                              <>
                                <UserCheck className="w-3.5 h-3.5" />
                                <span>Unblock</span>
                              </>
                            ) : (
                              <>
                                <Ban className="w-3.5 h-3.5" />
                                <span>Block</span>
                              </>
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Card View (< md) */}
        <div className="md:hidden divide-y divide-slate-100">
          {loading ? (
            [1, 2].map((i) => (
              <div key={i} className="p-4 space-y-3 animate-pulse">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-200" />
                  <div className="space-y-1.5">
                    <div className="h-4 w-32 bg-slate-200 rounded" />
                    <div className="h-3 w-44 bg-slate-200 rounded" />
                  </div>
                </div>
              </div>
            ))
          ) : filteredUsers.length === 0 ? (
            <div className="p-8 text-center text-slate-500 space-y-3">
              <Users className="w-10 h-10 mx-auto text-slate-300" />
              <p className="text-sm font-bold text-slate-800">
                {searchQuery || selectedRole !== 'all'
                  ? 'No users match your filter criteria'
                  : 'No user records found'}
              </p>
              {(searchQuery || selectedRole !== 'all') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedRole('all');
                  }}
                  className="px-4 py-2 rounded-full bg-slate-100 text-xs font-bold text-slate-800 min-h-[44px]"
                >
                  Reset Filters
                </button>
              )}
            </div>
          ) : (
            filteredUsers.map((item, idx) => {
              const protectedAdmin = isProtectedMainAdmin(item);
              const isBlocked = Boolean(item.blocked || item.status === 'blocked');

              return (
                <div key={item.id || item.uid || idx} className="p-4 space-y-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {item.photoURL ? (
                      <img
                        src={item.photoURL}
                        alt={item.name}
                        className="w-11 h-11 rounded-full object-cover border border-slate-200 shrink-0"
                      />
                    ) : (
                      <div className="w-11 h-11 rounded-full bg-black text-[#C8F542] flex items-center justify-center font-black text-xs shrink-0">
                        {getInitials(item.name, item.email)}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-bold text-sm text-slate-950 truncate">
                          {item.name || 'Unnamed User'}
                        </h4>
                        {protectedAdmin && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F4F4EE] border border-slate-200 text-slate-700">
                            <Lock className="w-2.5 h-2.5" />
                            Protected
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 truncate">{item.email}</p>
                    </div>
                  </div>

                  <div className="flex items-center flex-wrap gap-2">
                    {renderRoleBadge(item.role)}
                    {renderStatusBadge(item)}
                    <span className="text-[11px] text-slate-400 font-medium">
                      Created: {formatCreatedDate(item.createdAt)}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
                    <select
                      aria-label={`Role for ${item.email}`}
                      value={item.role}
                      disabled={protectedAdmin || isUpdating}
                      onChange={(e) =>
                        handleRequestRoleChange(item, e.target.value as UserRole)
                      }
                      className={`px-3 py-2 rounded-xl border text-xs font-bold min-h-[44px] w-full ${
                        protectedAdmin
                          ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                          : 'bg-white border-slate-200 text-slate-900'
                      }`}
                    >
                      <option value="admin">Admin</option>
                      <option value="editor">Editor</option>
                      <option value="viewer">Viewer</option>
                    </select>

                    <button
                      type="button"
                      disabled={protectedAdmin || isUpdating}
                      onClick={() => handleRequestBlockToggle(item)}
                      className={`px-3 py-2 rounded-xl text-xs font-bold min-h-[44px] flex items-center justify-center gap-1.5 ${
                        protectedAdmin
                          ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                          : isBlocked
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : 'bg-red-50 text-red-700 border border-red-200'
                      }`}
                    >
                      {protectedAdmin ? (
                        <>
                          <Lock className="w-3.5 h-3.5" />
                          <span>Protected</span>
                        </>
                      ) : isBlocked ? (
                        <>
                          <UserCheck className="w-3.5 h-3.5" />
                          <span>Unblock</span>
                        </>
                      ) : (
                        <>
                          <Ban className="w-3.5 h-3.5" />
                          <span>Block</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Team Empty-State Guidance Note when Firestore users collection only has 0 or 1 user */}
        {!loading && firestoreDocCount <= 1 && !searchQuery && selectedRole === 'all' && (
          <div className="p-5 sm:p-6 bg-[#F9F9F5] border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-2xl bg-[#C8F542] text-black flex items-center justify-center shrink-0">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs sm:text-sm font-bold text-slate-900">
                  {firestoreDocCount === 0
                    ? 'Showing signed-in primary admin session (0 Firestore user documents yet)'
                    : 'Only the primary administrator exists in Firestore right now'}
                </p>
                <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                  Additional users appear here automatically when they sign in or are granted access in the Firestore{' '}
                  <code className="px-1 py-0.5 bg-white border border-slate-200 rounded font-mono text-[11px]">
                    users
                  </code>{' '}
                  collection. The main admin (<span className="font-semibold">Micleofficials@gmail.com</span>) is permanently protected from deletion, demotion, or blocking.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Footer Count Summary */}
        <div className="p-4 sm:p-5 bg-[#FAFAFA] border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
          <span className="font-medium">
            Showing <strong className="text-black">{filteredUsers.length}</strong> of{' '}
            <strong className="text-black">{users.length}</strong>{' '}
            {users.length === 1 ? 'account' : 'accounts'} in Firestore database{' '}
            <code className="text-slate-700 font-mono">default</code>
          </span>

          <span className="text-[11px] text-slate-400">
            Protected main admin: Micleofficials@gmail.com
          </span>
        </div>
      </div>

      {/* Confirmation Modal for Role Change / Block Toggle */}
      {pendingAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
            onClick={!isUpdating ? () => setPendingAction(null) : undefined}
          />

          <div className="relative w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-2xl z-10 animate-fade-in">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold ${
                    pendingAction.type === 'block' && pendingAction.nextBlocked
                      ? 'bg-red-50 text-red-600'
                      : 'bg-[#F4F4EE] text-black'
                  }`}
                >
                  {pendingAction.type === 'role' ? (
                    <ShieldCheck className="w-5 h-5" />
                  ) : (
                    <Ban className="w-5 h-5" />
                  )}
                </div>
                <h3 className="text-xl font-black text-slate-950 tracking-tight">
                  {pendingAction.type === 'role'
                    ? 'Confirm Role Change'
                    : pendingAction.nextBlocked
                    ? 'Block User Access'
                    : 'Unblock User Access'}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setPendingAction(null)}
                disabled={isUpdating}
                className="p-2 rounded-xl text-slate-400 hover:text-black hover:bg-slate-100 transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-5 space-y-3">
              <p className="text-sm text-slate-600 leading-relaxed">
                {pendingAction.type === 'role' ? (
                  <>
                    Are you sure you want to change the role for{' '}
                    <strong className="text-slate-950">
                      {pendingAction.user.name || pendingAction.user.email}
                    </strong>{' '}
                    from <strong className="uppercase">{pendingAction.user.role}</strong> to{' '}
                    <strong className="uppercase">{pendingAction.nextRole}</strong>?
                  </>
                ) : pendingAction.nextBlocked ? (
                  <>
                    Are you sure you want to block{' '}
                    <strong className="text-slate-950">
                      {pendingAction.user.name || pendingAction.user.email}
                    </strong>
                    ? They will lose access to protected workflows until unblocked.
                  </>
                ) : (
                  <>
                    Restore active access for{' '}
                    <strong className="text-slate-950">
                      {pendingAction.user.name || pendingAction.user.email}
                    </strong>
                    ?
                  </>
                )}
              </p>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-900 break-words">
                Account: <span className="text-black">{pendingAction.user.email}</span>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setPendingAction(null)}
                disabled={isUpdating}
                className="px-5 py-2.5 rounded-full bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors min-h-[44px] shadow-2xs"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleConfirmAction}
                disabled={isUpdating}
                className={`px-6 py-2.5 rounded-full text-xs font-bold transition-all shadow-md min-h-[44px] flex items-center gap-2 disabled:opacity-60 ${
                  pendingAction.type === 'block' && pendingAction.nextBlocked
                    ? 'bg-red-600 hover:bg-red-700 text-white'
                    : 'bg-black hover:bg-slate-900 text-white'
                }`}
              >
                {isUpdating ? (
                  <>
                    <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : pendingAction.type === 'role' ? (
                  <span>Confirm Role</span>
                ) : pendingAction.nextBlocked ? (
                  <span>Block User</span>
                ) : (
                  <span>Unblock User</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
