import React, { useMemo, useState } from 'react';
import { Eye, Search } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { StatusBadge } from '@/components/common/Badge';
import { ConfirmModal } from '@/components/common/ConfirmModal';
import { DataTable, Column } from '@/components/common/DataTable';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { User, UserRole } from '@/types';
import { cn } from '@/utils/cn';

const PAGE_SIZE = 6;

export const AdminUsersPage: React.FC<{ defaultRole?: 'all' | UserRole; title?: string }> = ({
  defaultRole = 'all',
  title = 'User Management',
}) => {
  const { users, toggleUserStatus } = useApp();
  const { toast } = useToast();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>(defaultRole);
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [viewUser, setViewUser] = useState<User | null>(null);
  const [confirmUser, setConfirmUser] = useState<User | null>(null);

  const filtered = useMemo(() => {
    return users.filter((u) => {
      const matchesRole = roleFilter === 'all' || u.role === roleFilter;
      const matchesStatus = statusFilter === 'all' || u.status === statusFilter;
      const matchesSearch =
        u.name.toLowerCase().includes(search.toLowerCase()) ||
        u.email.toLowerCase().includes(search.toLowerCase()) ||
        (u.organisationName || '').toLowerCase().includes(search.toLowerCase());
      return matchesRole && matchesStatus && matchesSearch;
    });
  }, [users, search, roleFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const columns: Column<User>[] = [
    {
      key: 'name',
      header: 'User / Organisation',
      render: (u) => (
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#29505B] text-xs font-bold text-[#D8E1E3]">
            {u.name.charAt(0)}
          </div>
          <div>
            <p className="font-semibold text-foreground">{u.name}</p>
            <p className="text-xs text-muted-foreground">{u.organisationName || u.email}</p>
          </div>
        </div>
      ),
    },
    { key: 'email', header: 'Email', render: (u) => <span className="text-xs">{u.email}</span> },
    {
      key: 'role',
      header: 'Role',
      render: (u) => <span className="capitalize font-medium text-xs">{u.role}</span>,
    },
    { key: 'joined', header: 'Registered', render: (u) => <span className="text-xs">{u.joinedAt}</span> },
    {
      key: 'verification',
      header: 'Verification',
      render: (u) => <StatusBadge status={u.verificationStatus} />,
    },
    {
      key: 'status',
      header: 'Account',
      render: (u) => <StatusBadge status={u.status} />,
    },
    {
      key: 'action',
      header: 'Actions',
      render: (u) => (
        <div className="flex gap-1.5">
          <Button size="sm" variant="ghost" onClick={() => setViewUser(u)}>
            <Eye className="h-3.5 w-3.5" />
          </Button>
          {u.role !== 'admin' && (
            <Button
              size="sm"
              variant={u.status === 'active' ? 'outline' : 'emerald'}
              onClick={() => setConfirmUser(u)}
            >
              {u.status === 'active' ? 'Suspend' : 'Reactivate'}
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <PageTransition className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Inspect accounts, verification statuses, and simulate suspension controls.
        </p>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-1.5 rounded-2xl border border-border bg-card p-1.5 w-fit">
        {(
          [
            { v: 'all', l: 'All Users' },
            { v: 'provider', l: 'Providers' },
            { v: 'ngo', l: 'NGOs' },
            { v: 'volunteer', l: 'Volunteers' },
            { v: 'admin', l: 'Administrators' },
          ] as const
        ).map((t) => (
          <button
            key={t.v}
            type="button"
            onClick={() => {
              setRoleFilter(t.v);
              setPage(1);
            }}
            className={cn(
              'rounded-xl px-3 py-1.5 text-xs font-semibold transition',
              roleFilter === t.v ? 'bg-[#29505B] text-white' : 'text-muted-foreground'
            )}
          >
            {t.l}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-3 rounded-2xl border border-border bg-card p-4 shadow-subtle">
        <div className="relative min-w-[220px] flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by name, email, or organisation..."
            className="w-full rounded-lg border border-input bg-background py-2 pl-9 pr-3 text-sm"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-input bg-background px-3 py-2 text-sm"
        >
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Suspended / Inactive</option>
          <option value="pending">Pending</option>
        </select>
      </div>

      <DataTable data={paginated} columns={columns} keyExtractor={(u) => u.id} />

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>
            Page {page} of {totalPages}
          </span>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>
              Previous
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={page === totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {viewUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-elevated space-y-3">
            <h3 className="font-heading text-lg font-bold">{viewUser.name}</h3>
            <div className="space-y-1.5 text-xs text-muted-foreground">
              <p><strong className="text-foreground">Email:</strong> {viewUser.email}</p>
              <p><strong className="text-foreground">Phone:</strong> {viewUser.phone}</p>
              <p><strong className="text-foreground">Role:</strong> {viewUser.role}</p>
              <p><strong className="text-foreground">Location:</strong> {viewUser.location}</p>
              <p><strong className="text-foreground">Joined:</strong> {viewUser.joinedAt}</p>
            </div>
            <div className="flex justify-end pt-2">
              <Button size="sm" onClick={() => setViewUser(null)}>Close</Button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(confirmUser)}
        title={confirmUser?.status === 'active' ? 'Suspend User Account?' : 'Reactivate Account?'}
        description={`Confirm account status change for ${confirmUser?.name}.`}
        confirmLabel={confirmUser?.status === 'active' ? 'Suspend' : 'Reactivate'}
        onConfirm={() => {
          if (!confirmUser) return;
          toggleUserStatus(confirmUser.id);
          toast({ title: `${confirmUser.name} status updated`, type: 'info' });
          setConfirmUser(null);
        }}
        onCancel={() => setConfirmUser(null)}
      />
    </PageTransition>
  );
};
