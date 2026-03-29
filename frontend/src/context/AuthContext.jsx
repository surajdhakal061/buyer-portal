import { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(localStorage.getItem('accessToken'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (accessToken) {
      fetchProfile();
    } else {
      setLoading(false);
    }
  }, [accessToken]);

  const fetchProfile = async () => {
    try {
      const res = await authApi.getProfile();
      setUser(res.data?.user || null);
    } catch (err) {
      // If profile fetch fails, try to refresh token
      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken) {
        try {
          const res = await authApi.refresh(refreshToken);
          const { accessToken: newAccessToken, refreshToken: newRefreshToken } = res.data;
          localStorage.setItem('accessToken', newAccessToken);
          localStorage.setItem('refreshToken', newRefreshToken);
          setAccessToken(newAccessToken);
          // Retry fetching profile
          const profileRes = await authApi.getProfile();
          setUser(profileRes.data?.user || null);
          setLoading(false);
          return;
        } catch (refreshErr) {
          console.error('Token refresh failed:', refreshErr);
        }
      }
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    const res = await authApi.login(email, password);
    const { accessToken, refreshToken, user: userData } = res.data;

    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
    setAccessToken(accessToken);
    setUser(userData);
    return userData;
  };

  const register = async (name, email, password) => {
    await authApi.register(name, email, password);
    const userData = await login(email, password);
    return userData;
  };

  const logout = async () => {
    const refreshToken = localStorage.getItem('refreshToken');
    try {
      await authApi.logout(refreshToken);
    } catch (err) {
      console.error('Logout failed:', err);
    }
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    setAccessToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}