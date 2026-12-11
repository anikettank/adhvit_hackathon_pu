import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { StatusBadge } from '@/components/common/Badge';
import { DataTable, Column } from '@/components/common/DataTable';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { User, UserRole } from '@/types';

export const AdminUsersPage: React.FC<{ defaultRole?: 'all' | UserRole; title?: string }> = ({
  defaultRole = 'all',
  title = 'User Management',
}) => {
  const { users, toggleUserStatus } = useApp();
  const { toast } = useToast();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>(defaultRole);

  const filtered = useMemo(() => {
    return users.filter((u) => {
      const matchesRole = roleFilter === 'all' || u.role === roleFilter;
      const matchesSearch =
        u.name.toLowerCase().includes(search.toLowerCase()) ||
        u.email.toLowerCase().includes(search.toLowerCase()) ||
        (u.organisationName || '').toLowerCase().includes(search.toLowerCase());
      return matchesRole && matchesSearch;
    });
  }, [users, search, roleFilter]);

  const columns: Column<User>[] = [
    {
      key: 'name',
      header: 'User / Organisation',
      render: (u) => (
        <div>
          <p className="font-semibold text-foreground">{u.name}</p>
          <p className="text-xs text-muted-foreground">
            {u.organisationName || u.email}
          </p>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      render: (u) => <span className="capitalize font-medium text-xs">{u.role}</span>,
    },
    {
      key: 'location',
      header: 'Location',
      render: (u) => <span className="text-xs text-muted-foreground">{u.location}</span>,
    },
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
      header: 'Action',
      render: (u) => (
        <Button
          size="sm"
          variant={u.status === 'active' ? 'outline' : 'emerald'}
          onClick={() => {
            toggleUserStatus(u.id);
            toast({
              title: `${u.name} ${u.status === 'active' ? 'deactivated' : 'activated'} (Demo)`,
              type: 'info',
            });
          }}
        >
          {u.status === 'active' ? 'Deactivate' : 'Activate'}
        </Button>
      ),
    },
  ];

  return (
    <PageTransition className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Inspect accounts, verification statuses, and simulate activation controls.
        </p>
      </div>

      <div className="flex flex-wrap gap-3 rounded-2xl border border-border bg-card p-4 shadow-subtle">
        <div className="relative min-w-[220px] flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or organisation..."
            className="w-full rounded-lg border border-input bg-background py-2 pl-9 pr-3 text-sm"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value as 'all' | UserRole)}
          className="rounded-lg border border-input bg-background px-3 py-2 text-sm"
        >
          <option value="all">All Roles</option>
          <option value="provider">Food Providers</option>
          <option value="ngo">NGOs</option>
          <option value="volunteer">Volunteers</option>
          <option value="admin">Admins</option>
        </select>
      </div>

      <DataTable data={filtered} columns={columns} keyExtractor={(u) => u.id} />
    </PageTransition>
  );
};
