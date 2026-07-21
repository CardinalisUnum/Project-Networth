import { useContacts } from '../features/contacts/api';

export function NetworkPage() {
  const { data, isLoading, isError } = useContacts();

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

  return (
    <div style={{ padding: 24 }}>
      <h1>Network</h1>
      <p>{(data ?? []).length} contacts</p>
    </div>
  );
}
