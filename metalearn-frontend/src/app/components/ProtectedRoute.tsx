import { Navigate, useLocation } from 'react-router';
import { useAuth } from '../context/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: 'user' | 'instructor';
}

export function ProtectedRoute({ children, requiredRole }: ProtectedRouteProps) {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Still loading session from localStorage — show nothing to avoid flash
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
      </div>
    );
  }

  // Not logged in at all → go to login
  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  // Logged in but wrong role
  if (requiredRole && user.role !== requiredRole) {
    // Instructor trying to access student-only pages → back to dashboard
    if (user.role === 'instructor') {
      return <Navigate to="/instructor/dashboard" replace />;
    }
    // Student trying to access instructor pages → back to home
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}