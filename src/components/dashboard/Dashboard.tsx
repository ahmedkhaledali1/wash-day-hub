
import React from 'react';
import { useAuth } from '@/components/auth/AuthProvider';
import { Navigate } from 'react-router-dom';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import SuperAdminDashboard from '@/screens/super-admin/SuperAdminDashboard';
import CompanyOwnerDashboard from '@/screens/company-owner/CompanyOwnerDashboard';
import EmployeeDashboard from '@/screens/employee/EmployeeDashboard';

const Dashboard = () => {
  const { profile, loading, user, profileError, signOut, retryProfileFetch } = useAuth();
  
  console.log('Dashboard: Rendering with state:', { 
    profile, 
    loading, 
    hasUser: !!user,
    profileRole: profile?.role,
    userId: user?.id?.slice(0, 8) + '...' || 'none'
  });

  if (loading) {
    console.log('Dashboard: Still loading, showing spinner');
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    console.log('Dashboard: No user found, redirecting to auth');
    return <Navigate to="/auth" replace />;
  }

  if (!profile) {
    console.log('Dashboard: User exists but no profile found', { profileError });
    
    const handleSignOut = async () => {
      console.log('Dashboard: Sign out from no profile screen');
      await signOut();
    };

    const handleRetry = async () => {
      console.log('Dashboard: User requested profile retry');
      await retryProfileFetch();
    };
    
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center max-w-md mx-auto p-6 bg-white rounded-lg shadow-lg">
          <div className="mb-4">
            <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Profile Access Issue</h2>
          <p className="text-gray-600 mb-4">
            We couldn't load your profile information. This is usually a temporary authentication issue.
          </p>
          {profileError && (
            <div className="bg-red-50 border border-red-200 rounded-md p-3 mb-4">
              <p className="text-sm text-red-600">
                Error: {profileError}
              </p>
            </div>
          )}
          <div className="space-y-3">
            <button
              onClick={handleRetry}
              className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              Retry Profile Fetch
            </button>
            <button
              onClick={() => window.location.reload()}
              className="w-full px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
            >
              Refresh Page
            </button>
            <button
              onClick={handleSignOut}
              className="w-full px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
            >
              Sign Out & Try Different Account
            </button>
            <p className="text-sm text-gray-500 mt-4">
              User ID: {user.id.slice(0, 8)}... | Email: {user.email}
            </p>
          </div>
        </div>
      </div>
    );
  }

  console.log('Dashboard: Profile found, role:', profile.role);

  // Route roles to appropriate dashboards - render directly without Navigate
  switch (profile.role) {
    case 'customer':
      console.log('Dashboard: Customer role, redirecting to customer dashboard');
      return <Navigate to="/customer" replace />;
    case 'super_admin':
      console.log('Dashboard: Rendering SuperAdminDashboard with DashboardLayout');
      return (
        <DashboardLayout>
          <SuperAdminDashboard />
        </DashboardLayout>
      );
    case 'company_admin':
      console.log('Dashboard: Rendering CompanyOwnerDashboard');
      return <CompanyOwnerDashboard />;
    case 'employee':
      console.log('Dashboard: Rendering EmployeeDashboard');
      return <EmployeeDashboard />;
    default:
      console.log('Dashboard: Unknown role, showing access denied');
      return (
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Access Denied</h2>
            <p className="text-gray-600">Your account role ({profile.role}) is not recognized.</p>
          </div>
        </div>
      );
  }
};

export default Dashboard;
