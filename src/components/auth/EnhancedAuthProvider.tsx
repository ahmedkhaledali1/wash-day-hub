
import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { Database } from '@/integrations/supabase/types';
import { 
  cleanupAuthState, 
  validateSession, 
  performSignOut, 
  refreshAuthToken,
  startSessionHeartbeat,
  AuthState 
} from '@/integrations/supabase/auth-utils';

type Profile = Database['public']['Tables']['profiles']['Row'];

interface EnhancedAuthContextType extends AuthState {
  profile: Profile | null;
  signOut: () => Promise<void>;
  refreshSession: () => Promise<boolean>;
  isSessionValid: boolean;
}

const EnhancedAuthContext = createContext<EnhancedAuthContextType | undefined>(undefined);

export const useEnhancedAuth = () => {
  const context = useContext(EnhancedAuthContext);
  if (context === undefined) {
    throw new Error('useEnhancedAuth must be used within an EnhancedAuthProvider');
  }
  return context;
};

const createMissingProfile = async (user: User) => {
  console.log('EnhancedAuthProvider: Creating missing profile for user:', user.id);
  
  try {
    const { data, error } = await supabase
      .from('profiles')
      .insert({
        id: user.id,
        email: user.email || '',
        first_name: user.user_metadata?.first_name || '',
        last_name: user.user_metadata?.last_name || '',
        role: 'customer'
      })
      .select()
      .single();

    if (error) {
      console.error('EnhancedAuthProvider: Error creating profile:', error);
      return null;
    }

    console.log('EnhancedAuthProvider: Profile created successfully:', data);
    return data;
  } catch (error) {
    console.error('EnhancedAuthProvider: Exception creating profile:', error);
    return null;
  }
};

