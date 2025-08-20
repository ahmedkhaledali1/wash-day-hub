
import React from 'react';
import { Button } from '@/components/ui/button';
import { AlertTriangle, LogOut } from 'lucide-react';
import { performSignOut } from '@/integrations/supabase/auth-utils';
import { useNavigate } from 'react-router-dom';

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  showRetry?: boolean;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = "Order Not Found",
  message = "Order not found or invalid QR code. Please check the QR code and try again.",
  onRetry,
  showRetry = true
}) => {
  const navigate = useNavigate();

  const handleSignOut = async () => {
    console.log('ErrorState: Sign out button clicked');
    try {
      await performSignOut();
      navigate('/auth');
    } catch (error) {
      console.error('ErrorState: Error during sign out:', error);
      // Force navigation even if sign out fails
      navigate('/auth');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-sm p-8 text-center">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <AlertTriangle className="h-8 w-8 text-red-600" />
        </div>
        
        <h1 className="text-xl font-semibold text-gray-900 mb-4">
          {title}
        </h1>
        
        <p className="text-gray-600 mb-8">
          {message}
        </p>
        
        <div className="space-y-3">
          {showRetry && onRetry && (
            <Button 
              onClick={onRetry}
              className="w-full bg-gray-900 hover:bg-gray-800 text-white"
            >
              Try Again
            </Button>
          )}
          
          <Button 
            variant="outline"
            onClick={handleSignOut}
            className="w-full flex items-center justify-center space-x-2"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </Button>
        </div>
      </div>
    </div>
  );
};
