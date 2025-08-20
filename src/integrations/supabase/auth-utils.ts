
import { supabase } from './client';
import { Session, User } from '@supabase/supabase-js';

export interface AuthState {
  user: User | null;
  session: Session | null;
  loading: boolean;
}

// Enhanced security constants
const SECURITY_CONFIG = {
  MAX_LOGIN_ATTEMPTS: 5,
  LOCKOUT_DURATION: 15 * 60 * 1000, // 15 minutes
  SESSION_CHECK_INTERVAL: 60 * 1000, // 1 minute
  SUSPICIOUS_ACTIVITY_THRESHOLD: 3,
} as const;

// Track failed login attempts for rate limiting
const loginAttempts = new Map<string, { count: number; lastAttempt: number }>();

// Comprehensive auth state cleanup utility
export const cleanupAuthState = () => {
  try {
    console.log('AuthUtils: Starting comprehensive auth state cleanup');
    
    // Remove all Supabase auth keys from localStorage
    Object.keys(localStorage).forEach((key) => {
      if (key.startsWith('supabase.auth.') || key.includes('sb-') || key.startsWith('supabase-auth-token')) {
        console.log('AuthUtils: Removing localStorage key:', key);
        localStorage.removeItem(key);
      }
    });
    
    // Remove from sessionStorage if available
    if (typeof sessionStorage !== 'undefined') {
      Object.keys(sessionStorage).forEach((key) => {
        if (key.startsWith('supabase.auth.') || key.includes('sb-') || key.startsWith('supabase-auth-token')) {
          console.log('AuthUtils: Removing sessionStorage key:', key);
          sessionStorage.removeItem(key);
        }
      });
    }
    
    console.log('AuthUtils: Auth state cleanup completed');
  } catch (error) {
    console.error('AuthUtils: Error during auth state cleanup:', error);
  }
};

// Enhanced rate limiting for authentication attempts
export const checkRateLimit = (identifier: string): boolean => {
  const now = Date.now();
  const attempts = loginAttempts.get(identifier);
  
  if (!attempts) {
    return true; // No previous attempts, allow
  }
  
  // Clear old attempts outside lockout window
  if (now - attempts.lastAttempt > SECURITY_CONFIG.LOCKOUT_DURATION) {
    loginAttempts.delete(identifier);
    return true;
  }
  
  // Check if user is locked out
  if (attempts.count >= SECURITY_CONFIG.MAX_LOGIN_ATTEMPTS) {
    console.warn('AuthUtils: Rate limit exceeded for identifier:', identifier);
    return false;
  }
  
  return true;
};

// Record failed authentication attempt
export const recordFailedAttempt = (identifier: string): void => {
  const now = Date.now();
  const attempts = loginAttempts.get(identifier) || { count: 0, lastAttempt: 0 };
  
  attempts.count += 1;
  attempts.lastAttempt = now;
  
  loginAttempts.set(identifier, attempts);
  
  console.warn('AuthUtils: Failed authentication attempt recorded:', {
    identifier,
    count: attempts.count,
    remaining: SECURITY_CONFIG.MAX_LOGIN_ATTEMPTS - attempts.count
  });
};

// Clear successful authentication attempts
export const clearFailedAttempts = (identifier: string): void => {
  loginAttempts.delete(identifier);
  console.log('AuthUtils: Cleared failed attempts for:', identifier);
};

// Session validation utility with enhanced security checks
export const validateSession = async (session: Session | null): Promise<boolean> => {
  if (!session) {
    console.log('AuthUtils: No session to validate');
    return false;
  }
  
  try {
    // Check if token is expired
    const now = Math.floor(Date.now() / 1000);
    if (session.expires_at && session.expires_at < now) {
      console.log('AuthUtils: Session token is expired');
      return false;
    }
    
    // Enhanced security: Check token integrity
    if (!session.access_token || !session.refresh_token) {
      console.warn('AuthUtils: Session missing required tokens');
      return false;
    }
    
    // Validate session with Supabase
    const { data: { user }, error } = await supabase.auth.getUser();
    
    if (error) {
      console.error('AuthUtils: Session validation failed:', error);
      return false;
    }
    
    if (!user) {
      console.log('AuthUtils: No user found for session');
      return false;
    }
    
    // Additional security check: Verify user is active
    if (user.email && !user.email_confirmed_at && user.app_metadata?.provider !== 'phone') {
      console.warn('AuthUtils: User email not confirmed');
      return false;
    }
    
    console.log('AuthUtils: Session validation successful');
    return true;
  } catch (error) {
    console.error('AuthUtils: Error validating session:', error);
    return false;
  }
};

