import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, List } from 'lucide-react';
import { useSchedules } from './api';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const STATUS_VARIANT = { Scheduled: 'default', Completed: 'success', Cancelled: 'destructive' };

function ymd(y, m, d) {
  return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

export default function ScheduleCalendarPage() {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth()); // 0-11
  const [selected, setSelected] = useState(null);

  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startWeekday = firstDay.getDay();

  const dateFrom = ymd(year, month, 1);
  const dateTo = ymd(year, month, daysInMonth);

  const { data, isLoading } = useSchedules({ dateFrom, dateTo, limit: 100 });
  const schedules = data?.data ?? [];

  const byDay = useMemo(() => {
    const map = {};
    for (const s of schedules) {
      (map[s.trainingDate] ||= []).push(s);
    }
    return map;
  }, [schedules]);

  const cells = [];
  for (let i = 0; i < startWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  function prevMonth() {
    setSelected(null);
    if (month === 0) {
      setMonth(11);
      setYear((y) => y - 1);
    } else {
      setMonth((m) => m - 1);
    }
  }
  function nextMonth() {
    setSelected(null);
    if (month === 11) {
      setMonth(0);
      setYear((y) => y + 1);
    } else {
      setMonth((m) => m + 1);
    }
  }

  const todayStr = ymd(today.getFullYear(), today.getMonth(), today.getDate());
  const selectedList = selected ? byDay[selected] ?? [] : [];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Schedule Calendar</h1>
          <p className="text-sm text-muted-foreground">
            {MONTHS[month]} {year}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link to="/schedules">
              <List className="size-4" /> List View
            </Link>
          </Button>
          <Button variant="outline" size="icon" onClick={prevMonth} aria-label="Previous month">
            <ChevronLeft className="size-4" />
          </Button>
          <Button variant="outline" size="icon" onClick={nextMonth} aria-label="Next month">
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-3">
          <div className="grid grid-cols-7 gap-px text-center text-xs font-medium text-muted-foreground">
            {WEEKDAYS.map((w) => (
              <div key={w} className="py-2">{w}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-px">
            {cells.map((d, i) => {
              if (d === null) return <div key={`e-${i}`} className="min-h-[88px] rounded-md bg-muted/20" />;
              const ds = ymd(year, month, d);
              const items = byDay[ds] ?? [];
              const isToday = ds === todayStr;
              const isSelected = ds === selected;
              return (
                <button
                  key={ds}
                  type="button"
                  onClick={() => setSelected(ds === selected ? null : ds)}
                  className={[
                    'min-h-[88px] rounded-md border p-1.5 text-left align-top transition-colors hover:bg-accent/40',
                    isSelected ? 'border-primary ring-1 ring-primary' : 'border-transparent bg-muted/20',
                  ].join(' ')}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={[
                        'inline-flex size-6 items-center justify-center rounded-full text-xs',
                        isToday ? 'bg-primary text-primary-foreground font-semibold' : 'text-foreground',
                      ].join(' ')}
                    >
                      {d}
                    </span>
                    {items.length > 0 && (
                      <span className="text-[10px] text-muted-foreground">{items.length}</span>
                    )}
                  </div>
                  <div className="mt-1 space-y-0.5">
                    {items.slice(0, 2).map((s) => (
                      <div
                        key={s.id}
                        className="truncate rounded bg-primary/10 px-1 py-0.5 text-[10px] text-foreground"
                        title={`${s.member?.fullName || ''} • ${(s.startTime || '').slice(0, 5)}`}
                      >
                        {(s.startTime || '').slice(0, 5)} {s.member?.fullName || ''}
                      </div>
                    ))}
                    {items.length > 2 && (
                      <div className="text-[10px] text-muted-foreground">+{items.length - 2} more</div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
          {isLoading && <p className="mt-3 text-center text-sm text-muted-foreground">Loading…</p>}
        </CardContent>
      </Card>

      {selected && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Schedules on {selected}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {!selectedList.length && (
              <p className="text-sm text-muted-foreground">No schedules on this day.</p>
            )}
            {selectedList.map((s) => (
              <div key={s.id} className="flex items-center justify-between rounded-md border p-3 text-sm">
                <div>
                  <div className="font-medium">{s.member?.fullName || '—'}</div>
                  <div className="text-muted-foreground">
                    {s.trainer?.fullName || '—'} · {(s.startTime || '').slice(0, 5)}–{(s.endTime || '').slice(0, 5)}
                  </div>
                </div>
                <Badge variant={STATUS_VARIANT[s.status] || 'secondary'}>{s.status}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
