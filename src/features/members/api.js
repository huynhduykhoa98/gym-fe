import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';

const KEY = 'members';

export function useMembers(params) {
  return useQuery({
    queryKey: [KEY, params],
    queryFn: async () => {
      const { data } = await api.get('/members', { params });
      return data; // { data: [...], pagination: {...} }
    },
    keepPreviousData: true,
  });
}

export function useMember(id) {
  return useQuery({
    queryKey: [KEY, 'detail', id],
    queryFn: async () => {
      const { data } = await api.get(`/members/${id}`);
      return data.data;
    },
    enabled: !!id,
  });
}

export function useMemberQr(id) {
  return useQuery({
    queryKey: [KEY, 'qr', id],
    queryFn: async () => {
      const { data } = await api.get(`/members/${id}/qr`);
      return data.data; // { dataUrl, qrToken, memberCode }
    },
    enabled: !!id,
  });
}

export function useCreateMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload) => (await api.post('/members', payload)).data.data,
    onSuccess: () => qc.invalidateQueries({ queryKey: [KEY] }),
  });
}

export function useUpdateMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...payload }) => (await api.put(`/members/${id}`, payload)).data.data,
    onSuccess: () => qc.invalidateQueries({ queryKey: [KEY] }),
  });
}

export function useDeleteMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id) => (await api.delete(`/members/${id}`)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: [KEY] }),
  });
}
