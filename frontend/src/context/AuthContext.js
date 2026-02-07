import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import axios from 'axios';

const API = process.env.REACT_APP_BACKEND_URL + '/api';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(() => localStorage.getItem('localbuddy-token'));

  const checkAuth = useCallback(async () => {
    try {
      const response = await axios.get(`${API}/auth/me`, {
        withCredentials: true,
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      setUser(response.data);
    } catch (error) {
      setUser(null);
      setToken(null);
      localStorage.removeItem('localbuddy-token');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const login = async (email, password) => {
    const response = await axios.post(`${API}/auth/login`, { email, password }, { withCredentials: true });
    const { token: newToken, ...userData } = response.data;
    setToken(newToken);
    localStorage.setItem('localbuddy-token', newToken);
    setUser(userData);
    return userData;
  };

  const register = async (email, password, name, userType = 'customer') => {
    const response = await axios.post(`${API}/auth/register`, { email, password, name, user_type: userType });
    const { token: newToken, ...userData } = response.data;
    setToken(newToken);
    localStorage.setItem('localbuddy-token', newToken);
    setUser(userData);
    return userData;
  };

  const processGoogleSession = async (sessionId) => {
    const response = await axios.post(`${API}/auth/google-session`, { session_id: sessionId }, { withCredentials: true });
    const { session_token, ...userData } = response.data;
    setToken(session_token);
    localStorage.setItem('localbuddy-token', session_token);
    setUser(userData);
    return userData;
  };

  const logout = async () => {
    try {
      await axios.post(`${API}/auth/logout`, {}, { withCredentials: true });
    } catch (e) {
      // Ignore errors
    }
    setUser(null);
    setToken(null);
    localStorage.removeItem('localbuddy-token');
  };

  const updateUserType = async (userType) => {
    await axios.put(`${API}/auth/user-type`, { user_type: userType }, {
      withCredentials: true,
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    });
    setUser(prev => ({ ...prev, user_type: userType }));
  };

  const value = {
    user,
    token,
    loading,
    isAuthenticated: !!user,
    isVendor: user?.user_type === 'vendor',
    login,
    register,
    logout,
    processGoogleSession,
    updateUserType,
    checkAuth
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
