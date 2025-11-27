import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export interface UserProfile {
  id: string;
  user_type: 'admin' | 'seller' | 'cashier';
  seller_id?: string;
  must_change_password: boolean;
}

export interface PrometUser {
  id: string;
  email: string;
  profile: UserProfile;
}

export function usePrometAuth() {
  const [user, setUser] = useState<PrometUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkUser();

    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session?.user) {
        await loadUserProfile(session.user.id, session.user.email || '');
      } else if (event === 'SIGNED_OUT') {
        setUser(null);
      }
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  async function checkUser() {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        await loadUserProfile(session.user.id, session.user.email || '');
      }
    } catch (error) {
      console.error('Error checking user:', error);
    } finally {
      setLoading(false);
    }
  }

  async function loadUserProfile(userId: string, email: string) {
    try {
      const { data: profile, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (error) throw error;

      if (profile) {
        setUser({
          id: userId,
          email,
          profile: profile as UserProfile
        });

        await supabase
          .from('user_profiles')
          .update({ last_login: new Date().toISOString() })
          .eq('id', userId);
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    }
  }

  async function login(email: string, password: string) {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) throw error;

      if (data.user) {
        await loadUserProfile(data.user.id, email);
        return { success: true };
      }

      return { success: false, error: 'Login falhou' };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  async function logout() {
    try {
      await supabase.auth.signOut();
      setUser(null);
    } catch (error) {
      console.error('Error logging out:', error);
    }
  }

  async function changePassword(newPassword: string) {
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword
      });

      if (error) throw error;

      if (user) {
        await supabase
          .from('user_profiles')
          .update({ must_change_password: false })
          .eq('id', user.id);

        setUser({
          ...user,
          profile: {
            ...user.profile,
            must_change_password: false
          }
        });
      }

      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  return {
    user,
    loading,
    login,
    logout,
    changePassword,
    isAdmin: user?.profile.user_type === 'admin',
    isSeller: user?.profile.user_type === 'seller',
    isCashier: user?.profile.user_type === 'cashier',
    mustChangePassword: user?.profile.must_change_password || false
  };
}
