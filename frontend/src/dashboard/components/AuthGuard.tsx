import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Login } from '../pages/Login';
import { getDashboardRoute, isAgentOnly } from '../utils/roleUtils';

export const AuthGuard = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, isLoading, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate('/admin/login');
    } else if (!isLoading && isAuthenticated && user?.must_change_password) {
      // If password change is required and not already on change password page, redirect
      if (location.pathname !== '/admin/change-password') {
        navigate('/admin/change-password');
      }
    } else if (!isLoading && isAuthenticated && !user?.must_change_password) {
      // If agent tries to access admin dashboard root, redirect to agent dashboard
      if (isAgentOnly(user) && location.pathname === '/admin') {
        navigate('/admin/agent', { replace: true });
      }
      // If admin tries to access agent dashboard, redirect to admin dashboard
      else if (!isAgentOnly(user) && location.pathname === '/admin/agent') {
        navigate('/admin', { replace: true });
      }
    }
  }, [isAuthenticated, isLoading, user, navigate, location.pathname]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Login />;
  }

  // If password change is required and not on change password page, show loading while redirecting
  if (user?.must_change_password && location.pathname !== '/admin/change-password') {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Redirecting...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

