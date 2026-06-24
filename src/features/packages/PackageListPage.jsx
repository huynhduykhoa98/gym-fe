import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Search, Trash2, Plus, Pencil, Clock, Dumbbell } from 'lucide-react';
import { toast } from 'sonner';
import { usePackages, useCreatePackage, useUpdatePackage, useDeletePackage } from './api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';

const packageSchema = z.object({
  packageName: z.string().min(2, 'Name is too short').max(120),
  description: z.string().max(2000).optional(),
  durationDays: z.coerce.number().int().min(1, 'At least 1 day'),
  price: z.coerce.number().min(0, 'Price cannot be negative'),
  sessionCount: z.coerce.number().int().min(0).optional(),
  isActive: z.boolean().optional(),
});

const ACTIVE_FILTERS = ['', 'true', 'false'];
const FILTER_LABEL = { '': 'All', true: 'Active', false: 'Inactive' };

const EMPTY = {
  packageName: '',
  description: '',
  durationDays: 30,
  price: 0,
  sessionCount: 0,
  isActive: true,
};

function PackageForm({ open, onOpenChange, initial }) {
  const isEdit = !!initial?.id;
  const create = useCreatePackage();
  const update = useUpdatePackage();

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(packageSchema),
    values: initial
      ? {
          packageName: initial.packageName ?? '',
          description: initial.description ?? '',
          durationDays: initial.durationDays ?? 30,
          price: Number(initial.price ?? 0),
          sessionCount: initial.sessionCount ?? 0,
          isActive: initial.isActive ?? true,
        }
      : EMPTY,
  });

  async function onSubmit(form) {
    try {
      if (isEdit) {
        await update.mutateAsync({ id: initial.id, ...form });
        toast.success('Package updated');
      } else {
        await create.mutateAsync(form);
        toast.success('Package created');
      }
      reset(EMPTY);
      onOpenChange(false);
    } catch (e) {
      toast.error(e.response?.data?.message || 'Save failed');
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Package' : 'New Package'}</DialogTitle>
          <DialogDescription>
            {isEdit ? 'Update the membership package details.' : 'Create a new membership package.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="packageName">Name</Label>
            <Input id="packageName" {...register('packageName')} />
            {errors.packageName && (
              <p className="text-xs text-destructive">{errors.packageName.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" rows={3} {...register('description')} />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-2">
              <Label htmlFor="durationDays">Duration (days)</Label>
              <Input id="durationDays" type="number" {...register('durationDays')} />
              {errors.durationDays && (
                <p className="text-xs text-destructive">{errors.durationDays.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="price">Price</Label>
              <Input id="price" type="number" step="0.01" {...register('price')} />
              {errors.price && <p className="text-xs text-destructive">{errors.price.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="sessionCount">Sessions</Label>
              <Input id="sessionCount" type="number" {...register('sessionCount')} />
            </div>
          </div>

          <Controller
            name="isActive"
            control={control}
            render={({ field }) => (
              <Label className="flex items-center gap-2 text-sm font-normal">
                <Checkbox checked={!!field.value} onCheckedChange={field.onChange} />
                Active
              </Label>
            )}
          />

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isEdit ? 'Save Changes' : 'Create Package'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function PackageListPage() {
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('');
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const params = { page, limit: 12 };
  if (search) params.search = search;
  if (activeFilter) params.isActive = activeFilter;

  const { data, isLoading, isError } = usePackages(params);
  const del = useDeletePackage();

  const packages = data?.data ?? [];
  const pg = data?.pagination ?? { page: 1, totalPages: 1, total: 0 };

  function openCreate() {
    setEditing(null);
    setDialogOpen(true);
  }

  function openEdit(pkg) {
    setEditing(pkg);
    setDialogOpen(true);
  }

  async function onDelete(id) {
    if (!confirm('Delete this package?')) return;
    try {
      await del.mutateAsync(id);
      toast.success('Package deleted');
    } catch (e) {
      toast.error(e.response?.data?.message || 'Delete failed');
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Membership Packages</h1>
          <p className="text-sm text-muted-foreground">{pg.total} total packages</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="size-4" /> New Package
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search packages…"
            className="pl-9"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <div className="flex gap-1">
          {ACTIVE_FILTERS.map((f) => (
            <Button
              key={f || 'all'}
              size="sm"
              variant={activeFilter === f ? 'default' : 'outline'}
              onClick={() => {
                setActiveFilter(f);
                setPage(1);
              }}
            >
              {FILTER_LABEL[f]}
            </Button>
          ))}
        </div>
      </div>

      {isLoading && <p className="py-8 text-center text-muted-foreground">Loading…</p>}
      {isError && <p className="py-8 text-center text-destructive">Failed to load packages</p>}
      {!isLoading && !packages.length && (
        <p className="py-8 text-center text-muted-foreground">No packages found</p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {packages.map((p) => (
          <Card key={p.id} className="flex flex-col gap-3 p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-semibold">{p.packageName}</h3>
                <Badge variant={p.isActive ? 'success' : 'secondary'} className="mt-1">
                  {p.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </div>
              <div className="text-right">
                <div className="text-lg font-semibold">
                  ${Number(p.price).toFixed(2)}
                </div>
              </div>
            </div>

            {p.description && (
              <p className="line-clamp-2 text-sm text-muted-foreground">{p.description}</p>
            )}

            <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <Clock className="size-4" /> {p.durationDays} days
              </span>
              {p.sessionCount != null && (
                <span className="flex items-center gap-1">
                  <Dumbbell className="size-4" /> {p.sessionCount} sessions
                </span>
              )}
            </div>

            <div className="mt-auto flex justify-end gap-1 pt-2">
              <Button variant="ghost" size="icon" onClick={() => openEdit(p)} aria-label="Edit">
                <Pencil className="size-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onDelete(p.id)}
                aria-label="Delete"
              >
                <Trash2 className="size-4 text-destructive" />
              </Button>
            </div>
          </Card>
        ))}
      </div>

      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">
          Page {pg.page} of {pg.totalPages}
        </span>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= pg.totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      </div>

      <PackageForm
        key={editing?.id ?? 'new'}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        initial={editing}
      />
    </div>
  );
}