// Enhanced sign out utility with security logging
export const performSignOut = async (): Promise<void> => {
  try {
    console.log('AuthUtils: Starting enhanced sign out process');
    
    // Clear any rate limiting data
    loginAttempts.clear();
    
    // First, clean up auth state
    cleanupAuthState();
    
    // Attempt global sign out
    try {
      await supabase.auth.signOut({ scope: 'global' });
      console.log('AuthUtils: Global sign out successful');
    } catch (signOutError) {
      console.error('AuthUtils: Global sign out failed, continuing anyway:', signOutError);
    }
    
    // Additional cleanup after sign out
    setTimeout(() => {
      cleanupAuthState();
    }, 100);
    
    console.log('AuthUtils: Enhanced sign out completed');
  } catch (error) {
    console.error('AuthUtils: Error during enhanced sign out:', error);
    // Still clean up state even if sign out fails
    cleanupAuthState();
  }
};

// Token refresh utility with enhanced error handling
export const refreshAuthToken = async (): Promise<boolean> => {
  try {
    console.log('AuthUtils: Attempting token refresh');
    
    const { data: { session }, error } = await supabase.auth.refreshSession();
    
    if (error) {
      console.error('AuthUtils: Token refresh failed:', error);
      return false;
    }
    
    if (!session) {
      console.log('AuthUtils: No session returned from refresh');
      return false;
    }
    
    console.log('AuthUtils: Token refresh successful');
    return true;
  } catch (error) {
    console.error('AuthUtils: Exception during token refresh:', error);
    return false;
  }
};

// Enhanced session heartbeat with security monitoring
export const startSessionHeartbeat = (
  onSessionLost: () => void,
  intervalMs: number = SECURITY_CONFIG.SESSION_CHECK_INTERVAL
): (() => void) => {
  console.log('AuthUtils: Starting enhanced session heartbeat');
  
  let suspiciousActivityCount = 0;
  
  const intervalId = setInterval(async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        console.log('AuthUtils: Heartbeat detected session loss');
        suspiciousActivityCount++;
        
        if (suspiciousActivityCount >= SECURITY_CONFIG.SUSPICIOUS_ACTIVITY_THRESHOLD) {
          console.warn('AuthUtils: Suspicious activity detected - multiple session losses');
        }
        
        onSessionLost();
        return;
      }
      
      const isValid = await validateSession(session);
      if (!isValid) {
        console.log('AuthUtils: Heartbeat detected invalid session');
        suspiciousActivityCount++;
        onSessionLost();
      } else {
        // Reset suspicious activity counter on successful validation
        suspiciousActivityCount = 0;
      }
    } catch (error) {
      console.error('AuthUtils: Error in session heartbeat:', error);
      suspiciousActivityCount++;
      
      // Don't trigger session lost on network errors, but monitor frequency
      if (suspiciousActivityCount >= SECURITY_CONFIG.SUSPICIOUS_ACTIVITY_THRESHOLD) {
        console.warn('AuthUtils: Frequent session validation errors detected');
      }
    }
  }, intervalMs);
  
  // Return cleanup function
  return () => {
    console.log('AuthUtils: Stopping session heartbeat');
    clearInterval(intervalId);
  };
};

// Security monitoring utility
export const logSecurityEvent = (event: string, details: Record<string, any> = {}) => {
  const timestamp = new Date().toISOString();
  const logEntry = {
    timestamp,
    event,
    details,
    userAgent: navigator.userAgent,
    url: window.location.href
  };
  
  console.warn('AuthUtils: Security Event:', logEntry);
  
  // In production, you might want to send this to a monitoring service
  if (process.env.NODE_ENV === 'production') {
    // Send to monitoring service
    // Example: sendToMonitoringService(logEntry);
  }
};

// Input sanitization utility
export const sanitizeInput = (input: string): string => {
  if (!input || typeof input !== 'string') {
    return '';
  }
  
  // Remove potentially dangerous characters and normalize
  return input
    .trim()
    .replace(/[<>\"'&]/g, '') // Remove HTML/script injection chars  
    .replace(/\s+/g, ' ') // Normalize whitespace
    .substring(0, 500); // Limit length
};

// Phone number validation with enhanced security
export const validatePhoneNumber = (phone: string): boolean => {
  if (!phone || typeof phone !== 'string') {
    return false;
  }
  
  const sanitized = sanitizeInput(phone);
  
  // Enhanced phone validation - must be reasonable format
  const phoneRegex = /^\+?[1-9]\d{1,14}$/;
  
  if (!phoneRegex.test(sanitized.replace(/[\s\-\(\)]/g, ''))) {
    logSecurityEvent('invalid_phone_format', { phone: sanitized });
    return false;
  }
  
  return true;
};

// OTP validation with enhanced security
export const validateOTP = (otp: string): boolean => {
  if (!otp || typeof otp !== 'string') {
    return false;
  }
  
  const sanitized = sanitizeInput(otp);
  
  // OTP must be exactly 6 digits
  const otpRegex = /^\d{6}$/;
  
  if (!otpRegex.test(sanitized)) {
    logSecurityEvent('invalid_otp_format', { otp: sanitized });
    return false;
  }
  
  return true;
};

