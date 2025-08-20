
import React from 'react';
import { Button } from '@/components/ui/button';
import { Menu, X, Settings, UserCheck, Package, DollarSign, Gift } from 'lucide-react';

type CompanyOwnerView = 'dashboard' | 'customers' | 'orders' | 'financial' | 'marketing' | 'settings';

interface DashboardItem {
  id: CompanyOwnerView;
  title: string;
  icon: React.ComponentType<any>;
  description: string;
  color: string;
}

const dashboardItems: DashboardItem[] = [
  {
    id: 'customers' as CompanyOwnerView,
    title: 'Customer Management',
    icon: UserCheck,
    description: 'View customers and their order history',
    color: 'bg-blue-500'
  },
  {
    id: 'orders' as CompanyOwnerView,
    title: 'Order Management',
    icon: Package,
    description: 'View and manage all orders',
    color: 'bg-green-500'
  },
  {
    id: 'financial' as CompanyOwnerView,
    title: 'Financial Management',
    icon: DollarSign,
    description: 'Track billing, cash flow, and receivables',
    color: 'bg-purple-500'
  },
  {
    id: 'marketing' as CompanyOwnerView,
    title: 'Marketing & Promotions',
    icon: Gift,
    description: 'Manage discounts, coupons, and campaigns',
    color: 'bg-orange-500'
  }
];

const settingsItem: DashboardItem = {
  id: 'settings' as CompanyOwnerView,
  title: 'Settings',
  icon: Settings,
  description: 'Manage profile, business, services, employees, and more',
  color: 'bg-gray-500'
};

interface DashboardSidebarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  currentView: CompanyOwnerView;
  setCurrentView: (view: CompanyOwnerView) => void;
}

export const DashboardSidebar: React.FC<DashboardSidebarProps> = ({
  sidebarOpen,
  setSidebarOpen,
  currentView,
  setCurrentView
}) => {
  const allItems = [...dashboardItems, settingsItem];

  const handleItemClick = (itemId: CompanyOwnerView) => {
    setCurrentView(itemId);
    // If settings is clicked, minimize the sidebar immediately
    if (itemId === 'settings') {
      setSidebarOpen(false);
    }
  };

  return (
    <div className={`${sidebarOpen ? 'w-64' : 'w-16'} transition-all duration-300 bg-white border-r border-gray-200 flex flex-col h-screen`}>
      {/* Sidebar Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-gray-200 bg-white">
        {sidebarOpen && (
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Dashboard</h2>
            <p className="text-xs text-gray-500">Laundry Business</p>
          </div>
        )}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="h-8 w-8 p-0"
        >
          {sidebarOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </Button>
      </div>

      {/* Navigation */}
      <div className="flex-1 py-4 overflow-y-auto">
        <nav className="space-y-1 px-2">
          {allItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            
            return (
              <button
                key={item.id}
                onClick={() => handleItemClick(item.id)}
                className={`w-full flex items-center px-3 py-3 text-sm font-medium rounded-lg transition-colors ${
                  isActive 
                    ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-700' 
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
                title={!sidebarOpen ? item.title : undefined}
              >
                <Icon className={`${sidebarOpen ? 'mr-3' : ''} h-5 w-5 flex-shrink-0`} />
                {sidebarOpen && (
                  <div className="text-left">
                    <div className="font-medium">{item.title}</div>
                    {item.id !== 'settings' && (
                      <div className="text-xs text-gray-500 mt-0.5 line-clamp-1">
                        {item.description}
                      </div>
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
};
