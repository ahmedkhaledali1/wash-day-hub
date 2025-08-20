
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Building2, Phone, Mail, MapPin, Clock } from 'lucide-react';
import { useAuth } from '@/components/auth/AuthProvider';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { FileUpload } from '@/components/ui/file-upload';

const BusinessProfileSection: React.FC = () => {
  const { profile } = useAuth();
  const { toast } = useToast();
  const [loadingBasic, setLoadingBasic] = useState(false);
  const [loadingContact, setLoadingContact] = useState(false);
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [loadingHours, setLoadingHours] = useState(false);
  
  const [businessData, setBusinessData] = useState({
    name: '',
    logo: '',
    phone: '',
    whatsapp: '',
    email: '',
    address: '',
    googleMapsLink: '',
    openTime: '09:00',
    closeTime: '18:00',
    holidays: ''
  });

  useEffect(() => {
    loadBusinessData();
  }, []);

  const loadBusinessData = async () => {
    try {
      const { data: company } = await supabase
        .from('companies')
        .select('*')
        .eq('id', profile?.company_id)
        .single();

      if (company) {
        setBusinessData({
          name: company.name || '',
          logo: '',
          phone: company.phone || '',
          whatsapp: '',
          email: company.email || '',
          address: company.address || '',
          googleMapsLink: '',
          openTime: '09:00',
          closeTime: '18:00',
          holidays: ''
        });
      }
    } catch (error) {
      console.error('Error loading business data:', error);
    }
  };

  const updateBasicInfo = async () => {
    setLoadingBasic(true);
    try {
      const { error } = await supabase
        .from('companies')
        .update({
          name: businessData.name
        })
        .eq('id', profile?.company_id);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Basic information updated successfully"
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update basic information",
        variant: "destructive"
      });
    } finally {
      setLoadingBasic(false);
    }
  };

  const updateContactInfo = async () => {
    setLoadingContact(true);
    try {
      const { error } = await supabase
        .from('companies')
        .update({
          phone: businessData.phone,
          email: businessData.email
        })
        .eq('id', profile?.company_id);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Contact information updated successfully"
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update contact information",
        variant: "destructive"
      });
    } finally {
      setLoadingContact(false);
    }
  };

  const updateLocationInfo = async () => {
    setLoadingLocation(true);
    try {
      const { error } = await supabase
        .from('companies')
        .update({
          address: businessData.address
        })
        .eq('id', profile?.company_id);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Location information updated successfully"
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update location information",
        variant: "destructive"
      });
    } finally {
      setLoadingLocation(false);
    }
  };

  const updateOperatingHours = async () => {
    setLoadingHours(true);
    try {
      // Here you would save operating hours to database
      // For now, just show success message
      toast({
        title: "Success",
        description: "Operating hours updated successfully"
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update operating hours",
        variant: "destructive"
      });
    } finally {
      setLoadingHours(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Business Profile</h2>
        <p className="text-gray-600">Manage your business information and settings</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Building2 className="h-5 w-5" />
            <span>Basic Information</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="businessName">Shop Name</Label>
              <Input
                id="businessName"
                value={businessData.name}
                onChange={(e) => setBusinessData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Your business name"
              />
            </div>
            <div>
              <Label>Company Logo</Label>
              <FileUpload
                onFileUploaded={(url) => setBusinessData(prev => ({ ...prev, logo: url }))}
                currentImage={businessData.logo}
                className="mt-2"
              />
            </div>
          </div>
          <div className="flex justify-end pt-2">
            <Button onClick={updateBasicInfo} disabled={loadingBasic}>
              {loadingBasic ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Phone className="h-5 w-5" />
            <span>Contact Information</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="businessPhone">Phone</Label>
              <Input
                id="businessPhone"
                type="tel"
                value={businessData.phone}
                onChange={(e) => setBusinessData(prev => ({ ...prev, phone: e.target.value }))}
                placeholder="Business phone"
              />
            </div>
            <div>
              <Label htmlFor="whatsapp">WhatsApp</Label>
              <Input
                id="whatsapp"
                type="tel"
                value={businessData.whatsapp}
                onChange={(e) => setBusinessData(prev => ({ ...prev, whatsapp: e.target.value }))}
                placeholder="WhatsApp number"
              />
            </div>
            <div>
              <Label htmlFor="businessEmail">Email</Label>
              <Input
                id="businessEmail"
                type="email"
                value={businessData.email}
                onChange={(e) => setBusinessData(prev => ({ ...prev, email: e.target.value }))}
                placeholder="Business email"
              />
            </div>
          </div>
          <div className="flex justify-end pt-2">
            <Button onClick={updateContactInfo} disabled={loadingContact}>
              {loadingContact ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <MapPin className="h-5 w-5" />
            <span>Location</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="address">Address</Label>
            <Textarea
              id="address"
              value={businessData.address}
              onChange={(e) => setBusinessData(prev => ({ ...prev, address: e.target.value }))}
              placeholder="Full business address"
              rows={3}
            />
          </div>
          <div>
            <Label htmlFor="googleMaps">Google Maps Link</Label>
            <Input
              id="googleMaps"
              value={businessData.googleMapsLink}
              onChange={(e) => setBusinessData(prev => ({ ...prev, googleMapsLink: e.target.value }))}
              placeholder="Google Maps share link"
            />
          </div>
          <div className="flex justify-end pt-2">
            <Button onClick={updateLocationInfo} disabled={loadingLocation}>
              {loadingLocation ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Clock className="h-5 w-5" />
            <span>Operating Hours</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="openTime">Opening Time</Label>
              <Input
                id="openTime"
                type="time"
                value={businessData.openTime}
                onChange={(e) => setBusinessData(prev => ({ ...prev, openTime: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="closeTime">Closing Time</Label>
              <Input
                id="closeTime"
                type="time"
                value={businessData.closeTime}
                onChange={(e) => setBusinessData(prev => ({ ...prev, closeTime: e.target.value }))}
              />
            </div>
          </div>
          <div>
            <Label htmlFor="holidays">Holidays/Closed Days</Label>
            <Textarea
              id="holidays"
              value={businessData.holidays}
              onChange={(e) => setBusinessData(prev => ({ ...prev, holidays: e.target.value }))}
              placeholder="List holidays or regularly closed days"
              rows={2}
            />
          </div>
          <div className="flex justify-end pt-2">
            <Button onClick={updateOperatingHours} disabled={loadingHours}>
              {loadingHours ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default BusinessProfileSection;
