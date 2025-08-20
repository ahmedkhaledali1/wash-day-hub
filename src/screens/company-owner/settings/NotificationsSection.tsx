import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Bell, Phone, Mail } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const NotificationsSection: React.FC = () => {
  const { toast } = useToast();
  const [notifications, setNotifications] = useState({
    smsEnabled: false,
    whatsappEnabled: false,
    emailEnabled: true,
    smsApiKey: '',
    whatsappApiKey: '',
    orderStatusNotifications: true,
    paymentReminders: true,
    promotionalMessages: false,
    customerFeedback: true
  });

  const updateNotification = (key: string, value: boolean | string) => {
    setNotifications(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const saveNotificationSettings = async () => {
    // Here you would typically save to database
    toast({
      title: "Success",
      description: "Notification settings saved successfully"
    });
  };

  const testNotification = (type: 'sms' | 'whatsapp' | 'email') => {
    toast({
      title: "Test Notification Sent",
      description: `Test ${type.toUpperCase()} notification has been sent`
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Notifications & Alerts</h2>
        <p className="text-gray-600">Configure SMS, WhatsApp, and email notifications</p>
      </div>

      {/* SMS Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Phone className="h-5 w-5" />
            <span>SMS Notifications</span>
          </CardTitle>
          <CardDescription>Configure SMS alerts for order updates</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium">Enable SMS Notifications</h4>
              <p className="text-sm text-gray-600">Send order updates via SMS to customers</p>
            </div>
            <Switch
              checked={notifications.smsEnabled}
              onCheckedChange={(checked) => updateNotification('smsEnabled', checked)}
            />
          </div>
          
          {notifications.smsEnabled && (
            <div className="space-y-4 pt-4 border-t">
              <div>
                <Label htmlFor="smsApiKey">SMS Service API Key</Label>
                <Input
                  id="smsApiKey"
                  type="password"
                  value={notifications.smsApiKey}
                  onChange={(e) => updateNotification('smsApiKey', e.target.value)}
                  placeholder="Enter your SMS service API key"
                />
              </div>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => testNotification('sms')}
                disabled={!notifications.smsApiKey}
              >
                Send Test SMS
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* WhatsApp Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Phone className="h-5 w-5" />
            <span>WhatsApp Notifications</span>
          </CardTitle>
          <CardDescription>Configure WhatsApp Business API integration</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium">Enable WhatsApp Notifications</h4>
              <p className="text-sm text-gray-600">Send order updates via WhatsApp to customers</p>
            </div>
            <Switch
              checked={notifications.whatsappEnabled}
              onCheckedChange={(checked) => updateNotification('whatsappEnabled', checked)}
            />
          </div>
          
          {notifications.whatsappEnabled && (
            <div className="space-y-4 pt-4 border-t">
              <div>
                <Label htmlFor="whatsappApiKey">WhatsApp Business API Key</Label>
                <Input
                  id="whatsappApiKey"
                  type="password"
                  value={notifications.whatsappApiKey}
                  onChange={(e) => updateNotification('whatsappApiKey', e.target.value)}
                  placeholder="Enter your WhatsApp Business API key"
                />
              </div>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => testNotification('whatsapp')}
                disabled={!notifications.whatsappApiKey}
              >
                Send Test WhatsApp
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Email Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Mail className="h-5 w-5" />
            <span>Email Notifications</span>
          </CardTitle>
          <CardDescription>Configure email alerts and updates</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium">Enable Email Notifications</h4>
              <p className="text-sm text-gray-600">Send order updates via email to customers</p>
            </div>
            <Switch
              checked={notifications.emailEnabled}
              onCheckedChange={(checked) => updateNotification('emailEnabled', checked)}
            />
          </div>
          
          {notifications.emailEnabled && (
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => testNotification('email')}
            >
              Send Test Email
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Notification Types */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Bell className="h-5 w-5" />
            <span>Notification Types</span>
          </CardTitle>
          <CardDescription>Choose which notifications to send automatically</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium">Order Status Updates</h4>
              <p className="text-sm text-gray-600">Notify customers when order status changes</p>
            </div>
            <Switch
              checked={notifications.orderStatusNotifications}
              onCheckedChange={(checked) => updateNotification('orderStatusNotifications', checked)}
            />
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium">Payment Reminders</h4>
              <p className="text-sm text-gray-600">Send reminders for pending payments</p>
            </div>
            <Switch
              checked={notifications.paymentReminders}
              onCheckedChange={(checked) => updateNotification('paymentReminders', checked)}
            />
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium">Promotional Messages</h4>
              <p className="text-sm text-gray-600">Send promotional offers and discounts</p>
            </div>
            <Switch
              checked={notifications.promotionalMessages}
              onCheckedChange={(checked) => updateNotification('promotionalMessages', checked)}
            />
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium">Customer Feedback Requests</h4>
              <p className="text-sm text-gray-600">Request feedback after order completion</p>
            </div>
            <Switch
              checked={notifications.customerFeedback}
              onCheckedChange={(checked) => updateNotification('customerFeedback', checked)}
            />
          </div>
        </CardContent>
      </Card>

      <Button onClick={saveNotificationSettings} className="w-full">
        Save Notification Settings
      </Button>
    </div>
  );
};

export default NotificationsSection;