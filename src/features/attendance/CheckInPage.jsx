import { useState } from 'react';
import { LogIn, LogOut, ScanLine } from 'lucide-react';
import { toast } from 'sonner';
import { useCheckIn, useCheckOut } from './api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

function fmtTime(value) {
  if (!value) return '—';
  return new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function CheckInPage() {
  const [code, setCode] = useState('');
  const [last, setLast] = useState(null); // { kind, member, log }

  const checkIn = useCheckIn();
  const checkOut = useCheckOut();
  const busy = checkIn.isPending || checkOut.isPending;

  function payloadFor(value) {
    // A QR token is long/random; a member code is short. Send both fields—backend resolves either.
    return value.length > 20 ? { qrToken: value } : { memberCode: value };
  }

  async function onCheckIn() {
    const value = code.trim();
    if (!value) return toast.error('Enter a member code or QR token');
    try {
      const result = await checkIn.mutateAsync(payloadFor(value));
      setLast({ kind: 'in', ...result });
      toast.success(`Checked in: ${result.member.fullName}`);
      setCode('');
    } catch (e) {
      toast.error(e.response?.data?.message || 'Check-in failed');
    }
  }

  async function onCheckOut() {
    const value = code.trim();
    if (!value) return toast.error('Enter a member code or QR token');
    try {
      const result = await checkOut.mutateAsync(payloadFor(value));
      setLast({ kind: 'out', ...result });
      toast.success(`Checked out: ${result.member.fullName}`);
      setCode('');
    } catch (e) {
      toast.error(e.response?.data?.message || 'Check-out failed');
    }
  }

  function onKeyDown(e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      onCheckIn();
    }
  }

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Check-in / Check-out</h1>
        <p className="text-sm text-muted-foreground">Scan a QR code or type a member code.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ScanLine className="size-5" /> Attendance Terminal
          </CardTitle>
          <CardDescription>Press Enter to check in.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="code">Member code / QR token</Label>
            <Input
              id="code"
              autoFocus
              value={code}
              onChange={(e) => setCode(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder="e.g. MEM00001"
              className="h-14 text-lg"
            />
          </div>
          <div className="flex gap-2">
            <Button className="flex-1 h-12 text-base" onClick={onCheckIn} disabled={busy}>
              <LogIn className="size-5" /> Check In
            </Button>
            <Button
              variant="outline"
              className="flex-1 h-12 text-base"
              onClick={onCheckOut}
              disabled={busy}
            >
              <LogOut className="size-5" /> Check Out
            </Button>
          </div>
        </CardContent>
      </Card>

      {last && (
        <Card>
          <CardContent className="flex items-center justify-between p-6">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-semibold">{last.member.fullName}</span>
                <Badge variant={last.kind === 'in' ? 'success' : 'secondary'}>
                  {last.kind === 'in' ? 'Checked In' : 'Checked Out'}
                </Badge>
              </div>
              <p className="font-mono text-xs text-muted-foreground">{last.member.memberCode}</p>
            </div>
            <div className="text-right text-sm">
              <p className="text-muted-foreground">In: {fmtTime(last.log.checkInTime)}</p>
              <p className="text-muted-foreground">Out: {fmtTime(last.log.checkOutTime)}</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
