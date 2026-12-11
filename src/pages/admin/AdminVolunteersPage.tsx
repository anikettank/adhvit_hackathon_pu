import React, { useMemo, useState } from 'react';
import { Eye, Search, Truck } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { StatusBadge } from '@/components/common/Badge';
import { ConfirmModal } from '@/components/common/ConfirmModal';
import { DataTable, Column } from '@/components/common/DataTable';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { User } from '@/types';

export const AdminVolunteersPage: React.FC = () => {
  const { users, volunteerTasks, toggleUserStatus } = useApp();
  const { toast } = useToast();

  const [search, setSearch] = useState('');
  const [availabilityFilter, setAvailabilityFilter] = useState('all');
  const [verificationFilter, setVerificationFilter] = useState('all');
  const [selectedVol, setSelectedVol] = useState<User | null>(null);
  const [confirmSuspendUser, setConfirmSuspendUser] = useState<User | null>(null);

  const volunteers = useMemo(() => {
    return users.filter((u) => {
      if (u.role !== 'volunteer') return false;
      if (
        search &&
        !u.name.toLowerCase().includes(search.toLowerCase()) &&
        !u.location.toLowerCase().includes(search.toLowerCase())
      ) {
        return false;
      }
      if (availabilityFilter !== 'all' && u.availability !== availabilityFilter) return false;
      if (verificationFilter !== 'all' && u.verificationStatus !== verificationFilter) return false;
      return true;
    });
  }, [users, search, availabilityFilter, verificationFilter]);

  const columns: Column<User>[] = [
    {
      key: 'name',
      header: 'Volunteer',
      render: (u) => (
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#29505B] text-xs font-bold text-[#D8E1E3]">
            {u.name.charAt(0)}
          </div>
          <div>
            <p className="font-semibold text-foreground">{u.name}</p>
            <p className="text-xs text-muted-foreground">{u.phone}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'area',
      header: 'Service Area',
      render: (u) => (
        <span className="text-xs text-muted-foreground">
          {u.preferredAreas?.join(', ') || u.location}
        </span>
      ),
    },
    {
      key: 'availability',
      header: 'Availability',
      render: (u) => <StatusBadge status={u.availability || 'available'} />,
    },
    {
      key: 'verification',
      header: 'Verification',
      render: (u) => <StatusBadge status={u.verificationStatus} />,
    },
    {
      key: 'tasks',
      header: 'Completed',
      render: (u) => <span className="font-semibold">{u.completedTasks || 0}</span>,
    },
    {
      key: 'status',
      header: 'Account',
      render: (u) => <StatusBadge status={u.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (u) => (
        <div className="flex gap-1.5">
          <Button size="sm" variant="ghost" onClick={() => setSelectedVol(u)}>
            <Eye className="h-3.5 w-3.5" />
          </Button>
          <Button
            size="sm"
            variant={u.status === 'active' ? 'outline' : 'emerald'}
            onClick={() => setConfirmSuspendUser(u)}
          >
            {u.status === 'active' ? 'Suspend' : 'Reactivate'}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <PageTransition className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">Volunteer Management</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Monitor volunteer fleet availability, verification status, and assignment activity.
        </p>
      </div>

      <div className="flex flex-wrap gap-3 rounded-2xl border border-border bg-card p-4 shadow-subtle">
        <div className="relative min-w-[200px] flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search volunteer or area..."
            className="w-full rounded-lg border border-input bg-background py-2 pl-9 pr-3 text-sm"
          />
        </div>
        <select
          value={availabilityFilter}
          onChange={(e) => setAvailabilityFilter(e.target.value)}
          className="rounded-lg border border-input bg-background px-3 py-2 text-sm"
        >
          <option value="all">All Availability</option>
          <option value="available">Available</option>
          <option value="busy">Busy</option>
          <option value="offline">Offline</option>
        </select>
        <select
          value={verificationFilter}
          onChange={(e) => setVerificationFilter(e.target.value)}
          className="rounded-lg border border-input bg-background px-3 py-2 text-sm"
        >
          <option value="all">All Verification</option>
          <option value="verified">Verified</option>
          <option value="pending">Pending</option>
        </select>
      </div>

      <DataTable data={volunteers} columns={columns} keyExtractor={(u) => u.id} />

      {selectedVol && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-elevated space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#29505B] text-[#D8E1E3]">
                <Truck className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-heading text-lg font-bold">{selectedVol.name}</h3>
                <p className="text-xs text-muted-foreground">{selectedVol.email}</p>
              </div>
            </div>
            <div className="space-y-2 text-xs text-muted-foreground">
              <p>
                <strong className="text-foreground">Skills / Transport:</strong>{' '}
                {selectedVol.skills?.join(', ') || 'Standard delivery'}
              </p>
              <p>
                <strong className="text-foreground">Preferred Areas:</strong>{' '}
                {selectedVol.preferredAreas?.join(', ') || selectedVol.location}
              </p>
              <p>
                <strong className="text-foreground">Assigned Tasks in Demo:</strong>{' '}
                {volunteerTasks.filter((t) => t.volunteerId === selectedVol.id).length}
              </p>
            </div>
            <div className="flex justify-end">
              <Button size="sm" onClick={() => setSelectedVol(null)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(confirmSuspendUser)}
        title={
          confirmSuspendUser?.status === 'active'
            ? 'Suspend Volunteer Account?'
            : 'Reactivate Volunteer Account?'
        }
        description={`Confirm status change for ${confirmSuspendUser?.name}.`}
        confirmLabel={confirmSuspendUser?.status === 'active' ? 'Suspend' : 'Reactivate'}
        onConfirm={() => {
          if (!confirmSuspendUser) return;
          toggleUserStatus(confirmSuspendUser.id);
          toast({ title: `Updated status for ${confirmSuspendUser.name}`, type: 'info' });
          setConfirmSuspendUser(null);
        }}
        onCancel={() => setConfirmSuspendUser(null)}
      />
    </PageTransition>
  );
};
