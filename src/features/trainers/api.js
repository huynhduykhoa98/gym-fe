import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';

const KEY = 'trainers';

export function useTrainers(params) {
  return useQuery({
    queryKey: [KEY, params],
    queryFn: async () => {
      const { data } = await api.get('/trainers', { params });
      return data; // { data: [...], pagination: {...} }
    },
    keepPreviousData: true,
  });
}

export function useTrainer(id) {
  return useQuery({
    queryKey: [KEY, 'detail', id],
    queryFn: async () => {
      const { data } = await api.get(`/trainers/${id}`);
      return data.data;
    },
    enabled: !!id,
  });
}

export function useCreateTrainer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload) => (await api.post('/trainers', payload)).data.data,
    onSuccess: () => qc.invalidateQueries({ queryKey: [KEY] }),
  });
}

export function useUpdateTrainer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...payload }) =>
      (await api.put(`/trainers/${id}`, payload)).data.data,
    onSuccess: () => qc.invalidateQueries({ queryKey: [KEY] }),
  });
}

export function useDeleteTrainer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id) => (await api.delete(`/trainers/${id}`)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: [KEY] }),
  });
}

export function useAssignMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, memberId }) =>
      (await api.post(`/trainers/${id}/members`, { memberId })).data.data,
    onSuccess: (_d, vars) => {
      qc.invalidateQueries({ queryKey: [KEY, 'detail', vars.id] });
      qc.invalidateQueries({ queryKey: [KEY] });
    },
  });
}

export function useUnassignMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, memberId }) =>
      (await api.delete(`/trainers/${id}/members/${memberId}`)).data,
    onSuccess: (_d, vars) => {
      qc.invalidateQueries({ queryKey: [KEY, 'detail', vars.id] });
      qc.invalidateQueries({ queryKey: [KEY] });
    },
  });
}
