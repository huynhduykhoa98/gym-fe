import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Trash2, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { useMembers, useDeleteMember } from './api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui/table';

const STATUS_VARIANT = { Active: 'success', Expired: 'destructive', Suspended: 'warning' };
const STATUSES = ['', 'Active', 'Expired', 'Suspended'];

export default function MemberListPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  const params = { page, limit: 10 };
  if (search) params.search = search;
  if (status) params.status = status;

  const { data, isLoading, isError } = useMembers(params);
  const del = useDeleteMember();

  const members = data?.data ?? [];
  const pg = data?.pagination ?? { page: 1, totalPages: 1, total: 0 };

  async function onDelete(id) {
    if (!confirm('Delete this member?')) return;
    try {
      await del.mutateAsync(id);
      toast.success('Member deleted');
    } catch (e) {
      toast.error(e.response?.data?.message || 'Delete failed');
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Members</h1>
          <p className="text-sm text-muted-foreground">{pg.total} total members</p>
        </div>
        <Button onClick={() => navigate('/members/new')}>
          <Plus className="size-4" /> Add Member
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search name, code, phone, email…"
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
              <TableHead>Phone</TableHead>
              <TableHead>Join Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && (
              <TableRow><TableCell colSpan={6} className="py-8 text-center text-muted-foreground">Loading…</TableCell></TableRow>
            )}
            {isError && (
              <TableRow><TableCell colSpan={6} className="py-8 text-center text-destructive">Failed to load members</TableCell></TableRow>
            )}
            {!isLoading && !members.length && (
              <TableRow><TableCell colSpan={6} className="py-8 text-center text-muted-foreground">No members found</TableCell></TableRow>
            )}
            {members.map((m) => (
              <TableRow key={m.id}>
                <TableCell className="font-mono text-xs">{m.memberCode}</TableCell>
                <TableCell className="font-medium">
                  <Link to={`/members/${m.id}`} className="hover:underline">
                    {m.fullName}
                  </Link>
                </TableCell>
                <TableCell>{m.phone || '—'}</TableCell>
                <TableCell>{m.joinDate}</TableCell>
                <TableCell>
                  <Badge variant={STATUS_VARIANT[m.status] || 'secondary'}>{m.status}</Badge>
                </TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="icon" onClick={() => onDelete(m.id)} aria-label="Delete">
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
    </div>
  );
}
