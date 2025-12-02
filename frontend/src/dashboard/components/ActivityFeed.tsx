import React from 'react';
import { Building2, Mail, Calendar } from 'lucide-react';

interface ActivityData {
  properties?: Array<{
    id: number;
    title: string;
    city: string;
    status: string;
    created_at: string;
  }>;
  contacts?: Array<{
    id: number;
    name: string;
    email: string;
    subject: string;
    created_at: string;
  }>;
  viewings?: Array<{
    id: number;
    property_title: string;
    preferred_date: string | null;
    status: string;
    created_at: string;
  }>;
}

interface ActivityFeedProps {
  data?: ActivityData;
}

export const ActivityFeed: React.FC<ActivityFeedProps> = ({ data }) => {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-bold mb-4">Recent Activity</h2>
      <div className="space-y-4 max-h-96 overflow-y-auto">
        {/* Properties */}
        {data?.properties?.map((property) => (
          <div key={`prop-${property.id}`} className="flex items-start gap-3 p-3 border rounded-lg hover:bg-gray-50">
            <Building2 className="w-5 h-5 text-blue-600 mt-1 flex-shrink-0" />
            <div className="flex-1">
              <p className="font-semibold text-gray-900">{property.title}</p>
              <p className="text-sm text-gray-600">{property.city} • {property.status}</p>
              <p className="text-xs text-gray-500 mt-1">{formatDate(property.created_at)}</p>
            </div>
          </div>
        ))}

        {/* Contacts */}
        {data?.contacts?.map((contact) => (
          <div key={`contact-${contact.id}`} className="flex items-start gap-3 p-3 border rounded-lg hover:bg-gray-50">
            <Mail className="w-5 h-5 text-green-600 mt-1 flex-shrink-0" />
            <div className="flex-1">
              <p className="font-semibold text-gray-900">{contact.name}</p>
              <p className="text-sm text-gray-600">{contact.email} • {contact.subject}</p>
              <p className="text-xs text-gray-500 mt-1">{formatDate(contact.created_at)}</p>
            </div>
          </div>
        ))}

        {/* Viewings */}
        {data?.viewings?.map((viewing) => (
          <div key={`viewing-${viewing.id}`} className="flex items-start gap-3 p-3 border rounded-lg hover:bg-gray-50">
            <Calendar className="w-5 h-5 text-purple-600 mt-1 flex-shrink-0" />
            <div className="flex-1">
              <p className="font-semibold text-gray-900">{viewing.property_title}</p>
              <p className="text-sm text-gray-600">
                {viewing.preferred_date ? `Viewing: ${viewing.preferred_date}` : 'No date set'} • {viewing.status}
              </p>
              <p className="text-xs text-gray-500 mt-1">{formatDate(viewing.created_at)}</p>
            </div>
          </div>
        ))}

        {(!data?.properties?.length && !data?.contacts?.length && !data?.viewings?.length) && (
          <p className="text-gray-500 text-center py-8">No recent activity</p>
        )}
      </div>
    </div>
  );
};

