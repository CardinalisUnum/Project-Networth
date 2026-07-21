import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';

export function EventsPage() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['events'],
    queryFn: async () => {
      const { data } = await api.get<unknown[]>('/events');
      return data;
    },
  });

  if (isLoading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
        Loading events…
      </div>
    );
  }

  if (isError) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
        Failed to load events.
      </div>
    );
  }

  return (
    <div style={{ padding: 24 }}>
      <h1>Events</h1>
      <p>{(data ?? []).length} events</p>
    </div>
  );
}
