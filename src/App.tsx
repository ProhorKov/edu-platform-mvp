import { Navigate, Route, Routes } from 'react-router-dom';
import { ReactElement } from 'react';
import { AppLayout } from './layouts/AppLayout';
import { AdminCatalogPage } from './pages/AdminCatalogPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AdminUsersPage } from './pages/AdminUsersPage';
import { CatalogPage } from './pages/CatalogPage';
import { CoursePage } from './pages/CoursePage';
import { HomePage } from './pages/HomePage';
import { LearnCoursePage } from './pages/LearnCoursePage';
import { LoginPage } from './pages/LoginPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { ProgressPage } from './pages/ProgressPage';
import { RegisterPage } from './pages/RegisterPage';
import { StudentDashboardPage } from './pages/StudentDashboardPage';
import { TeacherAnalyticsPage } from './pages/TeacherAnalyticsPage';
import { TeacherCourseManagePage } from './pages/TeacherCourseManagePage';
import { TeacherDashboardPage } from './pages/TeacherDashboardPage';
import { TeacherReviewsPage } from './pages/TeacherReviewsPage';
import { useApp } from './services/appContext';
import { Role } from './types';

function RequireRole({ role, children }: { role: Exclude<Role, 'guest'>; children: ReactElement }) {
  const { currentUser } = useApp();
  if (!currentUser) return <Navigate to="/login" replace />;
  if (currentUser.role !== role) return <Navigate to="/" replace />;
  return children;
}

export function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/catalog" element={<CatalogPage />} />
        <Route path="/courses/:courseId" element={<CoursePage />} />
        <Route path="/student" element={<RequireRole role="student"><StudentDashboardPage /></RequireRole>} />
        <Route path="/learn/:courseId" element={<RequireRole role="student"><LearnCoursePage /></RequireRole>} />
        <Route path="/progress" element={<ProgressPage />} />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/teacher" element={<RequireRole role="teacher"><TeacherDashboardPage /></RequireRole>} />
        <Route path="/teacher/courses/:courseId" element={<RequireRole role="teacher"><TeacherCourseManagePage /></RequireRole>} />
        <Route path="/teacher/reviews" element={<RequireRole role="teacher"><TeacherReviewsPage /></RequireRole>} />
        <Route path="/teacher/analytics" element={<RequireRole role="teacher"><TeacherAnalyticsPage /></RequireRole>} />
        <Route path="/admin" element={<RequireRole role="admin"><AdminDashboardPage /></RequireRole>} />
        <Route path="/admin/users" element={<RequireRole role="admin"><AdminUsersPage /></RequireRole>} />
        <Route path="/admin/catalog" element={<RequireRole role="admin"><AdminCatalogPage /></RequireRole>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
