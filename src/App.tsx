
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/components/auth/AuthProvider";
import { CompanyDomainProvider } from "@/components/customer/CompanyDomainProvider";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import NotFound from "./pages/NotFound";
import CompanyAdminSignup from "@/components/dashboard/CompanyAdminSignup";
import EmployeeSignup from "@/components/dashboard/EmployeeSignup";
import CompanySpecificCustomerOnboarding from "@/components/customer/CompanySpecificCustomerOnboarding";
import { CompanySpecificCustomerRoute } from "@/components/customer/CompanySpecificCustomerRoute";
import CompanySpecificCustomerDashboard from "@/components/customer/CompanySpecificCustomerDashboard";
import CustomerAuth from "@/components/customer/CustomerAuth";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<Auth />} />
            {/* Separate customer authentication route */}
            <Route path="/customer-auth" element={<CustomerAuth />} />
            <Route path="/signup/company-admin/:token" element={<CompanyAdminSignup />} />
            <Route path="/signup/employee/:token" element={<EmployeeSignup />} />
            {/* Company-specific customer QR route */}
            <Route path="/qr/:token" element={
              <CompanyDomainProvider>
                <CompanySpecificCustomerOnboarding />
              </CompanyDomainProvider>
            } />
            {/* Company-specific customer dashboard - only for actual customers */}
            <Route path="/customer" element={
              <CompanyDomainProvider>
                <CompanySpecificCustomerRoute>
                  <CompanySpecificCustomerDashboard />
                </CompanySpecificCustomerRoute>
              </CompanyDomainProvider>
            } />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
