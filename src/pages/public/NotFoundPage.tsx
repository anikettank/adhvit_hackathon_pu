import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { Button } from '@/components/common/Button';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="flex min-h-[75vh] flex-col items-center justify-center px-4 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald/30 bg-emerald/10 text-emerald">
        <Compass className="h-8 w-8" />
      </div>
      <p className="mt-6 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-amber">
        404 — Route Not Found
      </p>
      <h1 className="mt-2 font-display text-3xl font-bold text-foreground sm:text-5xl">
        This plate isn’t on the route.
      </h1>
      <p className="mt-3 max-w-md text-sm text-muted-foreground">
        The page you requested does not exist or has moved. Return to FoodBridge home or sign in to
        your role dashboard.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/">
          <Button>
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Button>
        </Link>
        <Link to="/login">
          <Button variant="outline">Open Demo Login</Button>
        </Link>
      </div>
    </div>
  );
};
