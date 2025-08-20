
import React, { createContext, useContext } from 'react';
import { useLocation } from 'react-router-dom';
import { useCompanyDomain } from '@/hooks/useCompanyDomain';
import { LoadingState } from './components/LoadingState';
import { ErrorState } from './components/ErrorState';

interface CompanyDomainContextType {
  company: { id: string; name: string; email?: string; phone?: string; address?: string; domain_identifier?: string } | null;
  loading: boolean;
  error: string | null;
}

const CompanyDomainContext = createContext<CompanyDomainContextType | undefined>(undefined);

export const useCompanyDomainContext = () => {
  const context = useContext(CompanyDomainContext);
  if (context === undefined) {
    throw new Error('useCompanyDomainContext must be used within a CompanyDomainProvider');
  }
  return context;
};

interface CompanyDomainProviderProps {
  children: React.ReactNode;
}

export const CompanyDomainProvider: React.FC<CompanyDomainProviderProps> = ({ children }) => {
  const { company, loading, error } = useCompanyDomain();
  const location = useLocation();

  if (loading) {
    return <LoadingState />;
  }

  // Define routes that should always be accessible regardless of domain company
  const authRoutes = ['/auth', '/customer-auth'];
  const isAuthRoute = authRoutes.some(route => location.pathname.startsWith(route));
  
  // For QR routes, allow proceeding even if no domain company is found
  // The company will be determined from the order token
  const isQRRoute = location.pathname.startsWith('/qr/');
  
  // Only block access if:
  // 1. There's an error AND
  // 2. It's not an auth route AND
  // 3. It's not a QR route
  if (error && !isAuthRoute && !isQRRoute) {
    return <ErrorState />;
  }

  return (
    <CompanyDomainContext.Provider value={{ company, loading, error }}>
      {children}
    </CompanyDomainContext.Provider>
  );
};
