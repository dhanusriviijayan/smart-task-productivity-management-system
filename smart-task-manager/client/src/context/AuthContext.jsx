import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('daymark-token');
    if (!token) {
      setLoading(false);
      return;
    }
    api.get('/auth/me')
      .then(({ data }) => setUser(data.data.user))
      .catch(() => localStorage.removeItem('daymark-token'))
      .finally(() => setLoading(false));
  }, []);

  async function authenticate(path, payload) {
    const { data } = await api.post(`/auth/${path}`, payload);
    localStorage.setItem('daymark-token', data.data.token);
    setUser(data.data.user);
    return data.data.user;
  }

  function logout() {
    localStorage.removeItem('daymark-token');
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login: (values) => authenticate('login', values), register: (values) => authenticate('register', values), logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}