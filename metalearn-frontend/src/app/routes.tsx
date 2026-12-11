import { createBrowserRouter, Navigate } from 'react-router';
import { HomePage } from './pages/HomePage';
import { CoursesPage } from './pages/CoursesPage';
import { CourseDetailPage } from './pages/CourseDetailPage';
import { MyLearningPage } from './pages/MyLearningPage';
import { InstructorsPage } from './pages/InstructorsPage';
import { AboutPage } from './pages/AboutPage';
import { InstructorDashboard } from './pages/InstructorDashboard';
import { CourseAnalytics } from './pages/CourseAnalytics';
import { CreateCourse } from './pages/CreateCourse';
import { InstructorStudents } from './pages/InstructorStudents';
import { InstructorAnalytics } from './pages/InstructorAnalytics';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { AuthCallbackPage } from './pages/AuthCallbackPage';
import { CartPage } from './pages/CartPage';
import { WishlistPage } from './pages/WishlistPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { InstructorNotifications } from './pages/InstructorNotifications';
import { Layout } from './components/Layout';
import { InstructorLayout } from './components/InstructorLayout';
import { ProtectedRoute } from './components/ProtectedRoute';

export const router = createBrowserRouter([
  { path: '/login', Component: LoginPage },
  { path: '/register', Component: RegisterPage },
  { path: '/auth/callback', Component: AuthCallbackPage },

  {
    path: '/',
    Component: Layout,
    children: [
      { index: true, element: <ProtectedRoute requiredRole="user"><HomePage /></ProtectedRoute> },
      { path: 'courses', element: <ProtectedRoute requiredRole="user"><CoursesPage /></ProtectedRoute> },
      { path: 'courses/:courseId', element: <ProtectedRoute requiredRole="user"><CourseDetailPage /></ProtectedRoute> },
      { path: 'my-learning', element: <ProtectedRoute requiredRole="user"><MyLearningPage /></ProtectedRoute> },
      { path: 'cart', element: <ProtectedRoute requiredRole="user"><CartPage /></ProtectedRoute> },
      { path: 'wishlist', element: <ProtectedRoute requiredRole="user"><WishlistPage /></ProtectedRoute> },
      { path: 'notifications', element: <ProtectedRoute requiredRole="user"><NotificationsPage /></ProtectedRoute> },
      { path: 'instructors', element: <ProtectedRoute requiredRole="user"><InstructorsPage /></ProtectedRoute> },
      { path: 'about', element: <ProtectedRoute requiredRole="user"><AboutPage /></ProtectedRoute> },
    ],
  },

  {
    path: '/instructor',
    Component: InstructorLayout,
    children: [
      { index: true, element: <ProtectedRoute requiredRole="instructor"><InstructorDashboard /></ProtectedRoute> },
      { path: 'dashboard', element: <ProtectedRoute requiredRole="instructor"><InstructorDashboard /></ProtectedRoute> },
      { path: 'create-course', element: <ProtectedRoute requiredRole="instructor"><CreateCourse /></ProtectedRoute> },
      { path: 'students', element: <ProtectedRoute requiredRole="instructor"><InstructorStudents /></ProtectedRoute> },
      { path: 'analytics', element: <ProtectedRoute requiredRole="instructor"><InstructorAnalytics /></ProtectedRoute> },
      { path: 'notifications', element: <ProtectedRoute requiredRole="instructor"><InstructorNotifications /></ProtectedRoute> },
      { path: 'courses/:courseId/analytics', element: <ProtectedRoute requiredRole="instructor"><CourseAnalytics /></ProtectedRoute> },
      { path: 'courses/:courseId/edit', element: <ProtectedRoute requiredRole="instructor"><CreateCourse /></ProtectedRoute> },
    ],
  },

  { path: '*', element: <Navigate to="/login" replace /> },
]);