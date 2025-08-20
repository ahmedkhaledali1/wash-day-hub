
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/components/auth/AuthProvider';
import Dashboard from '@/components/dashboard/Dashboard';

const Index = () => {
  const { user, loading } = useAuth();
  
  console.log('Index: Rendering with state:', { 
    hasUser: !!user, 
    loading,
    userEmail: user?.email,
    userId: user?.id?.slice(0, 8) + '...' || 'none'
  });

  if (loading) {
    console.log('Index: Still loading, showing spinner');
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    console.log('Index: No user found, redirecting to auth');
    return <Navigate to="/auth" replace />;
  }

  console.log('Index: User found, rendering dashboard');
  return <Dashboard />;
};

export default Index;
