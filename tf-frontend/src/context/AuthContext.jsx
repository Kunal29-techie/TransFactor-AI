import React, { createContext, useContext, useState, useEffect } from 'react';
import { API_BASE_URL } from '../config';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialize saved session from localStorage on startup
  useEffect(() => {
    try {
      const savedToken = localStorage.getItem('transfactor_token');
      const savedUser = localStorage.getItem('transfactor_user');

      if (savedToken && savedUser) {
        setToken(savedToken);
        setUser(JSON.parse(savedUser));
      }
    } catch (err) {
      console.error('[Auth] Failed to restore session:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Login handler
  const login = async (email, password, remember = true) => {
    const res = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.detail || 'Failed to sign in. Please verify your credentials.');
    }

    const data = await res.json();
    setToken(data.token);
    setUser(data.user);

    if (remember) {
      localStorage.setItem('transfactor_token', data.token);
      localStorage.setItem('transfactor_user', JSON.stringify(data.user));
    }
    return data.user;
  };

  // Register handler
  const register = async (email, password, fullName = '', institution = '', remember = true) => {
    const res = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email,
        password,
        full_name: fullName,
        institution
      })
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.detail || 'Registration failed.');
    }

    const data = await res.json();
    setToken(data.token);
    setUser(data.user);

    if (remember) {
      localStorage.setItem('transfactor_token', data.token);
      localStorage.setItem('transfactor_user', JSON.stringify(data.user));
    }
    return data.user;
  };

  // Logout handler
  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('transfactor_token');
    localStorage.removeItem('transfactor_user');
  };

  const value = {
    user,
    token,
    isAuthenticated: !!user,
    loading,
    login,
    register,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
