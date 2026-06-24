import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';

const KEY = 'attendance';

export function useCheckIn() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload) => (await api.post('/attendance/check-in', payload)).data.data,
    onSuccess: () => qc.invalidateQueries({ queryKey: [KEY] }),
  });
}

export function useCheckOut() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload) => (await api.post('/attendance/check-out', payload)).data.data,
    onSuccess: () => qc.invalidateQueries({ queryKey: [KEY] }),
  });
}

export function useAttendance(params) {
  return useQuery({
    queryKey: [KEY, 'history', params],
    queryFn: async () => {
      const { data } = await api.get('/attendance', { params });
      return data; // { data: [...], pagination: {...} }
    },
    keepPreviousData: true,
  });
}

export function useDailyReport(date) {
  return useQuery({
    queryKey: [KEY, 'report', date],
    queryFn: async () => {
      const { data } = await api.get('/attendance/report/daily', { params: date ? { date } : {} });
      return data.data; // { date, total, checkedIn, records: [...] }
    },
    keepPreviousData: true,
  });
}
