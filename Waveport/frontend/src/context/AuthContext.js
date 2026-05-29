import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('waveport_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      fetchUser();
    } else {
      setLoading(false);
    }
  }, [token]);

  const fetchUser = async () => {
    try {
      const { data } = await axios.get('/api/auth/me');
      if (data.success) setUser(data.user);
    } catch {
      logout();
    } finally {
      setLoading(false);
    }
  };

  // FIX: axios throws on non-2xx responses, so errors come through catch,
  // not through data.success check. We must read err.response.data.message.
  // The old code: throw new Error(data.message) never ran for 4xx/5xx responses.
  const login = async (credentials, role) => {
    const endpoint = role === 'admin' ? '/api/auth/admin-login' : '/api/auth/login';
    // Let axios throw naturally — caller's catch block will handle it.
    // We pass role in body so backend can give a helpful mismatch message.
    const { data } = await axios.post(endpoint, { ...credentials, role });
    if (data.success) {
      localStorage.setItem('waveport_token', data.token);
      setToken(data.token);
      setUser(data.user);
      axios.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
      return data;
    }
    // This handles the rare case where server returns 200 but success:false
    throw new Error(data.message || 'Login failed');
  };

  const logout = () => {
    localStorage.removeItem('waveport_token');
    localStorage.removeItem('waveport_cart');
    setToken(null);
    setUser(null);
    delete axios.defaults.headers.common['Authorization'];
    toast.success('Logged out successfully');
  };

  const updateUser = (updatedUser) => setUser(prev => ({ ...prev, ...updatedUser }));

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, updateUser, fetchUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
