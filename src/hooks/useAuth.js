import { useCallback, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';

export function useAuth() {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const fetchProfile = useCallback(async (user) => {
    if (!supabase || !user) {
      setProfile(null);
      return null;
    }

    const fetchRow = async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, email, full_name, role')
        .eq('id', user.id)
        .maybeSingle();
      return { data, error };
    };

    let { data, error } = await fetchRow();

    // Allow DB trigger a brief moment on fresh Sign Up before falling back
    if (!data && !error) {
      await new Promise((r) => setTimeout(r, 350));
      ({ data, error } = await fetchRow());
    }

    if (error || !data) {
      const fallback = {
        id: user.id,
        email: user.email || '',
        full_name: user.user_metadata?.full_name || user.email || 'Student',
        role: 'student',
      };
      setProfile(fallback);
      return fallback;
    }

    setProfile(data);
    return data;
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthLoading(false);
      return undefined;
    }

    let isMounted = true;

    supabase.auth.getSession().then(async ({ data }) => {
      if (!isMounted) return;
      const currentSession = data?.session || null;
      setSession(currentSession);
      if (currentSession?.user) {
        await fetchProfile(currentSession.user);
      } else {
        setProfile(null);
      }
      if (isMounted) setAuthLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!isMounted) return;
      setSession(nextSession);
      if (nextSession?.user) {
        fetchProfile(nextSession.user);
      } else {
        setProfile(null);
      }
    });

    return () => {
      isMounted = false;
      subscription?.unsubscribe();
    };
  }, [fetchProfile]);

  const signIn = async ({ email, password }) => {
    if (!supabase) throw new Error('Supabase is not configured.');
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) throw error;
    if (data?.user) {
      await fetchProfile(data.user);
    }
    return data;
  };

  const signUp = async ({ fullName, email, password }) => {
    if (!supabase) throw new Error('Supabase is not configured.');
    const cleanName = fullName.trim();
    const cleanEmail = email.trim();

    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        data: {
          full_name: cleanName,
        },
      },
    });
    if (error) throw error;

    // If Supabase project has email confirmation disabled, session is returned immediately.
    // If session wasn't returned, try immediate password sign-in when confirmations are disabled/auto-confirmed.
    let activeSession = data?.session || null;
    let activeUser = data?.user || null;

    if (!activeSession) {
      const { data: loginData, error: loginError } =
        await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
      if (!loginError && loginData?.session) {
        activeSession = loginData.session;
        activeUser = loginData.user;
      }
    }

    if (activeSession && activeUser) {
      setSession(activeSession);
      await fetchProfile(activeUser);
    }

    return { ...data, session: activeSession, user: activeUser };
  };

  const signOut = async () => {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setSession(null);
    setProfile(null);
  };

  return {
    session,
    user: session?.user || null,
    profile,
    authLoading,
    signIn,
    signUp,
    signOut,
    refreshProfile: () => fetchProfile(session?.user),
  };
}
