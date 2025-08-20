
import { useState, useEffect } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { performSignOut } from '@/integrations/supabase/auth-utils';

interface Profile {
  id: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
  role: 'super_admin' | 'company_admin' | 'employee' | 'customer';
  company_id: string | null;
  phone: string | null;
  phone_number: string | null;
  is_active: boolean;
}

interface AuthState {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  error: string | null;
  profileError: string | null;
}

export const useAuthState = () => {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    session: null,
    profile: null,
    loading: true,
    error: null,
    profileError: null
  });

  const fetchProfile = async (userId: string): Promise<Profile | null> => {
    try {
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) {
        console.error('Error fetching profile:', error);
        setAuthState(prev => ({ ...prev, profileError: error.message }));
        return null;
      }

      setAuthState(prev => ({ ...prev, profileError: null }));
      return profile;
    } catch (error) {
      console.error('Exception fetching profile:', error);
      setAuthState(prev => ({ ...prev, profileError: 'Failed to fetch profile' }));
      return null;
    }
  };

  const retryProfileFetch = async () => {
    const currentUser = authState.user;
    if (currentUser) {
      console.log('Retrying profile fetch for user:', currentUser.id);
      setAuthState(prev => ({ ...prev, loading: true, profileError: null }));
      const profile = await fetchProfile(currentUser.id);
      setAuthState(prev => ({
        ...prev,
        profile,
        loading: false
      }));
    }
  };

  const handleAuthStateChange = async (session: Session | null) => {
    console.log('Auth state changed, session:', !!session);
    
    setAuthState(prev => ({
      ...prev,
      session,
      user: session?.user || null,
      loading: true,
      error: null,
      profileError: null
    }));

    if (session?.user) {
      const profile = await fetchProfile(session.user.id);
      setAuthState(prev => ({
        ...prev,
        profile,
        loading: false
      }));
    } else {
      setAuthState(prev => ({
        ...prev,
        profile: null,
        loading: false
      }));
    }
  };

  const signOut = async () => {
    try {
      console.log('Signing out user');
      await performSignOut();
      setAuthState({
        user: null,
        session: null,
        profile: null,
        loading: false,
        error: null,
        profileError: null
      });
    } catch (error) {
      console.error('Error signing out:', error);
      setAuthState(prev => ({
        ...prev,
        error: 'Failed to sign out'
      }));
    }
  };

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      handleAuthStateChange(session);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        console.log('Auth event:', event);
        handleAuthStateChange(session);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  return {
    ...authState,
    signOut,
    retryProfileFetch
  };
};
