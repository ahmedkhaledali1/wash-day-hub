
export interface CustomerData {
  firstName: string;
  lastName: string;
  email?: string;
}

export interface VerifyOTPRequest {
  phoneNumber: string;
  otpCode: string;
  companyId?: string;
  customerData?: CustomerData;
  orderId?: string;
  isCustomerLogin?: boolean;
}
