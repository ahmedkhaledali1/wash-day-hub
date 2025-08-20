
import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import DiscountsCoupons from './components/DiscountsCoupons';
import PromoCodeTracking from './components/PromoCodeTracking';
import AutomatedNotifications from './components/AutomatedNotifications';

interface MarketingPromotionsProps {
  onBack: () => void;
}

const MarketingPromotions = ({ onBack }: MarketingPromotionsProps) => {
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Marketing & Promotions</h1>
        <p className="text-gray-600">Manage discounts, coupons, and automated campaigns</p>
      </div>

      <Tabs defaultValue="discounts" className="space-y-4">
        <TabsList>
          <TabsTrigger value="discounts">Discounts & Coupons</TabsTrigger>
          <TabsTrigger value="tracking">Promo Code Tracking</TabsTrigger>
          <TabsTrigger value="notifications">Automated Notifications</TabsTrigger>
        </TabsList>

        <TabsContent value="discounts">
          <DiscountsCoupons />
        </TabsContent>

        <TabsContent value="tracking">
          <PromoCodeTracking />
        </TabsContent>

        <TabsContent value="notifications">
          <AutomatedNotifications />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default MarketingPromotions;
