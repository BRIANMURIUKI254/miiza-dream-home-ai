const API_BASE_URL = 'http://localhost:8000/api/dashboard';

// Helper function for API calls
const apiCall = async (endpoint: string) => {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: 'GET',
    credentials: 'include', // For session-based auth
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    // Don't throw for 403/401 - let the component handle it
    if (response.status === 403 || response.status === 401) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || 'Authentication required');
    }
    throw new Error(`API error: ${response.statusText}`);
  }

  return response.json();
};

export const dashboardApi = {
  login: async (username: string, password: string) => {
    const response = await fetch(`${API_BASE_URL}/login/`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username, password }),
    });
    return response.json();
  },
  logout: async () => {
    const response = await fetch(`${API_BASE_URL}/logout/`, {
      method: 'POST',
      credentials: 'include',
    });
    return response.json();
  },
  getCurrentUser: () => apiCall('/user/'),
  getStats: () => apiCall('/stats/'),
  getAnalytics: () => apiCall('/analytics/'),
  getRecentActivity: () => apiCall('/activity/'),
  getTopPerformers: () => apiCall('/top-performers/'),
  createProperty: async (formData: FormData) => {
    const response = await fetch(`${API_BASE_URL}/properties/create/`, {
      method: 'POST',
      credentials: 'include',
      body: formData,
    });
    return response.json();
  },
};

