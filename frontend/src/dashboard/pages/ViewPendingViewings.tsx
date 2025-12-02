import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Calendar, Clock, User, CheckCircle, XCircle, Search } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';

interface ViewingRequest {
  id: number;
  contact: {
    id: number;
    name: string;
    email: string;
    phone: string;
  };
  property: number;
  property_title: string;
  preferred_date: string;
  preferred_time: string;
  message: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  reference_number: string;
  created_at: string;
}

const fetchViewingRequests = async (status?: string): Promise<ViewingRequest[]> => {
  const url = new URL('http://localhost:8000/api/contacts/viewing-requests/');
  if (status) {
    url.searchParams.append('status', status);
  }
  const response = await fetch(url.toString(), {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
  });
  const data = await response.json();
  return Array.isArray(data) ? data : (data.results || []);
};

const updateViewingStatus = async (id: number, status: string) => {
  const response = await fetch(`http://localhost:8000/api/contacts/viewing-requests/${id}/`, {
    method: 'PATCH',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  if (!response.ok) throw new Error('Failed to update status');
  return response.json();
};

export const ViewPendingViewings: React.FC = () => {
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');
  const queryClient = useQueryClient();

  const { data: viewings, isLoading } = useQuery({
    queryKey: ['viewing-requests', statusFilter],
    queryFn: () => fetchViewingRequests(statusFilter || undefined),
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) => updateViewingStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['viewing-requests'] });
      toast.success('Viewing status updated successfully');
    },
    onError: () => {
      toast.error('Failed to update viewing status');
    },
  });

  const handleStatusChange = (id: number, newStatus: string) => {
    updateStatusMutation.mutate({ id, status: newStatus });
  };

  const filteredViewings = viewings?.filter((viewing) => {
    if (!searchTerm) return true;
    const search = searchTerm.toLowerCase();
    return (
      viewing.contact.name.toLowerCase().includes(search) ||
      viewing.contact.email.toLowerCase().includes(search) ||
      viewing.property_title.toLowerCase().includes(search) ||
      viewing.reference_number.toLowerCase().includes(search)
    );
  }) || [];

  const getStatusBadge = (status: string) => {
    const variants: Record<string, string> = {
      pending: 'bg-yellow-100 text-yellow-800',
      confirmed: 'bg-blue-100 text-blue-800',
      completed: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
    };
    return (
      <Badge className={variants[status] || 'bg-gray-100 text-gray-800'}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Viewing Requests</h1>
        <p className="text-gray-600">Manage property viewing requests from potential clients</p>
      </div>

      {/* Filters and Search */}
      <div className="bg-white rounded-lg shadow p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              placeholder="Search by name, email, property, or reference..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={statusFilter || "all"} onValueChange={(value) => setStatusFilter(value === "all" ? "" : value)}>
            <SelectTrigger>
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="confirmed">Confirmed</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Viewing Requests List */}
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : filteredViewings.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">No viewing requests found</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredViewings.map((viewing) => (
            <div key={viewing.id} className="bg-white rounded-lg shadow p-6">
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                <div className="flex-1 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{viewing.property_title}</h3>
                      <p className="text-sm text-gray-500">Reference: {viewing.reference_number}</p>
                    </div>
                    {getStatusBadge(viewing.status)}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center gap-2 text-sm">
                      <User className="w-4 h-4 text-gray-400" />
                      <div>
                        <p className="font-medium">{viewing.contact.name}</p>
                        <p className="text-gray-500">{viewing.contact.email}</p>
                        {viewing.contact.phone && (
                          <p className="text-gray-500">{viewing.contact.phone}</p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <div>
                        <p className="font-medium">
                          {new Date(viewing.preferred_date).toLocaleDateString()}
                        </p>
                        <p className="text-gray-500 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {viewing.preferred_time}
                        </p>
                      </div>
                    </div>
                  </div>

                  {viewing.message && (
                    <div className="bg-gray-50 rounded p-3">
                      <p className="text-sm text-gray-700">{viewing.message}</p>
                    </div>
                  )}

                  <p className="text-xs text-gray-400">
                    Requested: {new Date(viewing.created_at).toLocaleString()}
                  </p>
                </div>

                <div className="flex flex-col gap-2 md:w-48">
                  {viewing.status === 'pending' && (
                    <>
                      <Button
                        size="sm"
                        onClick={() => handleStatusChange(viewing.id, 'confirmed')}
                        className="w-full bg-blue-600 hover:bg-blue-700"
                      >
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Confirm
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleStatusChange(viewing.id, 'cancelled')}
                        className="w-full"
                      >
                        <XCircle className="w-4 h-4 mr-2" />
                        Cancel
                      </Button>
                    </>
                  )}
                  {viewing.status === 'confirmed' && (
                    <Button
                      size="sm"
                      onClick={() => handleStatusChange(viewing.id, 'completed')}
                      className="w-full bg-green-600 hover:bg-green-700"
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Mark Complete
                    </Button>
                  )}
                  {viewing.status === 'completed' && (
                    <p className="text-sm text-green-600 font-medium text-center">Completed</p>
                  )}
                  {viewing.status === 'cancelled' && (
                    <p className="text-sm text-red-600 font-medium text-center">Cancelled</p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

