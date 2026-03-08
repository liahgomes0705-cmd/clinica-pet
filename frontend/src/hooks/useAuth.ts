import { useState, useCallback } from 'react';
import api from '@/lib/api';
import { Funcionario } from '@/types';

interface AuthState {
  token: string | null;
  user: Funcionario | null;
}

export function useAuth() {
  const [auth, setAuth] = useState<AuthState>(() => ({
    token: localStorage.getItem('token'),
    user: JSON.parse(localStorage.getItem('user') || 'null'),
  }));

  const login = useCallback(async (email: string, senha: string) => {
    const response = await api.post('/auth/login', { email, senha });
    const { token, usuario } = response.data;
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(usuario));
    setAuth({ token, user: usuario });
    return usuario;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setAuth({ token: null, user: null });
  }, []);

  return {
    isAuthenticated: !!auth.token,
    user: auth.user,
    login,
    logout,
  };
}
