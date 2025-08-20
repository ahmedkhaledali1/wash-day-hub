
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Edit, Trash2, MessageSquare, Mail, Bell, Gift, Clock, Users } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface NotificationTemplate {
  id: string;
  name: string;
  type: 'sms' | 'email' | 'both';
  trigger: 'order_ready' | 'pickup_reminder' | 'marketing_campaign' | 'referral';
  title: string;
  message: string;
  isActive: boolean;
  sendDelay: number; // hours
  lastSent: string;
  sentCount: number;
}

const AutomatedNotifications = () => {
  const [notifications, setNotifications] = useState<NotificationTemplate[]>([
    {
      id: '1',
      name: 'Order Ready Pickup',
      type: 'both',
      trigger: 'order_ready',
      title: 'Your laundry is ready for pickup!',
      message: 'Hi {customerName}, your order #{orderNumber} is ready for pickup. Please collect it at your convenience.',
      isActive: true,
      sendDelay: 0,
      lastSent: '2024-01-17T10:30:00',
      sentCount: 156
    },
    {
      id: '2',
      name: 'Pickup Reminder',
      type: 'sms',
      trigger: 'pickup_reminder',
      title: 'Pickup Reminder',
      message: 'Reminder: Your laundry order #{orderNumber} is ready for pickup. Please collect within 2 days.',
      isActive: true,
      sendDelay: 24,
      lastSent: '2024-01-16T15:45:00',
      sentCount: 89
    },
    {
      id: '3',
      name: 'Referral Campaign',
      type: 'email',
      trigger: 'referral',
      title: 'Refer a Friend – Get JOD 15 Off!',
      message: 'Dear {customerName}, refer your friends and get JOD 15 off on your next order. Share your referral code: {referralCode}',
      isActive: true,
      sendDelay: 0,
      lastSent: '2024-01-15T09:00:00',
      sentCount: 234
    }
  ]);

  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [newNotification, setNewNotification] = useState<{
    name: string;
    type: 'sms' | 'email' | 'both';
    trigger: 'order_ready' | 'pickup_reminder' | 'marketing_campaign' | 'referral';
    title: string;
    message: string;
    sendDelay: number;
  }>({
    name: '',
    type: 'both',
    trigger: 'order_ready',
    title: '',
    message: '',
    sendDelay: 0
  });

  const handleCreateNotification = () => {
    const notification: NotificationTemplate = {
      id: Date.now().toString(),
      ...newNotification,
      isActive: true,
      lastSent: '',
      sentCount: 0
    };
    setNotifications([...notifications, notification]);
    setIsCreateDialogOpen(false);
    setNewNotification({
      name: '',
      type: 'both',
      trigger: 'order_ready',
      title: '',
      message: '',
      sendDelay: 0
    });
  };

  const toggleNotification = (id: string) => {
    setNotifications(notifications.map(n => 
      n.id === id ? { ...n, isActive: !n.isActive } : n
    ));
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'sms': return <MessageSquare className="h-4 w-4" />;
      case 'email': return <Mail className="h-4 w-4" />;
      case 'both': return <Bell className="h-4 w-4" />;
      default: return <Bell className="h-4 w-4" />;
    }
  };

  const getTriggerIcon = (trigger: string) => {
    switch (trigger) {
      case 'order_ready': return <Clock className="h-4 w-4" />;
      case 'pickup_reminder': return <Bell className="h-4 w-4" />;
      case 'marketing_campaign': return <Gift className="h-4 w-4" />;
      case 'referral': return <Users className="h-4 w-4" />;
      default: return <Bell className="h-4 w-4" />;
    }
  };

  const getTriggerLabel = (trigger: string) => {
    switch (trigger) {
      case 'order_ready': return 'Order Ready';
      case 'pickup_reminder': return 'Pickup Reminder';
      case 'marketing_campaign': return 'Marketing Campaign';
      case 'referral': return 'Referral Program';
      default: return trigger;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Automated Notifications</h2>
          <p className="text-gray-600">Manage SMS and email automation campaigns</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Notification
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create Automated Notification</DialogTitle>
              <DialogDescription>
                Set up automatic SMS/Email notifications for customers
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Template Name</Label>
                  <Input
                    id="name"
                    value={newNotification.name}
                    onChange={(e) => setNewNotification({...newNotification, name: e.target.value})}
                    placeholder="e.g., Order Ready Notification"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="type">Notification Type</Label>
                  <Select value={newNotification.type} onValueChange={(value: 'sms' | 'email' | 'both') => setNewNotification({...newNotification, type: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sms">SMS Only</SelectItem>
                      <SelectItem value="email">Email Only</SelectItem>
                      <SelectItem value="both">SMS + Email</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="trigger">Trigger Event</Label>
                  <Select value={newNotification.trigger} onValueChange={(value: 'order_ready' | 'pickup_reminder' | 'marketing_campaign' | 'referral') => setNewNotification({...newNotification, trigger: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="order_ready">Order Ready</SelectItem>
                      <SelectItem value="pickup_reminder">Pickup Reminder</SelectItem>
                      <SelectItem value="marketing_campaign">Marketing Campaign</SelectItem>
                      <SelectItem value="referral">Referral Program</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="delay">Send Delay (Hours)</Label>
                  <Input
                    id="delay"
                    type="number"
                    value={newNotification.sendDelay}
                    onChange={(e) => setNewNotification({...newNotification, sendDelay: parseInt(e.target.value)})}
                    placeholder="0"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="title">Message Title</Label>
                <Input
                  id="title"
                  value={newNotification.title}
                  onChange={(e) => setNewNotification({...newNotification, title: e.target.value})}
                  placeholder="e.g., Your laundry is ready!"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="message">Message Content</Label>
                <Textarea
                  id="message"
                  value={newNotification.message}
                  onChange={(e) => setNewNotification({...newNotification, message: e.target.value})}
                  placeholder="Use variables like {customerName}, {orderNumber}, {referralCode}"
                  rows={4}
                />
              </div>

              <div className="text-sm text-gray-500 bg-blue-50 p-3 rounded">
                <strong>Available Variables:</strong><br />
                {'{customerName}'}, {'{orderNumber}'}, {'{referralCode}'}, {'{companyName}'}, {'{pickupAddress}'}
              </div>
            </div>
            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateNotification}>
                Create Notification
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="templates" className="space-y-4">
        <TabsList>
          <TabsTrigger value="templates">Notification Templates</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="templates">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {notifications.map((notification) => (
              <Card key={notification.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg flex items-center space-x-2">
                        {getTriggerIcon(notification.trigger)}
                        <span>{notification.name}</span>
                      </CardTitle>
                      <CardDescription>{getTriggerLabel(notification.trigger)}</CardDescription>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={notification.isActive}
                        onCheckedChange={() => toggleNotification(notification.id)}
                      />
                      {notification.isActive ? (
                        <Badge className="bg-green-100 text-green-800">Active</Badge>
                      ) : (
                        <Badge className="bg-gray-100 text-gray-800">Inactive</Badge>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2">
                      {getTypeIcon(notification.type)}
                      <span className="text-sm capitalize">{notification.type}</span>
                      {notification.sendDelay > 0 && (
                        <Badge variant="outline">
                          Delay: {notification.sendDelay}h
                        </Badge>
                      )}
                    </div>

                    <div className="bg-gray-50 p-3 rounded text-sm">
                      <div className="font-medium">{notification.title}</div>
                      <div className="mt-1 text-gray-600">{notification.message}</div>
                    </div>

                    <div className="text-sm text-gray-500">
                      <div>Sent: {notification.sentCount} times</div>
                      {notification.lastSent && (
                        <div>Last sent: {new Date(notification.lastSent).toLocaleString()}</div>
                      )}
                    </div>

                    <div className="flex justify-end space-x-2 pt-2">
                      <Button variant="outline" size="sm">
                        <Edit className="h-3 w-3" />
                      </Button>
                      <Button variant="outline" size="sm">
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="analytics">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">SMS Sent (This Month)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">1,234</div>
                <p className="text-xs text-muted-foreground">+15% from last month</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Emails Sent (This Month)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">2,567</div>
                <p className="text-xs text-muted-foreground">+8% from last month</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Open Rate</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">78%</div>
                <p className="text-xs text-muted-foreground">Above industry average</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="settings">
          <Card>
            <CardHeader>
              <CardTitle>Notification Settings</CardTitle>
              <CardDescription>Configure global notification preferences</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="enable-sms">Enable SMS Notifications</Label>
                  <p className="text-sm text-muted-foreground">Send automated SMS to customers</p>
                </div>
                <Switch id="enable-sms" defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="enable-email">Enable Email Notifications</Label>
                  <p className="text-sm text-muted-foreground">Send automated emails to customers</p>
                </div>
                <Switch id="enable-email" defaultChecked />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sender-name">Default Sender Name</Label>
                <Input id="sender-name" placeholder="Your Laundry Service" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sender-email">Default Sender Email</Label>
                <Input id="sender-email" type="email" placeholder="noreply@yourlaundry.com" />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AutomatedNotifications;
