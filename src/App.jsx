import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '@/features/auth/AuthContext';
import ProtectedRoute from '@/routes/ProtectedRoute';
import AppLayout from '@/components/layout/AppLayout';
import LoginPage from '@/features/auth/LoginPage';
import DashboardPage from '@/features/dashboard/DashboardPage';
import MemberListPage from '@/features/members/MemberListPage';
import MemberCreatePage from '@/features/members/MemberCreatePage';
import MemberDetailPage from '@/features/members/MemberDetailPage';
import MemberEditPage from '@/features/members/MemberEditPage';
import PackageListPage from '@/features/packages/PackageListPage';
import TrainerListPage from '@/features/trainers/TrainerListPage';
import TrainerDetailPage from '@/features/trainers/TrainerDetailPage';
import AttendancePage from '@/features/attendance/AttendancePage';
import CheckInPage from '@/features/attendance/CheckInPage';
import ScheduleListPage from '@/features/schedules/ScheduleListPage';
import ScheduleCalendarPage from '@/features/schedules/ScheduleCalendarPage';
import Placeholder from '@/components/Placeholder';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route index element={<DashboardPage />} />

              <Route path="members" element={<MemberListPage />} />
              <Route path="members/new" element={<MemberCreatePage />} />
              <Route path="members/:id" element={<MemberDetailPage />} />
              <Route path="members/:id/edit" element={<MemberEditPage />} />

              <Route path="packages" element={<PackageListPage />} />

              <Route path="trainers" element={<TrainerListPage />} />
              <Route path="trainers/:id" element={<TrainerDetailPage />} />

              <Route path="schedules" element={<ScheduleListPage />} />
              <Route path="schedules/calendar" element={<ScheduleCalendarPage />} />

              <Route path="attendance" element={<AttendancePage />} />
              <Route path="check-in" element={<CheckInPage />} />

              <Route path="settings" element={<Placeholder title="Settings" />} />
            </Route>
          </Route>

          <Route path="*" element={<Placeholder title="404 — Not Found" />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
