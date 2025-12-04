import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDashboardStats, useRecentActivity } from '../hooks/useDashboardStats';
import { StatCard } from '../components/StatCard';
import { ActivityFeed } from '../components/ActivityFeed';
import { useAuth } from '../hooks/useAuth';
import { isAgentOnly } from '../utils/roleUtils';

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: stats, isLoading, error } = useDashboardStats();
  const { data: activity, isLoading: activityLoading } = useRecentActivity();

  // Redirect agents to their specific dashboard
  useEffect(() => {
    if (user && isAgentOnly(user)) {
      navigate('/admin/agent', { replace: true });
    }
  }, [user, navigate]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50/30">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-gray-200 border-t-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-500 text-sm">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8 min-h-full bg-gradient-to-b from-gray-50 to-white">
      <div className="mb-8">
        <h1 className="text-4xl font-light text-gray-900 mb-3 tracking-tight">Dashboard</h1>
        <p className="text-gray-500 text-lg">Welcome back! Here's an overview of your operations.</p>
      </div>

      {error && (
        <div className="bg-yellow-50/50 border border-yellow-200/50 rounded-xl p-4">
          <p className="text-sm text-yellow-800">
            Unable to load some dashboard data. Please refresh the page or check your connection.
          </p>
        </div>
      )}

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Properties"
          value={stats?.properties.total || 0}
          subtitle={`${stats?.properties.available || 0} available for viewing`}
          trend={{
            value: stats?.properties.growth_percentage || 0,
            isPositive: (stats?.properties.growth_percentage || 0) > 0,
          }}
        />
        
        <StatCard
          title="Featured Properties"
          value={stats?.properties.featured || 0}
          subtitle="Highlighted listings"
        />
        
        <StatCard
          title="Total Contacts"
          value={stats?.contacts.total || 0}
          subtitle={`${stats?.contacts.pending_viewings || 0} pending viewings`}
        />
        
        <StatCard
          title="Monthly Revenue"
          value={`KSh ${(stats?.revenue.monthly_rentals || 0).toLocaleString()}`}
          subtitle="Rental income this month"
        />
      </div>

      {/* Additional Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          title="Properties This Month"
          value={stats?.properties.this_month || 0}
          subtitle="New listings added"
        />
        
        <StatCard
          title="Sold Properties"
          value={stats?.properties.sold || 0}
          subtitle="Completed sales"
        />
        
        <StatCard
          title="Active Agents"
          value={stats?.users.agents || 0}
          subtitle="Licensed professionals"
        />
      </div>

      {/* Recent Activity and Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ActivityFeed data={activity} />
        
        {/* Quick Actions */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h2 className="text-xl font-light text-gray-900 mb-6">Quick Actions</h2>
          <div className="space-y-2">
            <button
              onClick={() => navigate('/admin/properties/add')}
              className="w-full text-left p-4 border border-gray-100 rounded-xl hover:bg-blue-50 hover:border-blue-200 transition-all duration-200 group"
            >
              <div className="font-medium text-gray-900 group-hover:text-blue-700">Add New Property</div>
              <div className="text-sm text-gray-500 mt-1">Create a new property listing</div>
            </button>
            <button
              onClick={() => navigate('/admin/viewings')}
              className="w-full text-left p-4 border border-gray-100 rounded-xl hover:bg-blue-50 hover:border-blue-200 transition-all duration-200 group"
            >
              <div className="font-medium text-gray-900 group-hover:text-blue-700">View Pending Viewings</div>
              <div className="text-sm text-gray-500 mt-1">Manage viewing requests</div>
            </button>
            <button
              onClick={() => navigate('/admin/agents')}
              className="w-full text-left p-4 border border-gray-100 rounded-xl hover:bg-blue-50 hover:border-blue-200 transition-all duration-200 group"
            >
              <div className="font-medium text-gray-900 group-hover:text-blue-700">Manage Agents</div>
              <div className="text-sm text-gray-500 mt-1">View and edit agent profiles</div>
            </button>
            <button
              onClick={() => navigate('/admin/contacts')}
              className="w-full text-left p-4 border border-gray-100 rounded-xl hover:bg-blue-50 hover:border-blue-200 transition-all duration-200 group"
            >
              <div className="font-medium text-gray-900 group-hover:text-blue-700">View Contacts</div>
              <div className="text-sm text-gray-500 mt-1">Manage contact inquiries</div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

