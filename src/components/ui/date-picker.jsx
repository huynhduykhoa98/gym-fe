import * as React from 'react';
import { format } from 'date-fns';
import { Calendar as CalendarIcon, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

// Timezone-safe conversions between a 'YYYY-MM-DD' string and a local Date.
function strToDate(str) {
  if (!str) return undefined;
  const [y, m, d] = str.split('-').map(Number);
  if (!y || !m || !d) return undefined;
  return new Date(y, m - 1, d);
}

function dateToStr(date) {
  if (!date) return '';
  return format(date, 'yyyy-MM-dd');
}

/**
 * Shadcn date picker. Value in/out is a 'YYYY-MM-DD' string so it drops into
 * existing form state and API payloads unchanged.
 */
export function DatePicker({
  value,
  onChange,
  placeholder = 'Pick a date',
  id,
  clearable = false,
  className,
  disabled,
}) {
  const [open, setOpen] = React.useState(false);
  const selected = strToDate(value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          disabled={disabled}
          className={cn('w-full justify-start text-left font-normal', !selected && 'text-muted-foreground', className)}
        >
          <CalendarIcon className="size-4" />
          <span className="flex-1">{selected ? format(selected, 'PPP') : placeholder}</span>
          {clearable && value && (
            <X
              className="size-4 opacity-60 hover:opacity-100"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onChange('');
              }}
            />
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="p-0">
        <Calendar
          mode="single"
          selected={selected}
          defaultMonth={selected}
          onSelect={(d) => {
            onChange(dateToStr(d));
            setOpen(false);
          }}
          autoFocus
        />
      </PopoverContent>
    </Popover>
  );
}
