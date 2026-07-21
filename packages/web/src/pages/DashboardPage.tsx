import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';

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

  return (
    <div style={{ padding: 24 }}>
      <h1>Dashboard</h1>
      <p>{data.contacts.length} contacts · {data.events.length} events</p>
    </div>
  );
}
