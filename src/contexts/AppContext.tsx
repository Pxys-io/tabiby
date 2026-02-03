import React, { createContext, useContext, useState, useEffect } from 'react';
import type { User } from '@/types';
import type { ReactNode } from 'react';

interface AppContextType {
  currentUser: User | null;
  login: (email: string, password: string, role: 'admin' | 'doctor') => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
  userRole: 'admin' | 'doctor' | null;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  useEffect(() => {
    // Check if user is already logged in from previous session
    const storedUser = localStorage.getItem('tabiby_user');
    if (storedUser) {
      setCurrentUser(JSON.parse(storedUser));
    }
  }, []);

  const login = async (email: string, _password: string, role: 'admin' | 'doctor'): Promise<boolean> => {
    // In a real app, this would be an API call
    // For this mock, we'll simulate successful login
    try {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));

      // Mock user data based on role
      const mockUser: User = {
        id: role === 'admin' ? 'admin-1' : 'doc-1',
        name: role === 'admin' ? 'Admin User' : 'Dr. John Doe',
        email,
        role
      };

      setCurrentUser(mockUser);
      localStorage.setItem('tabiby_user', JSON.stringify(mockUser));
      return true;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    }
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('tabiby_user');
  };

  const isAuthenticated = !!currentUser;
  const userRole = currentUser?.role || null;

  return (
    <AppContext.Provider value={{ 
      currentUser, 
      login, 
      logout, 
      isAuthenticated, 
      userRole 
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = (): AppContextType => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};