export const EnhancedAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSessionValid, setIsSessionValid] = useState(false);
  
  const isFetchingProfile = useRef(false);
  const isInitialized = useRef(false);
  const heartbeatCleanup = useRef<(() => void) | null>(null);
  const retryTimeouts = useRef<Set<NodeJS.Timeout>>(new Set());

  const clearAllTimeouts = useCallback(() => {
    retryTimeouts.current.forEach(timeout => clearTimeout(timeout));
    retryTimeouts.current.clear();
  }, []);

  const fetchProfile = useCallback(async (userId: string, user: User) => {
    if (isFetchingProfile.current) {
      console.log('EnhancedAuthProvider: Profile fetch already in progress, skipping');
      return;
    }

    console.log('EnhancedAuthProvider: Starting profile fetch for user:', userId);
    isFetchingProfile.current = true;
    
    try {
      const queryPromise = supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();
      
      const timeoutPromise = new Promise((_, reject) => {
        const timeout = setTimeout(() => reject(new Error('Query timeout')), 10000);
        retryTimeouts.current.add(timeout);
      });
      
      const result = await Promise.race([queryPromise, timeoutPromise]);
      const { data, error } = result as any;
      
      console.log('EnhancedAuthProvider: Profile query completed', { data, error });
      
      if (error) {
        if (error.code === 'PGRST116') {
          console.log('EnhancedAuthProvider: No profile found - attempting to create one');
          const newProfile = await createMissingProfile(user);
          if (newProfile) {
            console.log('EnhancedAuthProvider: Profile created and set:', newProfile);
            setProfile(newProfile);
          } else {
            console.error('EnhancedAuthProvider: Failed to create profile');
            setProfile(null);
          }
        } else {
          console.error('EnhancedAuthProvider: Error fetching profile:', error);
          setProfile(null);
        }
      } else {
        console.log('EnhancedAuthProvider: Profile fetched successfully:', data);
        setProfile(data);
      }
    } catch (error) {
      console.error('EnhancedAuthProvider: Exception in fetchProfile:', error);
      
      if (error instanceof Error && error.message === 'Query timeout') {
        console.error('EnhancedAuthProvider: Profile query timed out - will retry');
        // Schedule retry
        const retryTimeout = setTimeout(() => {
          if (user && !isFetchingProfile.current) {
            fetchProfile(userId, user);
          }
        }, 2000);
        retryTimeouts.current.add(retryTimeout);
      }
      
      setProfile(null);
    } finally {
      isFetchingProfile.current = false;
    }
  }, []);

  const handleSessionLost = useCallback(async () => {
    console.log('EnhancedAuthProvider: Session lost detected, cleaning up');
    
    // Clear all timeouts
    clearAllTimeouts();
    
    // Clean up state
    setUser(null);
    setSession(null);
    setProfile(null);
    setIsSessionValid(false);
    isFetchingProfile.current = false;
    
    // Clean up auth storage
    cleanupAuthState();
    
    // Redirect to auth page
    if (window.location.pathname !== '/auth' && window.location.pathname !== '/customer-auth') {
      console.log('EnhancedAuthProvider: Redirecting to auth due to session loss');
      window.location.href = '/auth';
    }
  }, [clearAllTimeouts]);

  const refreshSession = useCallback(async (): Promise<boolean> => {
    console.log('EnhancedAuthProvider: Manual session refresh requested');
    return await refreshAuthToken();
  }, []);

  const signOut = useCallback(async () => {
    try {
      console.log('EnhancedAuthProvider: Starting enhanced sign out');
      setLoading(true);
      
      // Clear all timeouts
      clearAllTimeouts();
      
      // Stop heartbeat
      if (heartbeatCleanup.current) {
        heartbeatCleanup.current();
        heartbeatCleanup.current = null;
      }
      
      // Clear state
      setUser(null);
      setSession(null);
      setProfile(null);
      setIsSessionValid(false);
      isFetchingProfile.current = false;
      
      // Perform enhanced sign out
      await performSignOut();
      
      console.log('EnhancedAuthProvider: Enhanced sign out completed');
      
      // Force page reload for clean state
      window.location.href = '/auth';
      
    } catch (error) {
      console.error('EnhancedAuthProvider: Error in enhanced signOut:', error);
      // Force redirect anyway
      window.location.href = '/auth';
    } finally {
      setLoading(false);
    }
  }, [clearAllTimeouts]);

  useEffect(() => {
    if (isInitialized.current) return;
    
    console.log('EnhancedAuthProvider: Initializing enhanced auth system');
    isInitialized.current = true;
    
    let mounted = true;
    
    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (!mounted) return;
        
        console.log('EnhancedAuthProvider: Auth state changed:', event, 'User ID:', session?.user?.id);
        
        // Update session and user
        setSession(session);
        setUser(session?.user ?? null);
        
        if (session?.user) {
          // Validate session
          const isValid = await validateSession(session);
          setIsSessionValid(isValid);
          
          if (isValid && !isFetchingProfile.current) {
            console.log('EnhancedAuthProvider: Valid session, fetching profile');
            // Defer profile fetch to prevent conflicts
            setTimeout(() => {
              if (mounted && !isFetchingProfile.current) {
                fetchProfile(session.user.id, session.user);
              }
            }, 100);
          } else if (!isValid) {
            console.log('EnhancedAuthProvider: Invalid session detected');
            handleSessionLost();
            return;
          }
          
          // Start session heartbeat
          if (heartbeatCleanup.current) {
            heartbeatCleanup.current();
          }
          heartbeatCleanup.current = startSessionHeartbeat(handleSessionLost, 60000);
          
        } else {
          console.log('EnhancedAuthProvider: No user, clearing profile and stopping heartbeat');
          setProfile(null);
          setIsSessionValid(false);
          isFetchingProfile.current = false;
          
          // Stop heartbeat
          if (heartbeatCleanup.current) {
            heartbeatCleanup.current();
            heartbeatCleanup.current = null;
          }
          
          setLoading(false);
        }
      }
    );

    // Check for existing session
    const getInitialSession = async () => {
      try {
        console.log('EnhancedAuthProvider: Checking for existing session');
        
        const { data: { session }, error } = await supabase.auth.getSession();
        
        if (!mounted) return;
        
        if (error) {
          console.error('EnhancedAuthProvider: Error getting session:', error);
          cleanupAuthState();
          setLoading(false);
          return;
        }

        console.log('EnhancedAuthProvider: Initial session check - User ID:', session?.user?.id);
        
        if (session?.user) {
          // Validate the existing session
          const isValid = await validateSession(session);
          console.log('EnhancedAuthProvider: Initial session validation:', isValid);
          
          if (!isValid) {
            console.log('EnhancedAuthProvider: Initial session invalid, cleaning up');
            cleanupAuthState();
            setLoading(false);
            return;
          }
          
          setSession(session);
          setUser(session.user);
          setIsSessionValid(true);
          
          // Defer profile fetch
          setTimeout(() => {
            if (mounted && !isFetchingProfile.current) {
              fetchProfile(session.user.id, session.user);
            }
          }, 100);
          
          // Start heartbeat
          heartbeatCleanup.current = startSessionHeartbeat(handleSessionLost, 60000);
        } else {
          console.log('EnhancedAuthProvider: No initial session');
          setLoading(false);
        }
      } catch (error) {
        console.error('EnhancedAuthProvider: Error in getInitialSession:', error);
        if (mounted) {
          cleanupAuthState();
          setLoading(false);
        }
      }
    };

    getInitialSession();

    return () => {
      mounted = false;
      console.log('EnhancedAuthProvider: Cleaning up auth subscription and timers');
      subscription.unsubscribe();
      
      if (heartbeatCleanup.current) {
        heartbeatCleanup.current();
      }
      
      clearAllTimeouts();
    };
  }, [fetchProfile, handleSessionLost, clearAllTimeouts]);

  // Update loading state when profile fetch completes
  useEffect(() => {
    if (user && profile !== null) {
      setLoading(false);
    } else if (!user) {
      setLoading(false);
    }
  }, [user, profile]);

  const value = {
    user,
    session,
    profile,
    loading,
    isSessionValid,
    signOut,
    refreshSession,
  };

  console.log('EnhancedAuthProvider: Rendering with state:', { 
    hasUser: !!user, 
    hasProfile: !!profile, 
    loading,
    isSessionValid,
    isFetching: isFetchingProfile.current,
    userEmail: user?.email,
    profileRole: profile?.role 
  });

  return <EnhancedAuthContext.Provider value={value}>{children}</EnhancedAuthContext.Provider>;
};
