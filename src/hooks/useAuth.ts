import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Seller } from '../types';

export function useAuth() {
  const [user, setUser] = useState<Seller | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkUser();

    const timeout = setTimeout(() => {
      if (loading) {
        console.warn('Auth check timed out, proceeding without user');
        setLoading(false);
      }
    }, 5000);

    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (session?.user) {
          await fetchUserProfile(session.user.email!);
        } else {
          setUser(null);
        }
      }
    );

    return () => {
      clearTimeout(timeout);
      authListener.subscription.unsubscribe();
    };
  }, []);

  async function checkUser() {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        await fetchUserProfile(session.user.email!);
      }
    } catch (error) {
      console.error('Error checking user:', error);
    } finally {
      setLoading(false);
    }
  }

  async function fetchUserProfile(email: string) {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('email', email)
        .maybeSingle();

      if (error) throw error;
      setUser(data);
    } catch (error) {
      console.error('Error fetching user profile:', error);
      setUser(null);
    }
  }

  async function signIn(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;

    if (data.user) {
      await fetchUserProfile(email);
    }

    return data;
  }

  async function signUp(email: string, password: string, name: string, role: 'seller' | 'owner') {
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
    });

    if (authError) throw authError;

    if (authData.user) {
      const { error: profileError } = await supabase
        .from('users')
        .insert({
          id: authData.user.id,
          email,
          name,
          role,
        });

      if (profileError) throw profileError;
      await fetchUserProfile(email);
    }

    return authData;
  }

  async function signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setUser(null);
  }

  return {
    user,
    loading,
    signIn,
    signUp,
    signOut,
  };
}
