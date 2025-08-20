
import React from 'react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Search, Calendar, Filter, Download } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface SubscriptionPlan {
  id: string;
  name: string;
}

interface FilterState {
  searchTerm: string;
  statusFilter: string;
  planFilter: string;
  billingFilter: string;
  expirationFilter: string;
  startDateFrom: string;
  startDateTo: string;
  endDateFrom: string;
  endDateTo: string;
}

interface AdvancedSubscriptionFiltersProps {
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
  plans: SubscriptionPlan[];
  onExport: () => void;
  totalCount: number;
  filteredCount: number;
}

const AdvancedSubscriptionFilters = ({
  filters,
  onFiltersChange,
  plans,
  onExport,
  totalCount,
  filteredCount
}: AdvancedSubscriptionFiltersProps) => {
  const updateFilter = (key: keyof FilterState, value: string) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  const clearFilters = () => {
    onFiltersChange({
      searchTerm: '',
      statusFilter: 'all',
      planFilter: 'all',
      billingFilter: 'all',
      expirationFilter: 'all',
      startDateFrom: '',
      startDateTo: '',
      endDateFrom: '',
      endDateTo: ''
    });
  };

  const getActiveFiltersCount = () => {
    let count = 0;
    if (filters.searchTerm) count++;
    if (filters.statusFilter !== 'all') count++;
    if (filters.planFilter !== 'all') count++;
    if (filters.billingFilter !== 'all') count++;
    if (filters.expirationFilter !== 'all') count++;
    if (filters.startDateFrom) count++;
    if (filters.startDateTo) count++;
    if (filters.endDateFrom) count++;
    if (filters.endDateTo) count++;
    return count;
  };

  return (
    <Card>
      <CardContent className="p-4">
        <div className="space-y-4">
          {/* Search and Primary Filters */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search companies..."
                value={filters.searchTerm}
                onChange={(e) => updateFilter('searchTerm', e.target.value)}
                className="pl-10"
              />
            </div>

            <Select value={filters.statusFilter} onValueChange={(value) => updateFilter('statusFilter', value)}>
              <SelectTrigger>
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="expired">Expired</SelectItem>
                <SelectItem value="suspended">Suspended</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filters.planFilter} onValueChange={(value) => updateFilter('planFilter', value)}>
              <SelectTrigger>
                <SelectValue placeholder="Plan" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Plans</SelectItem>
                {plans.map((plan) => (
                  <SelectItem key={plan.id} value={plan.id}>{plan.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={filters.billingFilter} onValueChange={(value) => updateFilter('billingFilter', value)}>
              <SelectTrigger>
                <SelectValue placeholder="Billing" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Billing</SelectItem>
                <SelectItem value="monthly">Monthly</SelectItem>
                <SelectItem value="annual">Annual</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filters.expirationFilter} onValueChange={(value) => updateFilter('expirationFilter', value)}>
              <SelectTrigger>
                <SelectValue placeholder="Expiration" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="expired">Expired</SelectItem>
                <SelectItem value="expiring_soon">Expiring Soon (30 days)</SelectItem>
                <SelectItem value="expiring_week">Expiring This Week</SelectItem>
                <SelectItem value="active_long">Active (90+ days)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Date Range Filters */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">Start Date From</label>
              <Input
                type="date"
                value={filters.startDateFrom}
                onChange={(e) => updateFilter('startDateFrom', e.target.value)}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">Start Date To</label>
              <Input
                type="date"
                value={filters.startDateTo}
                onChange={(e) => updateFilter('startDateTo', e.target.value)}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">End Date From</label>
              <Input
                type="date"
                value={filters.endDateFrom}
                onChange={(e) => updateFilter('endDateFrom', e.target.value)}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">End Date To</label>
              <Input
                type="date"
                value={filters.endDateTo}
                onChange={(e) => updateFilter('endDateTo', e.target.value)}
              />
            </div>
          </div>

          {/* Filter Actions and Stats */}
          <div className="flex items-center justify-between pt-2 border-t">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-gray-500" />
                <span className="text-sm text-gray-600">
                  Showing {filteredCount} of {totalCount} subscriptions
                </span>
                {getActiveFiltersCount() > 0 && (
                  <Badge variant="secondary">
                    {getActiveFiltersCount()} filters active
                  </Badge>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={clearFilters}>
                Clear Filters
              </Button>
              <Button variant="outline" size="sm" onClick={onExport}>
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default AdvancedSubscriptionFilters;
