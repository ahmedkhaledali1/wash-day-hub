
import React, { useState, useEffect } from 'react';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/components/auth/AuthProvider';
import { useOrderStatuses } from '@/hooks/useOrderStatuses';

export interface StatusSelection {
  primaryStatus: string;
  subStatus?: string;
  displayStatus: string;
}

interface StatusSelectorProps {
  value?: StatusSelection;
  onChange: (status: StatusSelection) => void;
  disabled?: boolean;
}

export const StatusSelector: React.FC<StatusSelectorProps> = ({
  value,
  onChange,
  disabled = false
}) => {
  const { profile } = useAuth();
  const { statuses, subStatuses, loading } = useOrderStatuses(profile?.company_id || null);
  const [selectedPrimary, setSelectedPrimary] = useState<string>(value?.primaryStatus || '');
  const [selectedSub, setSelectedSub] = useState<string>(value?.subStatus || '');

  useEffect(() => {
    if (value) {
      setSelectedPrimary(value.primaryStatus);
      setSelectedSub(value.subStatus || '');
    }
  }, [value]);

  const handlePrimaryChange = (primaryStatus: string) => {
    setSelectedPrimary(primaryStatus);
    
    const isOtherStatus = statuses.find(s => s.slug === primaryStatus)?.slug === 'other';
    
    if (!isOtherStatus) {
      // Clear sub-status and emit the primary status
      setSelectedSub('');
      const statusName = statuses.find(s => s.slug === primaryStatus)?.name || primaryStatus;
      onChange({
        primaryStatus,
        displayStatus: statusName
      });
    } else {
      // Reset sub-status when "Other" is selected
      setSelectedSub('');
    }
  };

  const handleSubChange = (subStatus: string) => {
    setSelectedSub(subStatus);
    const subStatusObj = subStatuses.find(s => s.slug === subStatus);
    onChange({
      primaryStatus: 'other',
      subStatus,
      displayStatus: subStatusObj?.name || subStatus
    });
  };

  const getSubStatusTag = (subStatusSlug: string) => {
    const found = subStatuses.find(s => s.slug === subStatusSlug);
    return found ? `${found.category.replace('_', ' ')} - ${found.name}` : '';
  };

  const isOtherSelected = statuses.find(s => s.slug === selectedPrimary)?.slug === 'other';
  const filteredSubStatuses = subStatuses.filter(s => s.is_visible);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-4">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-900"></div>
        <span className="ml-2">Loading statuses...</span>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Primary Status</CardTitle>
        </CardHeader>
        <CardContent>
          <RadioGroup
            value={selectedPrimary}
            onValueChange={handlePrimaryChange}
            disabled={disabled}
            className="space-y-2"
          >
            {statuses.map((status) => (
              <div key={status.id} className="flex items-center space-x-2">
                <RadioGroupItem value={status.slug} id={`primary-${status.id}`} />
                <Label 
                  htmlFor={`primary-${status.id}`} 
                  className="text-sm font-normal cursor-pointer flex items-center space-x-2"
                >
                  <div 
                    className="w-3 h-3 rounded-full border border-gray-300" 
                    style={{ backgroundColor: status.color }}
                  />
                  <span>{status.name}</span>
                </Label>
              </div>
            ))}
          </RadioGroup>
        </CardContent>
      </Card>

      {isOtherSelected && filteredSubStatuses.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Sub-Status</CardTitle>
          </CardHeader>
          <CardContent>
            <RadioGroup
              value={selectedSub}
              onValueChange={handleSubChange}
              disabled={disabled}
              className="space-y-3"
            >
              {/* Group sub-statuses by category */}
              {['payment', 'customer_issues', 'delays', 'general'].map(category => {
                const categorySubStatuses = filteredSubStatuses.filter(s => s.category === category);
                if (categorySubStatuses.length === 0) return null;

                return (
                  <div key={category} className="space-y-2">
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                      {category.replace('_', ' ')}
                    </p>
                    {categorySubStatuses.map((subStatus) => (
                      <div key={subStatus.id} className="space-y-1 ml-2">
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value={subStatus.slug} id={`sub-${subStatus.id}`} />
                          <Label 
                            htmlFor={`sub-${subStatus.id}`} 
                            className="text-sm font-normal cursor-pointer flex items-center space-x-2"
                          >
                            <div 
                              className="w-3 h-3 rounded-full border border-gray-300" 
                              style={{ backgroundColor: subStatus.color }}
                            />
                            {subStatus.icon && <span>{subStatus.icon}</span>}
                            <span>{subStatus.name}</span>
                          </Label>
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })}
            </RadioGroup>
          </CardContent>
        </Card>
      )}

      {/* Status Summary */}
      {(selectedPrimary && !isOtherSelected) || (isOtherSelected && selectedSub) ? (
        <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
          <p className="text-sm font-medium text-blue-900">Selected Status:</p>
          <p className="text-sm text-blue-700">
            {isOtherSelected ? 
              subStatuses.find(s => s.slug === selectedSub)?.name : 
              statuses.find(s => s.slug === selectedPrimary)?.name
            }
            {isOtherSelected && selectedSub && (
              <span className="text-xs text-blue-600 block mt-1">
                {getSubStatusTag(selectedSub)}
              </span>
            )}
          </p>
        </div>
      ) : null}
    </div>
  );
};
