import { useState } from 'react';
import { useAttendance, useDailyReport } from './api';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { DatePicker } from '@/components/ui/date-picker';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui/table';

const today = () => new Date().toISOString().slice(0, 10);

function fmtTime(value) {
  if (!value) return '—';
  return new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function HistoryTab() {
  const [date, setDate] = useState('');
  const [page, setPage] = useState(1);

  const params = { page, limit: 10 };
  if (date) params.date = date;

  const { data, isLoading, isError } = useAttendance(params);
  const records = data?.data ?? [];
  const pg = data?.pagination ?? { page: 1, totalPages: 1, total: 0 };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-2">
        <div className="space-y-1">
          <Label htmlFor="hist-date">Date</Label>
          <DatePicker
            id="hist-date"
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
        {date && (
          <Button
            variant="outline"
            onClick={() => {
              setDate('');
              setPage(1);
            }}
          >
            Clear
          </Button>
        )}
      </div>

      <Card className="overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Code</TableHead>
              <TableHead>Member</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Check In</TableHead>
              <TableHead>Check Out</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && (
              <TableRow>
                <TableCell colSpan={6} className="py-8 text-center text-muted-foreground">
                  Loading…
                </TableCell>
              </TableRow>
            )}
            {isError && (
              <TableRow>
                <TableCell colSpan={6} className="py-8 text-center text-destructive">
                  Failed to load attendance
                </TableCell>
              </TableRow>
            )}
            {!isLoading && !records.length && (
              <TableRow>
                <TableCell colSpan={6} className="py-8 text-center text-muted-foreground">
                  No records found
                </TableCell>
              </TableRow>
            )}
            {records.map((r) => (
              <TableRow key={r.id}>
                <TableCell className="font-mono text-xs">{r.member?.memberCode || '—'}</TableCell>
                <TableCell className="font-medium">{r.member?.fullName || '—'}</TableCell>
                <TableCell>{r.date}</TableCell>
                <TableCell>{fmtTime(r.checkInTime)}</TableCell>
                <TableCell>{fmtTime(r.checkOutTime)}</TableCell>
                <TableCell>
                  <Badge variant={r.checkOutTime ? 'secondary' : 'success'}>
                    {r.checkOutTime ? 'Completed' : 'In Gym'}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">
          Page {pg.page} of {pg.totalPages} · {pg.total} total
        </span>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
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
    </div>
  );
}

function ReportTab() {
  const [date, setDate] = useState(today());
  const { data, isLoading, isError } = useDailyReport(date);

  const records = data?.records ?? [];

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <Label htmlFor="rep-date">Report date</Label>
        <DatePicker id="rep-date" className="w-[200px]" value={date} onChange={setDate} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Visits</CardDescription>
            <CardTitle className="text-3xl">{data?.total ?? 0}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Currently In Gym</CardDescription>
            <CardTitle className="text-3xl">{data?.checkedIn ?? 0}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Code</TableHead>
              <TableHead>Member</TableHead>
              <TableHead>Check In</TableHead>
              <TableHead>Check Out</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && (
              <TableRow>
                <TableCell colSpan={5} className="py-8 text-center text-muted-foreground">
                  Loading…
                </TableCell>
              </TableRow>
            )}
            {isError && (
              <TableRow>
                <TableCell colSpan={5} className="py-8 text-center text-destructive">
                  Failed to load report
                </TableCell>
              </TableRow>
            )}
            {!isLoading && !records.length && (
              <TableRow>
                <TableCell colSpan={5} className="py-8 text-center text-muted-foreground">
                  No visits on this day
                </TableCell>
              </TableRow>
            )}
            {records.map((r) => (
              <TableRow key={r.id}>
                <TableCell className="font-mono text-xs">{r.member?.memberCode || '—'}</TableCell>
                <TableCell className="font-medium">{r.member?.fullName || '—'}</TableCell>
                <TableCell>{fmtTime(r.checkInTime)}</TableCell>
                <TableCell>{fmtTime(r.checkOutTime)}</TableCell>
                <TableCell>
                  <Badge variant={r.checkOutTime ? 'secondary' : 'success'}>
                    {r.checkOutTime ? 'Completed' : 'In Gym'}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}

export default function AttendancePage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Attendance</h1>
        <p className="text-sm text-muted-foreground">Check-in history and daily reports.</p>
      </div>

      <Tabs defaultValue="history">
        <TabsList>
          <TabsTrigger value="history">History</TabsTrigger>
          <TabsTrigger value="report">Daily Report</TabsTrigger>
        </TabsList>
        <TabsContent value="history">
          <HistoryTab />
        </TabsContent>
        <TabsContent value="report">
          <ReportTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}
