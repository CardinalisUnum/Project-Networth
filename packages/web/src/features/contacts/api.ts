import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../lib/api';

export interface ContactFilters {
  search?: string;
  priority?: string;
  field?: string;
}

export interface Contact {
  id: string;
  name: string;
  role?: string;
  company?: string;
  email?: string;
  phone?: string;
  priority?: string;
  warmth?: number;
  lastContact?: string;
  notes?: string;
}

export interface NewContact {
  name: string;
  role?: string;
  company?: string;
  email?: string;
  phone?: string;
  priority?: string;
  notes?: string;
}

export function useContacts(filters?: ContactFilters) {
  return useQuery({
    queryKey: ['contacts', filters],
    queryFn: async () => {
      const { data } = await api.get<Contact[]>('/contacts', { params: filters });
      return data;
    },
  });
}

export function useContact(id: string) {
  return useQuery({
    queryKey: ['contacts', id],
    queryFn: async () => {
      const { data } = await api.get<Contact>(`/contacts/${id}`);
      return data;
    },
    enabled: !!id,
  });
}

export function useCreateContact() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (contact: NewContact) => {
      const { data } = await api.post<Contact>('/contacts', contact);
      return data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['contacts'] });
    },
  });
}

export function useUpdateContact() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...contact }: Partial<Contact> & { id: string }) => {
      const { data } = await api.patch<Contact>(`/contacts/${id}`, contact);
      return data;
    },
    onSuccess: (_, { id }) => {
      void queryClient.invalidateQueries({ queryKey: ['contacts'] });
      void queryClient.invalidateQueries({ queryKey: ['contacts', id] });
    },
  });
}

export function useScanCard() {
  return useMutation({
    mutationFn: async (image: File) => {
      const formData = new FormData();
      formData.append('image', image);
      const { data } = await api.post<Partial<NewContact>>('/contacts/scan', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data;
    },
  });
}
