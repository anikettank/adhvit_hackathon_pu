import React, { useMemo, useState } from 'react';
import { Download, Search } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { DataTable, Column } from '@/components/common/DataTable';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { AuditLog } from '@/types';
import { formatDateTime } from '@/utils/formatters';

const PAGE_SIZE = 8;

export const AdminAuditLogsPage: React.FC = () => {
  const { auditLogs } = useApp();
  const { toast } = useToast();

  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('all');
  const [entityFilter, setEntityFilter] = useState('all');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    return auditLogs.filter((l) => {
      if (actionFilter !== 'all' && l.action !== actionFilter) return false;
      if (entityFilter !== 'all' && l.entityType !== entityFilter) return false;
      if (
        search &&
        !l.actorName.toLowerCase().includes(search.toLowerCase()) &&
        !l.description.toLowerCase().includes(search.toLowerCase()) &&
        !l.entityId.toLowerCase().includes(search.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [auditLogs, search, actionFilter, entityFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const exportCsv = () => {
    const csv = [
      ['Timestamp', 'Actor', 'Role', 'Action', 'Entity Type', 'Entity ID', 'Description'],
      ...filtered.map((l) => [
        l.timestamp,
        l.actorName,
        l.actorRole,
        l.action,
        l.entityType,
        l.entityId,
        l.description,
      ]),
    ]
      .map((r) => r.map((c) => `"${c}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'foodbridge-audit-logs-demo.csv';
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: 'Audit logs exported (CSV)', type: 'success' });
  };

  const columns: Column<AuditLog>[] = [
    { key: 'time', header: 'Timestamp', render: (l) => <span className="text-xs">{formatDateTime(l.timestamp)}</span> },
    {
      key: 'actor',
      header: 'Admin / User',
      render: (l) => (
        <div>
          <p className="text-xs font-semibold text-foreground">{l.actorName}</p>
          <p className="text-[11px] capitalize text-muted-foreground">{l.actorRole}</p>
        </div>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      render: (l) => (
        <span className="rounded-md bg-[#29505B]/15 px-2 py-0.5 font-mono text-[11px] font-bold text-[#29505B] dark:text-[#D8E1E3]">
          {l.action}
        </span>
      ),
    },
    {
      key: 'entity',
      header: 'Entity',
      render: (l) => (
        <span className="text-xs">
          {l.entityType} (<code className="font-mono">{l.entityId}</code>)
        </span>
      ),
    },
    { key: 'desc', header: 'Description', render: (l) => <span className="text-xs text-muted-foreground">{l.description}</span> },
  ];

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">
            Admin Activity &amp; Audit Logs
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Read-only demo audit trail of administrative and operational events.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={exportCsv}>
          <Download className="h-4 w-4" /> Export CSV
        </Button>
      </div>

      <div className="flex flex-wrap gap-3 rounded-2xl border border-border bg-card p-4 shadow-subtle">
        <div className="relative min-w-[200px] flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search actor, entity ID, or description..."
            className="w-full rounded-lg border border-input bg-background py-2 pl-9 pr-3 text-sm"
          />
        </div>
        <select
          value={actionFilter}
          onChange={(e) => {
            setActionFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-input bg-background px-3 py-2 text-sm"
        >
          <option value="all">All Actions</option>
          <option value="APPROVE">APPROVE</option>
          <option value="REJECT">REJECT</option>
          <option value="SUSPEND">SUSPEND</option>
          <option value="FLAG">FLAG</option>
          <option value="RESOLVE">RESOLVE</option>
          <option value="CREATE">CREATE</option>
          <option value="UPDATE">UPDATE</option>
        </select>
        <select
          value={entityFilter}
          onChange={(e) => {
            setEntityFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-input bg-background px-3 py-2 text-sm"
        >
          <option value="all">All Entities</option>
          <option value="Organisation">Organisation</option>
          <option value="User">User</option>
          <option value="FoodListing">FoodListing</option>
          <option value="Complaint">Complaint</option>
        </select>
      </div>

      <DataTable data={paginated} columns={columns} keyExtractor={(l) => l.id} />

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
    </PageTransition>
  );
};
