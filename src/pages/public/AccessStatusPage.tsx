import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Clock, Lock, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/common/Button';

interface AccessStatusPageProps {
  variant: 'unauthorized' | 'session-expired' | 'permission-denied';
}

const CONTENT = {
  unauthorized: {
    icon: Lock,
    code: '401 • Unauthorized',
    title: 'Sign in required to access this workspace.',
    desc: 'Please authenticate with an authorised FoodBridge account to continue.',
  },
  'session-expired': {
    icon: Clock,
    code: 'Session Expired',
    title: 'Your demo session has timed out.',
    desc: 'For security, inactive sessions expire automatically. Sign in again to resume.',
  },
  'permission-denied': {
    icon: ShieldAlert,
    code: '403 • Permission Denied',
    title: 'Administrative privileges required.',
    desc: 'Your current role does not have permission to view this control page. Server-side RLS enforces actual access.',
  },
};

export const AccessStatusPage: React.FC<AccessStatusPageProps> = ({ variant }) => {
  const info = CONTENT[variant];
  const Icon = info.icon;

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#BC6C29]/15 text-[#BC6C29]">
        <Icon className="h-7 w-7" />
      </div>
      <p className="mt-4 font-mono text-xs font-bold uppercase tracking-widest text-[#BC6C29]">
        {info.code}
      </p>
      <h1 className="mt-2 font-display text-3xl font-bold text-foreground">{info.title}</h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">{info.desc}</p>
      <div className="mt-6 flex gap-3">
        <Link to="/login">
          <Button>Go to Login</Button>
        </Link>
        <Link to="/">
          <Button variant="outline">
            <ArrowLeft className="h-4 w-4" /> Home
          </Button>
        </Link>
      </div>
    </div>
  );
};
