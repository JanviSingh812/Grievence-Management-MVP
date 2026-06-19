const API_BASE = 'http://localhost:5000';

async function apiRequest(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const config = {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  };

  try {
    const response = await fetch(url, config);
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `HTTP ${response.status}`);
    }

    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      return await response.json();
    }
    return response;
  } catch (err) {
    console.error(`API Error [${endpoint}]:`, err);
    throw err;
  }
}

export const api = {
  // Grievances
  getGrievances: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiRequest(`/api/grievances?${query}`);
  },
  getGrievance: (id) => apiRequest(`/api/grievances/${id}`),
  createGrievance: (data) => apiRequest('/api/grievances', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  updateStatus: (id, data) => apiRequest(`/api/grievances/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  }),

  // Analytics
  getAnalytics: () => apiRequest('/api/analytics'),
  getTrends: (days = 14) => apiRequest(`/api/analytics/trends?days=${days}`),

  // Transparency
  lookupGrievance: (id) => apiRequest(`/api/transparency/${id}`),
  getResolvedFeed: () => apiRequest('/api/transparency/feed/resolved'),

  // Notifications
  getNotifications: () => apiRequest('/api/notifications'),
  markRead: (id) => apiRequest(`/api/notifications/${id}/read`, { method: 'PATCH' }),
  markAllRead: () => apiRequest('/api/notifications/read-all', { method: 'PATCH' }),

  // Stats
  getOverviewStats: () => apiRequest('/api/stats/overview'),

  // Reports
  generatePDF: async (data) => {
    const response = await fetch(`${API_BASE}/api/reports/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('PDF generation failed');
    return response.blob();
  },
  downloadCSV: () => `${API_BASE}/api/reports/csv`,
};

export default api;
