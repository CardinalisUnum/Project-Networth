import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';

const DesignEvents = (window as unknown as Record<string, unknown>)['WebEvents'] as
  | React.ComponentType<{ openPregame: (id: string) => void }>
  | undefined;

export function EventsPage() {
  const { isLoading, isError } = useQuery({
    queryKey: ['events'],
    queryFn: async () => {
      const { data } = await api.get('/events');
      return data as unknown[];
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

  if (!DesignEvents) {
    return (
      <div style={{ padding: 24 }}>
        <h1>Events</h1>
        <p>Design component not loaded. Ensure the design scripts are included.</p>
      </div>
    );
  }

  const noop = () => undefined;
  return <DesignEvents openPregame={noop} />;
}
