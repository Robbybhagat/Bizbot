import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../utils/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [business, setBusiness] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  // Load user profile on startup if token exists
  useEffect(() => {
    const loadUser = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      
      try {
        const response = await api.get('/auth/me');
        if (response.data.success) {
          setUser(response.data.user);
          setBusiness(response.data.business);
        } else {
          logout();
        }
      } catch (err) {
        console.error('Error loading user session:', err);
        logout();
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, [token]);

  // Register user + business
  const register = async (name, email, password, businessName, businessType) => {
    try {
      const response = await api.post('/auth/register', {
        name,
        email,
        password,
        businessName,
        businessType,
      });

      if (response.data.success) {
        localStorage.setItem('token', response.data.token);
        setToken(response.data.token);
        setUser(response.data.user);
        setBusiness(response.data.business);
      }
      return response.data;
    } catch (err) {
      throw err.response?.data?.message || 'Registration failed';
    }
  };

  // Login user
  const login = async (email, password) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      if (response.data.success) {
        localStorage.setItem('token', response.data.token);
        setToken(response.data.token);
        setUser(response.data.user);
        setBusiness(response.data.business);
      }
      return response.data;
    } catch (err) {
      throw err.response?.data?.message || 'Login failed';
    }
  };

  // Logout user
  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setBusiness(null);
  };

  // Update business profile locally
  const updateBusinessState = (updatedBusiness) => {
    setBusiness(updatedBusiness);
  };

  const value = {
    user,
    business,
    token,
    loading,
    login,
    register,
    logout,
    updateBusinessState,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
