import React from 'react';
import { useContacts } from '../features/contacts/api';

const DesignNetwork = (window as unknown as Record<string, unknown>)['WebNetwork'] as
  | React.ComponentType<{
      go: (route: string) => void;
      openContact: (id: string) => void;
      initial: string | null;
      t: Record<string, unknown>;
    }>
  | undefined;

export function NetworkPage() {
  const { isLoading, isError } = useContacts();

  if (isLoading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
        Loading network…
      </div>
    );
  }

  if (isError) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
        Failed to load network.
      </div>
    );
  }

  if (!DesignNetwork) {
    return (
      <div style={{ padding: 24 }}>
        <h1>Network</h1>
        <p>Design component not loaded. Ensure the design scripts are included.</p>
      </div>
    );
  }

  const noop = () => undefined;
  return <DesignNetwork go={noop} openContact={noop} initial={null} t={{}} />;
}
