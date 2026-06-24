import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { useMember, useUpdateMember } from './api';
import MemberForm from './MemberForm';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

function toFormValues(m) {
  return {
    fullName: m.fullName ?? '',
    gender: m.gender ?? undefined,
    dateOfBirth: m.dateOfBirth ?? '',
    phone: m.phone ?? '',
    email: m.email ?? '',
    address: m.address ?? '',
    emergencyContact: m.emergencyContact ?? '',
    joinDate: m.joinDate ?? '',
    status: m.status ?? 'Active',
  };
}

export default function MemberEditPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: member, isLoading, isError } = useMember(id);
  const update = useUpdateMember();

  async function onSubmit(values) {
    try {
      await update.mutateAsync({ id, ...values });
      toast.success('Member updated');
      navigate(`/members/${id}`);
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to update member');
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" asChild>
          <Link to={`/members/${id}`} aria-label="Back">
            <ArrowLeft className="size-4" />
          </Link>
        </Button>
        <h1 className="text-2xl font-semibold tracking-tight">Edit Member</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Member Details</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}
          {isError && <p className="text-sm text-destructive">Failed to load member</p>}
          {member && (
            <MemberForm
              defaultValues={toFormValues(member)}
              onSubmit={onSubmit}
              submitting={update.isPending}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
