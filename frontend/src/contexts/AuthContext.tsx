"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import api from '../services/api';
import { useRouter } from 'next/navigation';

interface User {
  id: string;
  name: string;
  email: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (userData: User, token: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    console.log('AuthContext: useEffect - checking localStorage');
    const token = localStorage.getItem('authToken');
    const storedUser = localStorage.getItem('user');

    if (token && storedUser) {
      try {
        const userData: User = JSON.parse(storedUser);
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        setUser(userData);
        console.log('AuthContext: User loaded from localStorage:', userData);
      } catch (error) {
        console.error("AuthContext: Failed to parse user data from localStorage", error);
        localStorage.clear();
      }
    } else {
      console.log('AuthContext: No user found in localStorage.');
    }
    setLoading(false);
  }, []);

  const login = (userData: User, token: string) => {
    console.log('AuthContext: login function called with user:', userData);
    localStorage.setItem('authToken', token);
    localStorage.setItem('user', JSON.stringify(userData));
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    setUser(userData);
    console.log('AuthContext: User state updated to:', userData);
  };

  const logout = () => {
    console.log('AuthContext: logout function called');
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    delete api.defaults.headers.common['Authorization'];
    setUser(null);
    router.push('/login');
    console.log('AuthContext: User state cleared.');
  };

  const isAuthenticated = !!user;
  console.log('AuthContext: isAuthenticated:', isAuthenticated, 'User:', user ? user.name : 'none');


  if (loading) {
    console.log('AuthContext: Loading initial auth state...');
    return null; // Evita renderizar a página antes da verificação do token
  }

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
