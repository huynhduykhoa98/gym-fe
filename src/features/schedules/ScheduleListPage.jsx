import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Ban, CalendarDays } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import {
  useSchedules,
  useCreateSchedule,
  useCancelSchedule,
  useMembersLite,
  useTrainersLite,
} from './api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DatePicker } from '@/components/ui/date-picker';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui/table';

const STATUS_VARIANT = { Scheduled: 'default', Completed: 'success', Cancelled: 'destructive' };

const scheduleSchema = z
  .object({
    memberId: z.string().min(1, 'Member is required'),
    trainerId: z.string().min(1, 'Trainer is required'),
    trainingDate: z.string().min(1, 'Date is required'),
    startTime: z.string().min(1, 'Start time is required'),
    endTime: z.string().min(1, 'End time is required'),
    notes: z.string().optional(),
  })
  .refine((v) => v.endTime > v.startTime, {
    message: 'End time must be after start time',
    path: ['endTime'],
  });

export default function ScheduleListPage() {
  const [date, setDate] = useState('');
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);

  const params = { page, limit: 10 };
  if (date) {
    params.dateFrom = date;
    params.dateTo = date;
  }

  const { data, isLoading, isError } = useSchedules(params);
  const create = useCreateSchedule();
  const cancel = useCancelSchedule();
  const { data: members = [] } = useMembersLite();
  const { data: trainers = [] } = useTrainersLite();

  const schedules = data?.data ?? [];
  const pg = data?.pagination ?? { page: 1, totalPages: 1, total: 0 };

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(scheduleSchema),
    defaultValues: { memberId: '', trainerId: '', trainingDate: '', startTime: '', endTime: '', notes: '' },
  });

  async function onSubmit(values) {
    try {
      await create.mutateAsync({
        ...values,
        memberId: Number(values.memberId),
        trainerId: Number(values.trainerId),
      });
      toast.success('Schedule created');
      reset();
      setOpen(false);
    } catch (e) {
      toast.error(e.response?.data?.message || 'Create failed');
    }
  }

  async function onCancel(id) {
    if (!confirm('Cancel this schedule?')) return;
    try {
      await cancel.mutateAsync(id);
      toast.success('Schedule cancelled');
    } catch (e) {
      toast.error(e.response?.data?.message || 'Cancel failed');
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Training Schedules</h1>
          <p className="text-sm text-muted-foreground">{pg.total} total schedules</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link to="/schedules/calendar">
              <CalendarDays className="size-4" /> Calendar
            </Link>
          </Button>
          <Button onClick={() => setOpen(true)}>
            <Plus className="size-4" /> New Schedule
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-end gap-2">
        <div className="space-y-1">
          <Label htmlFor="filter-date">Filter by date</Label>
          <DatePicker
            id="filter-date"
            className="w-[200px]"
            placeholder="All dates"
            clearable
            value={date}
            onChange={(v) => {
              setDate(v);
              setPage(1);
            }}
          />
        </div>
      </div>

      <Card className="overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Member</TableHead>
              <TableHead>Trainer</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Time</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && (
              <TableRow><TableCell colSpan={6} className="py-8 text-center text-muted-foreground">Loading…</TableCell></TableRow>
            )}
            {isError && (
              <TableRow><TableCell colSpan={6} className="py-8 text-center text-destructive">Failed to load schedules</TableCell></TableRow>
            )}
            {!isLoading && !schedules.length && (
              <TableRow><TableCell colSpan={6} className="py-8 text-center text-muted-foreground">No schedules found</TableCell></TableRow>
            )}
            {schedules.map((s) => (
              <TableRow key={s.id}>
                <TableCell className="font-medium">{s.member?.fullName || '—'}</TableCell>
                <TableCell>{s.trainer?.fullName || '—'}</TableCell>
                <TableCell>{s.trainingDate}</TableCell>
                <TableCell>
                  {(s.startTime || '').slice(0, 5)}–{(s.endTime || '').slice(0, 5)}
                </TableCell>
                <TableCell>
                  <Badge variant={STATUS_VARIANT[s.status] || 'secondary'}>{s.status}</Badge>
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="ghost"
                    size="icon"
                    disabled={s.status === 'Cancelled'}
                    onClick={() => onCancel(s.id)}
                    aria-label="Cancel"
                  >
                    <Ban className="size-4 text-destructive" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">
          Page {pg.page} of {pg.totalPages}
        </span>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Previous
          </Button>
          <Button variant="outline" size="sm" disabled={page >= pg.totalPages} onClick={() => setPage((p) => p + 1)}>
            Next
          </Button>
        </div>
      </div>

      <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) reset(); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New Schedule</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Member</Label>
              <Select value={watch('memberId')} onValueChange={(v) => setValue('memberId', v, { shouldValidate: true })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a member" />
                </SelectTrigger>
                <SelectContent>
                  {members.map((m) => (
                    <SelectItem key={m.id} value={String(m.id)}>
                      {m.fullName} ({m.memberCode})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.memberId && <p className="text-xs text-destructive">{errors.memberId.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label>Trainer</Label>
              <Select value={watch('trainerId')} onValueChange={(v) => setValue('trainerId', v, { shouldValidate: true })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a trainer" />
                </SelectTrigger>
                <SelectContent>
                  {trainers.map((t) => (
                    <SelectItem key={t.id} value={String(t.id)}>
                      {t.fullName} ({t.trainerCode})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.trainerId && <p className="text-xs text-destructive">{errors.trainerId.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="trainingDate">Date</Label>
              <DatePicker
                id="trainingDate"
                value={watch('trainingDate')}
                onChange={(v) => setValue('trainingDate', v, { shouldValidate: true })}
              />
              {errors.trainingDate && <p className="text-xs text-destructive">{errors.trainingDate.message}</p>}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="startTime">Start time</Label>
                <Input id="startTime" type="time" {...register('startTime')} />
                {errors.startTime && <p className="text-xs text-destructive">{errors.startTime.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="endTime">End time</Label>
                <Input id="endTime" type="time" {...register('endTime')} />
                {errors.endTime && <p className="text-xs text-destructive">{errors.endTime.message}</p>}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="notes">Notes</Label>
              <Textarea id="notes" placeholder="Optional notes…" {...register('notes')} />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => { setOpen(false); reset(); }}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Saving…' : 'Create'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
