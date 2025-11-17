const API_URL = 'http://localhost:3000';

// Servicio de autenticación
export const authService = {
  login: async (email, password) => {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Error en el login');
    }
    
    const data = await response.json();
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    return data;
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getToken: () => localStorage.getItem('token'),
  
  getUser: () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  isAuthenticated: () => !!localStorage.getItem('token')
};

// Helper para hacer peticiones autenticadas
const fetchWithAuth = async (url, options = {}) => {
  const token = authService.getToken();
  
  const response = await fetch(`${API_URL}${url}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      ...options.headers
    }
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Error en la petición');
  }

  return response.json();
};

// Servicio de usuarios
export const userService = {
  list: () => fetchWithAuth('/users/users'),
  
  create: (userData) => fetchWithAuth('/users', {
    method: 'POST',
    body: JSON.stringify(userData)
  })
};

// Servicio de pacientes
export const patientService = {
  list: () => fetchWithAuth('/patients'),
  
  create: (patientData) => fetchWithAuth('/patients', {
    method: 'POST',
    body: JSON.stringify(patientData)
  }),
  
  update: (id, patientData) => fetchWithAuth(`/patients/${id}`, {
    method: 'PUT',
    body: JSON.stringify(patientData)
  }),
  
  delete: (id) => fetchWithAuth(`/patients/${id}`, {
    method: 'DELETE'
  })
};

// Servicio de citas
export const appointmentService = {
  list: (filters = {}) => {
    const params = new URLSearchParams(filters);
    return fetchWithAuth(`/appointments?${params}`);
  },
  
  create: (appointmentData) => fetchWithAuth('/appointments', {
    method: 'POST',
    body: JSON.stringify(appointmentData)
  }),
  
  updateStatus: (id, estado) => fetchWithAuth(`/appointments/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ estado })
  })
};
