
import { VerifyOTPRequest } from './types.ts';

export const validateRequest = (request: VerifyOTPRequest): string | null => {
  const { phoneNumber, otpCode, companyId, isCustomerLogin } = request;

  if (!phoneNumber || !phoneNumber.trim()) {
    return 'Phone number is required';
  }

  if (!otpCode || !otpCode.trim()) {
    return 'OTP code is required';
  }

  // For customer login, companyId might be resolved from the customer's profile
  // so we don't require it in the initial request
  if (!isCustomerLogin && (!companyId || !companyId.trim())) {
    return 'Company ID is required';
  }

  return null;
};
