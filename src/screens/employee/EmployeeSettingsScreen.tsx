
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Bell, User, Shield, ChevronLeft, LogOut } from 'lucide-react';
import { useAuth } from '@/components/auth/AuthProvider';

interface EmployeeSettingsScreenProps {
  onBack: () => void;
}

export const EmployeeSettingsScreen: React.FC<EmployeeSettingsScreenProps> = ({ onBack }) => {
  const { profile, signOut } = useAuth();
  const [notifications, setNotifications] = useState({
    orderUpdates: true,
    newOrders: true,
    reminders: false,
    marketing: false,
  });

  const handleSignOut = async () => {
    console.log('EmployeeSettingsScreen: Enhanced sign out initiated');
    try {
      await signOut();
    } catch (error) {
      console.error('EmployeeSettingsScreen: Error during sign out:', error);
      // Force redirect as fallback
      window.location.href = '/auth';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      {/* Header */}
      <div className="flex items-center mb-6">
        <Button variant="ghost" size="icon" onClick={onBack} className="mr-3">
          <ChevronLeft className="h-6 w-6" />
        </Button>
        <h1 className="text-2xl font-bold">Settings</h1>
      </div>

      {/* Profile Section */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center">
            <User className="h-5 w-5 mr-2" />
            Profile Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium text-gray-600">Name</label>
              <p className="text-lg">{profile?.first_name} {profile?.last_name}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-600">Email</label>
              <p className="text-lg">{profile?.email}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-600">Role</label>
              <p className="text-lg capitalize">{profile?.role?.replace('_', ' ')}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Notification Settings */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Bell className="h-5 w-5 mr-2" />
            Notification Settings
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">Order Updates</h3>
                <p className="text-sm text-gray-600">Get notified when order status changes</p>
              </div>
              <Switch
                checked={notifications.orderUpdates}
                onCheckedChange={(checked) => 
                  setNotifications(prev => ({ ...prev, orderUpdates: checked }))
                }
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">New Orders</h3>
                <p className="text-sm text-gray-600">Get notified of new incoming orders</p>
              </div>
              <Switch
                checked={notifications.newOrders}
                onCheckedChange={(checked) => 
                  setNotifications(prev => ({ ...prev, newOrders: checked }))
                }
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">Reminders</h3>
                <p className="text-sm text-gray-600">Get reminders for pending tasks</p>
              </div>
              <Switch
                checked={notifications.reminders}
                onCheckedChange={(checked) => 
                  setNotifications(prev => ({ ...prev, reminders: checked }))
                }
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">Marketing</h3>
                <p className="text-sm text-gray-600">Receive promotional notifications</p>
              </div>
              <Switch
                checked={notifications.marketing}
                onCheckedChange={(checked) => 
                  setNotifications(prev => ({ ...prev, marketing: checked }))
                }
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Privacy & Security */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Shield className="h-5 w-5 mr-2" />
            Privacy & Security
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <Button variant="outline" className="w-full justify-start">
              Change Password
            </Button>
            <Button variant="outline" className="w-full justify-start">
              Privacy Policy
            </Button>
            <Button variant="outline" className="w-full justify-start">
              Terms of Service
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Sign Out Section */}
      <Card>
        <CardContent className="pt-6">
          <Button 
            variant="destructive" 
            className="w-full flex items-center justify-center space-x-2"
            onClick={handleSignOut}
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};
