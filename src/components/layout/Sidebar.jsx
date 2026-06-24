import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Package,
  Dumbbell,
  CalendarDays,
  QrCode,
  ScanLine,
  Settings,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/members', label: 'Members', icon: Users },
  { to: '/packages', label: 'Membership Packages', icon: Package },
  { to: '/trainers', label: 'Trainers', icon: Dumbbell },
  { to: '/schedules', label: 'Schedules', icon: CalendarDays },
  { to: '/check-in', label: 'Check-in', icon: ScanLine },
  { to: '/attendance', label: 'Attendance', icon: QrCode },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ collapsed }) {
  return (
    <aside
      className={cn(
        'flex flex-col border-r bg-sidebar text-sidebar-foreground transition-all duration-200',
        collapsed ? 'w-16' : 'w-64'
      )}
    >
      <div className="flex h-14 items-center gap-2 border-b px-4">
        <Dumbbell className="size-6 text-primary" />
        {!collapsed && <span className="font-semibold tracking-tight">GymOS</span>}
      </div>
      <nav className="flex-1 space-y-1 p-2">
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                isActive ? 'bg-primary text-primary-foreground' : 'hover:bg-accent hover:text-accent-foreground',
                collapsed && 'justify-center px-0'
              )
            }
            title={collapsed ? label : undefined}
          >
            <Icon className="size-4 shrink-0" />
            {!collapsed && <span className="truncate">{label}</span>}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
