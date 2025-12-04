import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDashboardStats, useRecentActivity } from '../hooks/useDashboardStats';
import { StatCard } from '../components/StatCard';
import { ActivityFeed } from '../components/ActivityFeed';
import { Home, TrendingUp, Users, DollarSign, Building2, Calendar, AlertCircle } from 'lucide-react';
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
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-6 min-h-full">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard Overview</h1>
        <p className="text-gray-600">Welcome back! Here's what's happening today.</p>
      </div>

      {error && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <p className="text-sm text-yellow-800">
              Unable to load some dashboard data. Please refresh the page or check your connection.
            </p>
          </div>
        </div>
      )}

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Properties"
          value={stats?.properties.total || 0}
          subtitle={`${stats?.properties.available || 0} Available`}
          icon={<Building2 />}
          gradient="from-blue-500 to-purple-600"
          trend={{
            value: stats?.properties.growth_percentage || 0,
            isPositive: (stats?.properties.growth_percentage || 0) > 0,
          }}
        />
        
        <StatCard
          title="Featured Properties"
          value={stats?.properties.featured || 0}
          subtitle="Highlighted Listings"
          icon={<TrendingUp />}
          gradient="from-pink-500 to-rose-600"
        />
        
        <StatCard
          title="Total Contacts"
          value={stats?.contacts.total || 0}
          subtitle={`${stats?.contacts.pending_viewings || 0} Pending Viewings`}
          icon={<Users />}
          gradient="from-cyan-500 to-blue-600"
        />
        
        <StatCard
          title="Monthly Revenue"
          value={`KSh ${(stats?.revenue.monthly_rentals || 0).toLocaleString()}`}
          subtitle="Rental Income"
          icon={<DollarSign />}
          gradient="from-green-500 to-emerald-600"
        />
      </div>

      {/* Additional Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          title="Properties This Month"
          value={stats?.properties.this_month || 0}
          subtitle="New Listings"
          icon={<Calendar />}
          gradient="from-orange-500 to-red-600"
        />
        
        <StatCard
          title="Sold Properties"
          value={stats?.properties.sold || 0}
          subtitle="Completed Sales"
          icon={<TrendingUp />}
          gradient="from-indigo-500 to-purple-600"
        />
        
        <StatCard
          title="Active Agents"
          value={stats?.users.agents || 0}
          subtitle="Licensed Professionals"
          icon={<Users />}
          gradient="from-teal-500 to-cyan-600"
        />
      </div>

      {/* Recent Activity and Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ActivityFeed data={activity} />
        
        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <button
              onClick={() => navigate('/admin/properties/add')}
              className="w-full text-left p-4 border rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-3"
            >
              <Home className="text-blue-600" />
              <div>
                <div className="font-semibold">Add New Property</div>
                <div className="text-sm text-gray-500">Create a new property listing</div>
              </div>
            </button>
            <button
              onClick={() => navigate('/admin/viewings')}
              className="w-full text-left p-4 border rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-3"
            >
              <Calendar className="text-green-600" />
              <div>
                <div className="font-semibold">View Pending Viewings</div>
                <div className="text-sm text-gray-500">Manage viewing requests</div>
              </div>
            </button>
            <button
              onClick={() => navigate('/admin/agents')}
              className="w-full text-left p-4 border rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-3"
            >
              <Users className="text-purple-600" />
              <div>
                <div className="font-semibold">Manage Agents</div>
                <div className="text-sm text-gray-500">View and edit agent profiles</div>
              </div>
            </button>
            <button
              onClick={() => navigate('/admin/contacts')}
              className="w-full text-left p-4 border rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-3"
            >
              <Users className="text-orange-600" />
              <div>
                <div className="font-semibold">View Contacts</div>
                <div className="text-sm text-gray-500">Manage contact inquiries</div>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

