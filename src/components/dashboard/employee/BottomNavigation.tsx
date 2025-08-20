
import React from 'react';
import { Home, List, Check } from 'lucide-react';

export type NavigationTab = 'home' | 'pending' | 'completed';

interface BottomNavigationProps {
  activeTab: NavigationTab;
  onTabChange: (tab: NavigationTab) => void;
}

export const BottomNavigation: React.FC<BottomNavigationProps> = ({
  activeTab,
  onTabChange
}) => {
  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 mt-4">
      <div className="flex justify-around py-2">
        <button
          onClick={() => onTabChange('home')}
          className={`flex flex-col items-center justify-center py-2 px-4 min-w-0 ${
            activeTab === 'home' ? 'text-black' : 'text-gray-400'
          }`}
        >
          <Home className="h-6 w-6 mb-1 mx-auto" />
          <span className="text-xs text-center">Home</span>
        </button>
        <button
          onClick={() => onTabChange('pending')}
          className={`flex flex-col items-center justify-center py-2 px-4 min-w-0 ${
            activeTab === 'pending' ? 'text-black' : 'text-gray-400'
          }`}
        >
          <List className="h-6 w-6 mb-1 mx-auto" />
          <span className="text-xs text-center">Pending Orders</span>
        </button>
        <button
          onClick={() => onTabChange('completed')}
          className={`flex flex-col items-center justify-center py-2 px-4 min-w-0 ${
            activeTab === 'completed' ? 'text-black' : 'text-gray-400'
          }`}
        >
          <Check className="h-6 w-6 mb-1 mx-auto" />
          <span className="text-xs text-center">Completed Orders</span>
        </button>
      </div>
    </div>
  );
};
