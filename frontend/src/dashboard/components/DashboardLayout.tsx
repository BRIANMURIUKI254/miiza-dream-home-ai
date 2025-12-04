import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, BarChart3, Building2, Users, LogOut, Home, User, FileText, Briefcase, Newspaper, Scale, HelpCircle, MessageSquare, BookOpen, Megaphone, Image, Calendar } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { isAdmin, isAgentOnly } from '../utils/roleUtils';

export const DashboardLayout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  // Base navigation items available to all users
  const baseNavItems = [
    { path: '/admin', label: 'Overview', icon: LayoutDashboard, roles: ['all'] },
    { path: '/admin/properties', label: 'Properties', icon: Building2, roles: ['all'] },
    { path: '/admin/viewings', label: 'Viewings', icon: LayoutDashboard, roles: ['all'] },
    { path: '/admin/contacts', label: 'Contacts', icon: Users, roles: ['all'] },
  ];

  // Admin-only navigation items
  const adminNavItems = [
    { path: '/admin/analytics', label: 'Analytics', icon: BarChart3, roles: ['admin'] },
    { path: '/admin/users', label: 'Users', icon: Users, roles: ['admin'] },
    { path: '/admin/agents', label: 'Agents', icon: Users, roles: ['admin'] },
  ];

  // Content management navigation items (admin only)
  const contentNavItems = [
    { path: '/admin/careers', label: 'Careers', icon: Briefcase, roles: ['admin'] },
    { path: '/admin/articles', label: 'Article & News', icon: Newspaper, roles: ['admin'] },
    { path: '/admin/legal', label: 'Legal Notice', icon: Scale, roles: ['admin'] },
  ];

  // Company section navigation items (admin only)
  const companyNavItems = [
    { path: '/admin/announcements', label: 'Announcements', icon: Megaphone, roles: ['admin'] },
    { path: '/admin/testimonials', label: 'Testimonials', icon: MessageSquare, roles: ['admin'] },
    { path: '/admin/hero-images', label: 'Hero Images', icon: Image, roles: ['admin'] },
    { path: '/admin/events', label: 'Events', icon: Calendar, roles: ['admin'] },
  ];

  // Filter navigation items based on user role
  const getNavItems = () => {
    const isUserAdmin = isAdmin(user);
    const isUserAgentOnly = isAgentOnly(user);

    let items = baseNavItems.filter(item => item.roles.includes('all'));

    if (isUserAdmin) {
      items = [...items, ...adminNavItems, ...contentNavItems, ...companyNavItems];
    }

    if (isUserAgentOnly) {
      // For agents, update the overview path to point to agent dashboard
      items = items.map(item => 
        item.path === '/admin' && item.label === 'Overview' 
          ? { ...item, path: '/admin/agent' }
          : item
      );
    }

    return items;
  };

  const navItems = getNavItems();

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  // Group navigation items for better organization
  const groupedNavItems = () => {
    const isUserAdmin = isAdmin(user);
    const isUserAgentOnly = isAgentOnly(user);
    
    const groups: { title?: string; items: typeof baseNavItems }[] = [];
    
    // Main navigation group
    groups.push({
      items: baseNavItems.filter(item => item.roles.includes('all'))
    });
    
    if (isUserAdmin) {
      // Analytics & Management group
      groups.push({
        title: 'Analytics & Management',
        items: adminNavItems
      });
      
      // Content Management group
      groups.push({
        title: 'Content Management',
        items: contentNavItems
      });
      
      // Company group
      groups.push({
        title: 'Company',
        items: companyNavItems
      });
    }
    
    return groups;
  };

  const navGroups = groupedNavItems();

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Sticky Sidebar */}
      <aside className="w-64 bg-white shadow-xl flex flex-col fixed left-0 top-0 bottom-0 z-10">
        {/* Header */}
        <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-blue-600 to-blue-700">
          <h1 className="text-2xl font-bold text-white">MiiZA {isAdmin(user) ? 'Admin' : 'Agent'}</h1>
          <p className="text-sm text-blue-100 mt-1">{isAdmin(user) ? 'Dashboard' : 'Agent Portal'}</p>
        </div>
        
        {/* Navigation - Scrollable */}
        <nav className="flex-1 overflow-y-auto py-4">
          {navGroups.map((group, groupIndex) => (
            <div key={groupIndex} className="mb-6">
              {group.title && (
                <div className="px-6 mb-2">
                  <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    {group.title}
                  </h3>
                </div>
              )}
              <div className="space-y-1">
                {group.items.map((item) => {
            const Icon = item.icon;
                  const isActive = location.pathname === item.path || 
                    (item.path !== '/admin' && location.pathname.startsWith(item.path));
            return (
              <Link
                key={item.path}
                to={item.path}
                      className={`flex items-center px-6 py-2.5 mx-2 rounded-lg transition-all duration-200 ${
                  isActive
                          ? 'bg-blue-50 text-blue-700 font-semibold shadow-sm'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                      <Icon className={`mr-3 w-5 h-5 flex-shrink-0 ${isActive ? 'text-blue-600' : 'text-gray-500'}`} />
                      <span className="text-sm">{item.label}</span>
              </Link>
            );
          })}
              </div>
            </div>
          ))}
        </nav>
        
        {/* Footer - User Info & Actions */}
        <div className="p-4 border-t border-gray-200 bg-gray-50 space-y-2">
          {user && (
            <div className="px-4 py-3 mb-2 bg-white rounded-lg border border-gray-200">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                  <User className="w-5 h-5 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 truncate text-sm">
                    {user.first_name && user.last_name
                      ? `${user.first_name} ${user.last_name}`
                      : user.username}
                  </p>
                  <p className="text-xs text-gray-500 truncate">{user.email}</p>
                </div>
              </div>
            </div>
          )}
          <Link
            to="/"
            className="flex items-center px-4 py-2.5 text-gray-700 hover:bg-white rounded-lg transition-colors text-sm font-medium border border-gray-200"
          >
            <Home className="mr-3 w-4 h-4" />
            Back to Site
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center px-4 py-2.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors text-sm font-medium border border-red-200"
          >
            <LogOut className="mr-3 w-4 h-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64 overflow-y-auto bg-gray-50">
        <Outlet />
      </main>
    </div>
  );
};

