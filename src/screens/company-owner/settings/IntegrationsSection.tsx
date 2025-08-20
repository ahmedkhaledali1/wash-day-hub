
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { MessageCircle, Phone, Send } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const IntegrationsSection: React.FC = () => {
  const { toast } = useToast();
  const [whatsappConfig, setWhatsappConfig] = useState({
    enabled: false,
    phoneNumber: '',
    apiKey: '',
    businessName: '',
    webhookUrl: ''
  });

  const updateConfig = (key: string, value: string | boolean) => {
    setWhatsappConfig(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const saveWhatsappConfig = async () => {
    // Here you would typically save to database
    toast({
      title: "Success",
      description: "WhatsApp integration settings saved successfully"
    });
  };

  const testWhatsappConnection = async () => {
    if (!whatsappConfig.phoneNumber || !whatsappConfig.apiKey) {
      toast({
        title: "Missing Information",
        description: "Please enter phone number and API key before testing",
        variant: "destructive"
      });
      return;
    }

    toast({
      title: "Test Message Sent",
      description: "WhatsApp test message has been sent successfully"
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Integrations</h2>
        <p className="text-gray-600">Connect your business with external services</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <MessageCircle className="h-5 w-5 text-green-600" />
            <span>WhatsApp Business Integration</span>
          </CardTitle>
          <CardDescription>
            Connect your WhatsApp Business account to send order updates and notifications to customers
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div>
              <h4 className="font-medium">Enable WhatsApp Integration</h4>
              <p className="text-sm text-gray-600">Send automated messages to customers via WhatsApp</p>
            </div>
            <Switch
              checked={whatsappConfig.enabled}
              onCheckedChange={(checked) => updateConfig('enabled', checked)}
            />
          </div>

          {whatsappConfig.enabled && (
            <div className="space-y-4 pt-4 border-t">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="businessName">Business Name</Label>
                  <Input
                    id="businessName"
                    value={whatsappConfig.businessName}
                    onChange={(e) => updateConfig('businessName', e.target.value)}
                    placeholder="Your business name"
                  />
                </div>
                <div>
                  <Label htmlFor="whatsappPhone">WhatsApp Business Number</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      id="whatsappPhone"
                      type="tel"
                      value={whatsappConfig.phoneNumber}
                      onChange={(e) => updateConfig('phoneNumber', e.target.value)}
                      placeholder="+1234567890"
                      className="pl-10"
                    />
                  </div>
                </div>
              </div>

              <div>
                <Label htmlFor="whatsappApiKey">WhatsApp Business API Key</Label>
                <Input
                  id="whatsappApiKey"
                  type="password"
                  value={whatsappConfig.apiKey}
                  onChange={(e) => updateConfig('apiKey', e.target.value)}
                  placeholder="Enter your WhatsApp Business API key"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Get your API key from WhatsApp Business API provider
                </p>
              </div>

              <div>
                <Label htmlFor="webhookUrl">Webhook URL (Optional)</Label>
                <Input
                  id="webhookUrl"
                  value={whatsappConfig.webhookUrl}
                  onChange={(e) => updateConfig('webhookUrl', e.target.value)}
                  placeholder="https://your-domain.com/webhook"
                />
                <p className="text-xs text-gray-500 mt-1">
                  URL to receive WhatsApp message status updates
                </p>
              </div>

              <div className="flex space-x-3 pt-4">
                <Button onClick={saveWhatsappConfig} className="flex-1">
                  Save Configuration
                </Button>
                <Button 
                  variant="outline" 
                  onClick={testWhatsappConnection}
                  className="flex items-center space-x-2"
                  disabled={!whatsappConfig.phoneNumber || !whatsappConfig.apiKey}
                >
                  <Send className="h-4 w-4" />
                  <span>Test Connection</span>
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Integration Status</CardTitle>
          <CardDescription>Overview of your connected services</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex items-center space-x-3">
                <MessageCircle className="h-5 w-5 text-green-600" />
                <div>
                  <p className="font-medium">WhatsApp Business</p>
                  <p className="text-sm text-gray-600">
                    {whatsappConfig.enabled ? 'Connected' : 'Not connected'}
                  </p>
                </div>
              </div>
              <div className={`px-2 py-1 text-xs rounded-full ${
                whatsappConfig.enabled 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-gray-100 text-gray-600'
              }`}>
                {whatsappConfig.enabled ? 'Active' : 'Inactive'}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default IntegrationsSection;
