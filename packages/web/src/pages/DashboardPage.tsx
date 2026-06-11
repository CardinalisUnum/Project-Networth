import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';

// The design component (WebDashboard / Home) lives in the design prototype files
// which register themselves on window.*. We bridge to them here without modifying
// those files. Once the backend is live, replace the queryFn with real endpoints.
const DesignDashboard = (window as unknown as Record<string, unknown>)['WebDashboard'] as
  | React.ComponentType<{ go: (route: string) => void; openContact: (id: string) => void; openScan: () => void }>
  | undefined;

interface DashboardData {
  contacts: unknown[];
  events: unknown[];
}

export function DashboardPage() {
  const { data, isLoading, isError } = useQuery<DashboardData>({
    queryKey: ['dashboard'],
    queryFn: async () => {
      const [contacts, events] = await Promise.all([
        api.get('/contacts').then((r) => r.data as unknown[]),
        api.get('/events').then((r) => r.data as unknown[]),
      ]);
      return { contacts, events };
    },
  });

  if (isLoading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
        Loading…
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
        Failed to load dashboard.
      </div>
    );
  }

  if (!DesignDashboard) {
    // Design scripts not yet loaded globally — show placeholder
    return (
      <div style={{ padding: 24 }}>
        <h1>Dashboard</h1>
        <p>Design component not loaded. Ensure the design scripts are included.</p>
        <pre>{JSON.stringify(data, null, 2)}</pre>
      </div>
    );
  }

  const noop = () => undefined;
  return <DesignDashboard go={noop} openContact={noop} openScan={noop} />;
}
