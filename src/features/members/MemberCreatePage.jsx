import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { useCreateMember } from './api';
import MemberForm from './MemberForm';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

export default function MemberCreatePage() {
  const navigate = useNavigate();
  const create = useCreateMember();

  async function onSubmit(values) {
    try {
      await create.mutateAsync(values);
      toast.success('Member created');
      navigate('/members');
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to create member');
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/members" aria-label="Back">
            <ArrowLeft className="size-4" />
          </Link>
        </Button>
        <h1 className="text-2xl font-semibold tracking-tight">New Member</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Member Details</CardTitle>
        </CardHeader>
        <CardContent>
          <MemberForm onSubmit={onSubmit} submitting={create.isPending} />
        </CardContent>
      </Card>
    </div>
  );
}
