const BASE_URL = 'http://localhost:5000/api';

// Helper to make API requests with Authorization header
const request = async (endpoint: string, options: RequestInit = {}) => {
  const token = localStorage.getItem('token');
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errBody = await response.json().catch(() => ({}));
    throw new Error(errBody.message || `API error: ${response.status}`);
  }

  return await response.json();
};

export const authAPI = {
  login: async (credentials: any) => {
    return await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials)
    });
  },
  register: async (data: any) => {
    return await request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },
  googleLogin: async (data: any) => {
    return await request('/auth/google', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },
  getMe: async () => {
    return await request('/auth/me');
  },
  forgotPassword: async (email: string) => {
    return await request('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email })
    });
  },
  resetPassword: async (payload: any) => {
    return await request('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  }
};

export const tripAPI = {
  create: async (data: any) => {
    return await request('/trips', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },
  getAll: async () => {
    return await request('/trips');
  },
  getById: async (id: string) => {
    return await request(`/trips/${id}`);
  },
  update: async (id: string, updatePayload: any) => {
    return await request(`/trips/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updatePayload)
    });
  },
  delete: async (id: string) => {
    return await request(`/trips/${id}`, {
      method: 'DELETE'
    });
  }
};

export const expenseAPI = {
  getByTrip: async (tripId: string) => {
    return await request(`/expenses/${tripId}`);
  },
  create: async (data: any) => {
    return await request('/expenses', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },
  delete: async (id: string, tripId: string) => {
    return await request(`/expenses/${id}`, {
      method: 'DELETE'
    });
  }
};

export const collabAPI = {
  share: async (data: any) => {
    return await request('/collaboration/share', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },
  getByTrip: async (tripId: string) => {
    return await request(`/collaboration/share/${tripId}`);
  },
  remove: async (id: string, tripId: string) => {
    return await request(`/collaboration/share/${id}`, {
      method: 'DELETE'
    });
  },
  getPendingInvites: async () => {
    return await request('/collaboration/invitations');
  },
  acceptInvite: async (tripId: string) => {
    return await request('/collaboration/accept', {
      method: 'POST',
      body: JSON.stringify({ tripId })
    });
  },
  declineInvite: async (tripId: string) => {
    return await request('/collaboration/decline', {
      method: 'POST',
      body: JSON.stringify({ tripId })
    });
  },
  getChat: async (tripId: string) => {
    return await request(`/collaboration/chat/${tripId}`);
  }
};

export const externalAPI = {
  getWeather: async (destination: string) => {
    return await request(`/external/weather?destination=${encodeURIComponent(destination)}`);
  },
  getCurrency: async (from: string, to: string, amount: number = 1) => {
    return await request(`/external/currency?from=${from}&to=${to}&amount=${amount}`);
  },
  getHotels: async (destination: string, budget?: number) => {
    return await request(`/external/hotels?destination=${encodeURIComponent(destination)}${budget ? `&budget=${budget}` : ''}`);
  },
  getRestaurants: async (destination: string) => {
    return await request(`/external/restaurants?destination=${encodeURIComponent(destination)}`);
  },
  getActivities: async (destination: string, category?: string) => {
    return await request(`/external/activities?destination=${encodeURIComponent(destination)}${category ? `&category=${category}` : ''}`);
  }
};

export const pdfAPI = {
  downloadPdf: async (tripId: string, destination: string) => {
    const token = localStorage.getItem('token');
    const response = await fetch(`${BASE_URL}/export/pdf`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      body: JSON.stringify({ tripId })
    });
    
    if (!response.ok) {
      throw new Error("PDF download request failed");
    }
    
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `itinerary_${destination.replace(/\s+/g, '_')}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  },
  sendEmailPdf: async (tripId: string) => {
    return await request('/export/email', {
      method: 'POST',
      body: JSON.stringify({ tripId })
    });
  }
};

export const adminAPI = {
  getUsers: async () => {
    return await request('/admin/users');
  },
  deleteUser: async (id: string) => {
    return await request(`/admin/users/${id}`, {
      method: 'DELETE'
    });
  },
  getAnalytics: async () => {
    return await request('/admin/analytics');
  },
  getTrips: async () => {
    return await request('/admin/trips');
  },
  updateTrip: async (id: string, trip: any) => {
    return await request(`/admin/trips/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ trip })
    });
  },
  deleteTrip: async (id: string) => {
    return await request(`/admin/trips/${id}`, {
      method: 'DELETE'
    });
  }
};
