import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Pencil } from 'lucide-react';
import { useMember, useMemberQr } from './api';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '@/components/ui/card';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui/table';

const STATUS_VARIANT = { Active: 'success', Expired: 'destructive', Suspended: 'warning' };

function initials(name) {
  if (!name) return '?';
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');
}

function Detail({ label, value }) {
  return (
    <div className="space-y-0.5">
      <dt className="text-xs uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className="text-sm">{value || '—'}</dd>
    </div>
  );
}

export default function MemberDetailPage() {
  const { id } = useParams();
  const { data: member, isLoading, isError } = useMember(id);
  const { data: qr } = useMemberQr(id);

  if (isLoading) {
    return <p className="text-sm text-muted-foreground">Loading…</p>;
  }
  if (isError || !member) {
    return <p className="text-sm text-destructive">Failed to load member</p>;
  }

  const packages = member.memberPackages ?? [];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" asChild>
            <Link to="/members" aria-label="Back">
              <ArrowLeft className="size-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">{member.fullName}</h1>
            <p className="font-mono text-xs text-muted-foreground">{member.memberCode}</p>
          </div>
        </div>
        <Button asChild>
          <Link to={`/members/${id}/edit`}>
            <Pencil className="size-4" /> Edit
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Profile</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-6 flex items-center gap-4">
              <Avatar className="size-16">
                {member.avatar && <AvatarImage src={member.avatar} alt={member.fullName} />}
                <AvatarFallback>{initials(member.fullName)}</AvatarFallback>
              </Avatar>
              <Badge variant={STATUS_VARIANT[member.status] || 'secondary'}>{member.status}</Badge>
            </div>
            <dl className="grid gap-4 sm:grid-cols-2">
              <Detail label="Gender" value={member.gender} />
              <Detail label="Date of Birth" value={member.dateOfBirth} />
              <Detail label="Phone" value={member.phone} />
              <Detail label="Email" value={member.email} />
              <Detail label="Join Date" value={member.joinDate} />
              <Detail label="Emergency Contact" value={member.emergencyContact} />
              <div className="sm:col-span-2">
                <Detail label="Address" value={member.address} />
              </div>
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Member QR</CardTitle>
            <CardDescription>Scan for check-in</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-3">
            {qr ? (
              <>
                <img
                  src={qr.dataUrl}
                  alt="Member QR code"
                  className="size-44 rounded-md border bg-white p-2"
                />
                <p className="font-mono text-xs text-muted-foreground">{qr.qrToken}</p>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">Loading QR…</p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Packages</CardTitle>
          <CardDescription>{packages.length} package(s)</CardDescription>
        </CardHeader>
        <CardContent>
          {packages.length ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Package</TableHead>
                  <TableHead>Start</TableHead>
                  <TableHead>End</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {packages.map((mp) => (
                  <TableRow key={mp.id}>
                    <TableCell>{mp.package?.name || '—'}</TableCell>
                    <TableCell>{mp.startDate || '—'}</TableCell>
                    <TableCell>{mp.endDate || '—'}</TableCell>
                    <TableCell>
                      <Badge variant={STATUS_VARIANT[mp.status] || 'secondary'}>{mp.status}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <p className="text-sm text-muted-foreground">No packages assigned</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
