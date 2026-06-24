import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Search, Trash2, Plus, Pencil } from 'lucide-react';
import { toast } from 'sonner';
import {
  useTrainers,
  useDeleteTrainer,
  useCreateTrainer,
  useUpdateTrainer,
} from './api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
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

const STATUS_VARIANT = { Active: 'success', Inactive: 'secondary' };
const STATUSES = ['', 'Active', 'Inactive'];

const trainerSchema = z.object({
  fullName: z.string().min(2, 'Required').max(120),
  phone: z.string().max(20).optional().or(z.literal('')),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  specialty: z.string().max(120).optional().or(z.literal('')),
  experienceYears: z.coerce.number().int().min(0).max(80),
  status: z.enum(['Active', 'Inactive']),
});

const EMPTY = {
  fullName: '',
  phone: '',
  email: '',
  specialty: '',
  experienceYears: 0,
  status: 'Active',
};

export default function TrainerListPage() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const params = { page, limit: 10 };
  if (search) params.search = search;
  if (status) params.status = status;

  const { data, isLoading, isError } = useTrainers(params);
  const del = useDeleteTrainer();
  const createT = useCreateTrainer();
  const updateT = useUpdateTrainer();

  const trainers = data?.data ?? [];
  const pg = data?.pagination ?? { page: 1, totalPages: 1, total: 0 };

  const form = useForm({ resolver: zodResolver(trainerSchema), defaultValues: EMPTY });
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = form;

  function openCreate() {
    setEditing(null);
    reset(EMPTY);
    setDialogOpen(true);
  }

  function openEdit(t) {
    setEditing(t);
    reset({
      fullName: t.fullName ?? '',
      phone: t.phone ?? '',
      email: t.email ?? '',
      specialty: t.specialty ?? '',
      experienceYears: t.experienceYears ?? 0,
      status: t.status ?? 'Active',
    });
    setDialogOpen(true);
  }

  async function onSubmit(values) {
    try {
      if (editing) {
        await updateT.mutateAsync({ id: editing.id, ...values });
        toast.success('Trainer updated');
      } else {
        await createT.mutateAsync(values);
        toast.success('Trainer created');
      }
      setDialogOpen(false);
    } catch (e) {
      toast.error(e.response?.data?.message || 'Save failed');
    }
  }

  async function onDelete(id) {
    if (!confirm('Delete this trainer?')) return;
    try {
      await del.mutateAsync(id);
      toast.success('Trainer deleted');
    } catch (e) {
      toast.error(e.response?.data?.message || 'Delete failed');
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Trainers</h1>
          <p className="text-sm text-muted-foreground">{pg.total} total trainers</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="size-4" /> Add Trainer
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search name, code, phone, specialty…"
            className="pl-9"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <div className="flex gap-1">
          {STATUSES.map((s) => (
            <Button
              key={s || 'all'}
              size="sm"
              variant={status === s ? 'default' : 'outline'}
              onClick={() => {
                setStatus(s);
                setPage(1);
              }}
            >
              {s || 'All'}
            </Button>
          ))}
        </div>
      </div>

      <Card className="overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Code</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Specialty</TableHead>
              <TableHead>Experience</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && (
              <TableRow><TableCell colSpan={6} className="py-8 text-center text-muted-foreground">Loading…</TableCell></TableRow>
            )}
            {isError && (
              <TableRow><TableCell colSpan={6} className="py-8 text-center text-destructive">Failed to load trainers</TableCell></TableRow>
            )}
            {!isLoading && !trainers.length && (
              <TableRow><TableCell colSpan={6} className="py-8 text-center text-muted-foreground">No trainers found</TableCell></TableRow>
            )}
            {trainers.map((t) => (
              <TableRow key={t.id}>
                <TableCell className="font-mono text-xs">
                  <Link to={`/trainers/${t.id}`} className="hover:underline">{t.trainerCode}</Link>
                </TableCell>
                <TableCell className="font-medium">
                  <Link to={`/trainers/${t.id}`} className="hover:underline">{t.fullName}</Link>
                </TableCell>
                <TableCell>{t.specialty || '—'}</TableCell>
                <TableCell>{t.experienceYears ?? 0} yrs</TableCell>
                <TableCell>
                  <Badge variant={STATUS_VARIANT[t.status] || 'secondary'}>{t.status}</Badge>
                </TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="icon" onClick={() => openEdit(t)} aria-label="Edit">
                    <Pencil className="size-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => onDelete(t.id)} aria-label="Delete">
                    <Trash2 className="size-4 text-destructive" />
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

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <DialogHeader>
              <DialogTitle>{editing ? 'Edit Trainer' : 'Add Trainer'}</DialogTitle>
            </DialogHeader>

            <div className="space-y-2">
              <Label htmlFor="fullName">Full name</Label>
              <Input id="fullName" {...register('fullName')} />
              {errors.fullName && <p className="text-xs text-destructive">{errors.fullName.message}</p>}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" {...register('phone')} />
                {errors.phone && <p className="text-xs text-destructive">{errors.phone.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" {...register('email')} />
                {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="specialty">Specialty</Label>
                <Input id="specialty" {...register('specialty')} />
                {errors.specialty && <p className="text-xs text-destructive">{errors.specialty.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="experienceYears">Experience (years)</Label>
                <Input id="experienceYears" type="number" min={0} {...register('experienceYears')} />
                {errors.experienceYears && <p className="text-xs text-destructive">{errors.experienceYears.message}</p>}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={watch('status')} onValueChange={(v) => setValue('status', v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {editing ? 'Save changes' : 'Create'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
