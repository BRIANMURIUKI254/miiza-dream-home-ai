import { User } from '../hooks/useAuth';

/**
 * Get the appropriate dashboard route based on user role
 */
export const getDashboardRoute = (user: User | null): string => {
  if (!user) {
    return '/admin/login';
  }

  // If user is an agent (and not staff/admin), redirect to agent dashboard
  if (user.is_agent && !user.is_staff && !user.is_superuser) {
    return '/admin/agent';
  }

  // For staff and superusers, go to admin dashboard
  return '/admin';
};

/**
 * Check if user has admin privileges
 */
export const isAdmin = (user: User | null): boolean => {
  return user?.is_staff === true || user?.is_superuser === true;
};

/**
 * Check if user is an agent only (not admin)
 */
export const isAgentOnly = (user: User | null): boolean => {
  return user?.is_agent === true && !isAdmin(user);
};

