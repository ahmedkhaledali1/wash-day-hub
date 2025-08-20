
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/components/auth/AuthProvider';
import AuthForm from '@/components/auth/AuthForm';

const Auth = () => {
  const { user, loading } = useAuth();
  
  console.log('Auth: Rendering with state:', { hasUser: !!user, loading });

  if (loading) {
    console.log('Auth: Still loading, showing spinner');
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (user) {
    console.log('Auth: User found, redirecting to dashboard');
    return <Navigate to="/" replace />;
  }

  console.log('Auth: No user, showing auth form');
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex items-center justify-center min-h-screen">
        <div className="max-w-md w-full mx-auto px-4">
          <div className="mb-6 text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Staff Sign In</h1>
            <p className="text-gray-600">For company administrators and employees</p>
          </div>
          
          <AuthForm />
          
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Customer? <a href="/customer-auth" className="text-blue-600 hover:underline">Sign in with phone number</a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;
