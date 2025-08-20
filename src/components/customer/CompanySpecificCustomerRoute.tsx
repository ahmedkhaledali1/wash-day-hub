import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/components/auth/AuthProvider';
import { useCompanyDomainContext } from './CompanyDomainProvider';

interface CompanySpecificCustomerRouteProps {
  children: React.ReactNode;
}

export const CompanySpecificCustomerRoute: React.FC<
  CompanySpecificCustomerRouteProps
> = ({ children }) => {
  const { user, profile, loading: authLoading } = useAuth();
  const { company: domainCompany, loading: domainLoading } =
    useCompanyDomainContext();

  console.log('CompanySpecificCustomerRoute: Auth state:', {
    hasUser: !!user,
    hasProfile: !!profile,
    profileRole: profile?.role,
    authLoading,
    domainLoading,
  });

  if (authLoading || domainLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // If no user or not a customer, redirect to customer auth (not staff auth)
  if (!user || !profile || profile.role !== 'customer') {
    console.log(
      'CompanySpecificCustomerRoute: Redirecting to customer auth - no user or not customer role'
    );
    return <Navigate to="/customer-auth" replace />;
  }

  // For customers, we're more flexible with domain matching
  // Since they might access via QR codes from different domains
  // The important thing is that they belong to a company
  if (!profile.company_id) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Account Setup Incomplete
          </h2>
          <p className="text-gray-600">
            Your account is not associated with any company. Please contact
            support.
          </p>
        </div>
      </div>
    );
  }

  // If we have a domain company, verify the customer belongs to this company
  if (domainCompany && profile.company_id !== domainCompany.id) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Access Denied
          </h2>
          <p className="text-gray-600">
            You don't have access to this company's customer portal.
          </p>
        </div>
      </div>
    );
  }

  console.log(
    'CompanySpecificCustomerRoute: Customer authenticated, rendering children'
  );
  return <>{children}</>;
};
