
import { AuthUser } from './types';

// Mock User for Local Mode
const LOCAL_USER: AuthUser = {
  id: 'local-admin-id',
  email: 'admin@alzahra.local',
  full_name: 'مدير النظام (محلي)',
  role: 'owner',
  company_id: 'local-company-id',
  company_name: 'شركة الزهراء لقطع الغيار (نسخة محلية)'
};

export const authService = {
  signIn: async (email: string, pass: string): Promise<AuthUser> => {
    console.log(`[Local Mode] Logging in as ${email}...`);
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 800));
    
    // Always return success in local mode
    return {
      ...LOCAL_USER,
      email: email
    };
  },

  signUp: async (email: string, pass: string, companyName: string, fullName: string): Promise<AuthUser> => {
    console.log(`[Local Mode] Registering ${email}...`);
    await new Promise(resolve => setTimeout(resolve, 800));
    
    return {
      ...LOCAL_USER,
      email: email,
      full_name: fullName,
      company_name: companyName
    };
  },

  fetchUserProfile: async (userId: string, email: string): Promise<AuthUser> => {
    return { ...LOCAL_USER, id: userId, email };
  },

  resetPasswordRequest: async (email: string) => {
    console.log(`[Local Mode] Password reset requested for ${email}`);
    await new Promise(resolve => setTimeout(resolve, 500));
  },

  updatePassword: async (password: string) => {
    console.log(`[Local Mode] Password updated`);
    await new Promise(resolve => setTimeout(resolve, 500));
  },

  signOut: async () => {
    console.log(`[Local Mode] Signed out`);
  }
};
