
import { create } from 'zustand';
import { AuthUser } from './types';
import { supabase } from '../../lib/supabaseClient';
import { authApi } from './api';

interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (user: AuthUser) => void;
  logout: () => Promise<void>;
  initialize: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  login: (user) => set({ user, isAuthenticated: true, isLoading: false }),

  logout: async () => {
    set({ isLoading: true });
    try {
      await authApi.signOut();
      set({ user: null, isAuthenticated: false });
    } finally {
      set({ isLoading: false });
    }
  },

  initialize: async () => {
    console.log("🔐 Starting Auth Initialization...");
    set({ isLoading: true });
    try {
      console.log("🔍 Fetching session from Supabase...");
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();

      if (sessionError) {
        console.error("❌ Session fetch error:", sessionError);
        throw sessionError;
      }

      console.log("📅 Session data:", session ? `User: ${session.user.email}` : "No active session");

      if (session?.user) {
        console.log("👤 User found, fetching profile for ID:", session.user.id);
        const { data: profile, error: profileError } = await authApi.getProfile(session.user.id);

        if (profileError) {
          console.error("❌ Profile fetch error:", profileError);

          if (profileError.code === 'PGRST116') {
            console.warn("🛠️ Attempting to heal missing profile via RPC...");
            const { data: recoveryResult, error: recoveryError } = await supabase.rpc('recover_account');

            if (!recoveryError && (recoveryResult as any)?.success) {
              console.log("✅ Account recovered successfully");
              // Retry fetch
              const { data: retryProfile } = await authApi.getProfile(session.user.id);
              if (retryProfile) {
                set({ user: retryProfile as any, isAuthenticated: true });
                return;
              }
            } else {
              console.error("💥 Recovery failed:", recoveryError || (recoveryResult as any)?.error);
            }
          }
        }

        if (profile) {
          console.log("✅ Profile fetched successfully:", (profile as any).full_name);
          set({ user: profile as any, isAuthenticated: true });
        } else {
          console.warn("⚠️ No profile found for active session.");
          set({ user: null, isAuthenticated: false });
        }
      } else {
        console.log("ℹ️ No user session. Redirecting to guest mode.");
        set({ user: null, isAuthenticated: false });
      }
    } catch (error) {
      console.error("🚨 Critical Auth initialization error:", error);
      set({ user: null, isAuthenticated: false });
    } finally {
      console.log("🏁 Auth Initialization Finished. isLoading set to false.");
      set({ isLoading: false });
    }

    // Failsafe: Ensure loading stops after 5 seconds even if Supabase hangs
    setTimeout(() => {
      if (get().isLoading) {
        console.warn("⚠️ Auth initialization timed out (5s). Forcing isLoading to false.");
        set({ isLoading: false });
      }
    }, 5000);
  }
}));
