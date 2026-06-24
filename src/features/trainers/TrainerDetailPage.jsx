import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { ArrowLeft, UserPlus, Trash2, Mail, Phone, Award } from 'lucide-react';
import { useTrainer, useAssignMember, useUnassignMember } from './api';
import { useMembers } from '@/features/members/api';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from '@/components/ui/card';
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

export default function TrainerDetailPage() {
  const { id } = useParams();
  const { data: trainer, isLoading, isError } = useTrainer(id);
  const { data: memberData } = useMembers({ page: 1, limit: 100 });
  const assign = useAssignMember();
  const unassign = useUnassignMember();
  const [selected, setSelected] = useState('');

  const members = trainer?.members ?? [];
  const allMembers = memberData?.data ?? [];
  const assignedIds = new Set(members.map((m) => m.id));
  const available = allMembers.filter((m) => !assignedIds.has(m.id));

  async function onAssign() {
    if (!selected) return;
    try {
      await assign.mutateAsync({ id, memberId: Number(selected) });
      toast.success('Member assigned');
      setSelected('');
    } catch (e) {
      toast.error(e.response?.data?.message || 'Assign failed');
    }
  }

  async function onUnassign(memberId) {
    if (!confirm('Unassign this member?')) return;
    try {
      await unassign.mutateAsync({ id, memberId });
      toast.success('Member unassigned');
    } catch (e) {
      toast.error(e.response?.data?.message || 'Unassign failed');
    }
  }

  if (isLoading) {
    return <p className="text-sm text-muted-foreground">Loading…</p>;
  }
  if (isError || !trainer) {
    return <p className="text-sm text-destructive">Failed to load trainer</p>;
  }

  return (
    <div className="space-y-4">
      <Link to="/trainers" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Back to trainers
      </Link>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="md:col-span-1">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>{trainer.fullName}</CardTitle>
              <Badge variant={STATUS_VARIANT[trainer.status] || 'secondary'}>{trainer.status}</Badge>
            </div>
            <p className="font-mono text-xs text-muted-foreground">{trainer.trainerCode}</p>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex items-center gap-2">
              <Award className="size-4 text-muted-foreground" />
              <span>{trainer.specialty || 'No specialty'} · {trainer.experienceYears ?? 0} yrs</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="size-4 text-muted-foreground" />
              <span>{trainer.phone || '—'}</span>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="size-4 text-muted-foreground" />
              <span>{trainer.email || '—'}</span>
            </div>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Assigned Members ({members.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Select value={selected} onValueChange={setSelected}>
                <SelectTrigger className="flex-1">
                  <SelectValue placeholder="Select a member to assign…" />
                </SelectTrigger>
                <SelectContent>
                  {available.length === 0 && (
                    <SelectItem value="none" disabled>No members available</SelectItem>
                  )}
                  {available.map((m) => (
                    <SelectItem key={m.id} value={String(m.id)}>
                      {m.fullName} ({m.memberCode})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button onClick={onAssign} disabled={!selected || assign.isPending}>
                <UserPlus className="size-4" /> Assign
              </Button>
            </div>

            <div className="overflow-hidden rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Code</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Assigned</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {!members.length && (
                    <TableRow><TableCell colSpan={4} className="py-6 text-center text-muted-foreground">No members assigned</TableCell></TableRow>
                  )}
                  {members.map((m) => (
                    <TableRow key={m.id}>
                      <TableCell className="font-mono text-xs">{m.memberCode}</TableCell>
                      <TableCell className="font-medium">{m.fullName}</TableCell>
                      <TableCell>{m.TrainerMember?.assignedDate || '—'}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" onClick={() => onUnassign(m.id)} aria-label="Unassign">
                          <Trash2 className="size-4 text-destructive" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
