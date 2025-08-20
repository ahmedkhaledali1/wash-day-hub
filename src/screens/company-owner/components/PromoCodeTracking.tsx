import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { TrendingUp, Users, DollarSign, Tag, Search, Filter } from 'lucide-react';
import { formatCurrency, formatCompactCurrency } from '@/lib/currency';

interface PromoUsage {
  id: string;
  code: string;
  customerName: string;
  customerEmail: string;
  orderNumber: string;
  discountAmount: number;
  originalAmount: number;
  finalAmount: number;
  usedDate: string;
  status: 'applied' | 'expired' | 'invalid';
}

const PromoCodeTracking = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const promoUsageData: PromoUsage[] = [
    {
      id: '1',
      code: 'WINTER20',
      customerName: 'John Doe',
      customerEmail: 'john@example.com',
      orderNumber: 'ORD-20240101-001',
      discountAmount: 18,
      originalAmount: 90,
      finalAmount: 72,
      usedDate: '2024-01-15',
      status: 'applied'
    },
    {
      id: '2',
      code: 'NEWCUST15',
      customerName: 'Jane Smith',
      customerEmail: 'jane@example.com',
      orderNumber: 'ORD-20240102-001',
      discountAmount: 15,
      originalAmount: 113,
      finalAmount: 98,
      usedDate: '2024-01-16',
      status: 'applied'
    },
    {
      id: '3',
      code: 'EXPIRED10',
      customerName: 'Bob Wilson',
      customerEmail: 'bob@example.com',
      orderNumber: 'ORD-20240103-001',
      discountAmount: 0,
      originalAmount: 60,
      finalAmount: 60,
      usedDate: '2024-01-17',
      status: 'expired'
    }
  ];

  const stats = {
    totalCodesUsed: 45,
    totalDiscountGiven: 1875,
    averageDiscount: 42,
    topPerformingCode: 'WINTER20'
  };

  const filteredData = promoUsageData.filter(usage => {
    const matchesSearch = usage.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         usage.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         usage.orderNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || usage.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'applied': return 'bg-green-100 text-green-800';
      case 'expired': return 'bg-red-100 text-red-800';
      case 'invalid': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Promo Code Tracking</h2>
        <p className="text-gray-600">Monitor promo code usage and performance</p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Codes Used</CardTitle>
            <Tag className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalCodesUsed}</div>
            <p className="text-xs text-muted-foreground">
              +12% from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Discount Given</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCompactCurrency(stats.totalDiscountGiven)}</div>
            <p className="text-xs text-muted-foreground">
              +8% from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Discount</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCompactCurrency(stats.averageDiscount)}</div>
            <p className="text-xs text-muted-foreground">
              Per order discount
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Top Performing Code</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.topPerformingCode}</div>
            <p className="text-xs text-muted-foreground">
              Most used this month
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by code, customer, or order..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex items-center space-x-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="applied">Applied</SelectItem>
              <SelectItem value="expired">Expired</SelectItem>
              <SelectItem value="invalid">Invalid</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Usage Table */}
      <Card>
        <CardHeader>
          <CardTitle>Promo Code Usage Details</CardTitle>
          <CardDescription>
            Detailed breakdown of all promo code usage
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Promo Code</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Order Number</TableHead>
                <TableHead>Original Amount</TableHead>
                <TableHead>Discount</TableHead>
                <TableHead>Final Amount</TableHead>
                <TableHead>Date Used</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredData.map((usage) => (
                <TableRow key={usage.id}>
                  <TableCell>
                    <span className="font-mono text-sm bg-blue-50 px-2 py-1 rounded">
                      {usage.code}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium">{usage.customerName}</div>
                      <div className="text-sm text-muted-foreground">{usage.customerEmail}</div>
                    </div>
                  </TableCell>
                  <TableCell className="font-mono text-sm">{usage.orderNumber}</TableCell>
                  <TableCell>{formatCompactCurrency(usage.originalAmount)}</TableCell>
                  <TableCell className="text-green-600">-{formatCompactCurrency(usage.discountAmount)}</TableCell>
                  <TableCell className="font-medium">{formatCompactCurrency(usage.finalAmount)}</TableCell>
                  <TableCell>{new Date(usage.usedDate).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(usage.status)}>
                      {usage.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default PromoCodeTracking;
