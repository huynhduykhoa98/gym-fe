import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';

const KEY = 'schedules';

export function useSchedules(params) {
  return useQuery({
    queryKey: [KEY, params],
    queryFn: async () => {
      const { data } = await api.get('/schedules', { params });
      return data; // { data: [...], pagination: {...} }
    },
    keepPreviousData: true,
  });
}

export function useSchedule(id) {
  return useQuery({
    queryKey: [KEY, 'detail', id],
    queryFn: async () => {
      const { data } = await api.get(`/schedules/${id}`);
      return data.data;
    },
    enabled: !!id,
  });
}

export function useCreateSchedule() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload) => (await api.post('/schedules', payload)).data.data,
    onSuccess: () => qc.invalidateQueries({ queryKey: [KEY] }),
  });
}

export function useUpdateSchedule() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...payload }) =>
      (await api.put(`/schedules/${id}`, payload)).data.data,
    onSuccess: () => qc.invalidateQueries({ queryKey: [KEY] }),
  });
}

export function useCancelSchedule() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id) => (await api.post(`/schedules/${id}/cancel`)).data.data,
    onSuccess: () => qc.invalidateQueries({ queryKey: [KEY] }),
  });
}

// --- lightweight option lists for selects ---
export function useMembersLite() {
  return useQuery({
    queryKey: ['members', 'lite'],
    queryFn: async () => {
      const { data } = await api.get('/members', { params: { limit: 100 } });
      return data.data ?? [];
    },
  });
}

export function useTrainersLite() {
  return useQuery({
    queryKey: ['trainers', 'lite'],
    queryFn: async () => {
      const { data } = await api.get('/trainers', { params: { limit: 100 } });
      return data.data ?? [];
    },
  });
}
