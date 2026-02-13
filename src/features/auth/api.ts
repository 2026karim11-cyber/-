
import { supabase } from '../../lib/supabaseClient';

export const authApi = {
  signInWithPassword: async (email: string, pass: string) => {
    return await supabase.auth.signInWithPassword({
      email,
      password: pass,
    });
  },

  signUp: async (email: string, pass: string, companyName: string, fullName: string) => {
    // 1. Sign up user
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password: pass,
    });

    if (authError) return { data: null, error: authError };
    if (!authData.user) return { data: null, error: new Error('User creation failed') };

    const userId = authData.user.id;
    const cleanCompanyName = String(companyName || '').trim();
    const cleanFullName = String(fullName || '').trim();

    try {
      // 2. Create Company
      const { data: company, error: companyError } = await supabase
        .from('companies')
        .insert({
          name_ar: cleanCompanyName,
          owner_id: userId,
          base_currency: 'SAR',
        })
        .select()
        .single();

      if (companyError) throw companyError;

      // 3. Create Profile
      const { error: profileError } = await supabase
        .from('profiles')
        .insert({
          id: userId,
          company_id: company.id,
          full_name: cleanFullName,
          email: email,
          role: 'owner',
        });

      if (profileError) throw profileError;

      return { data: authData, error: null };
    } catch (err: any) {
      console.error('Signup flow error:', err);
      // Optional: Cleanup auth user if profile creation fails? 
      // For now, return error to user.
      return { data: null, error: err };
    }
  },

  getProfile: async (userId: string) => {
    // 1. Fetch basic profile and company
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*, company:companies(id, name_ar, name_en, logo_url, base_currency), role_data:roles(name, code)')
      .eq('id', userId)
      .single();

    if (profileError) return { data: profile, error: profileError };

    // 2. Fetch permissions from the view
    const { data: perms, error: permsError } = await supabase
      .from('v_user_permissions')
      .select('permission_code')
      .eq('user_id', userId);

    if (permsError) {
      console.error("Error fetching user permissions:", permsError);
    }

    // 3. Merge data
    const mergedProfile = {
      ...profile,
      role: (profile as any).role_data?.name,
      role_code: (profile as any).role_data?.code,
      permissions: perms?.map(p => p.permission_code) || []
    };

    return { data: mergedProfile, error: null };
  },

  signOut: async () => {
    await supabase.auth.signOut();
  },

  resetPasswordForEmail: async (email: string) => {
    return await supabase.auth.resetPasswordForEmail(email);
  },

  updateUserPassword: async (password: string) => {
    return await supabase.auth.updateUser({ password });
  },

  inviteUser: async (email: string, role: string, companyId: string) => {
    return await supabase.from('invitations' as any).insert({ email, role_id: role, company_id: companyId } as any);
  },

  createProfileForExistingUser: async (user: any) => {
    // 1. Check if company exists
    const { data: company } = await supabase.from('companies').select('id').eq('owner_id', user.id).single();

    let companyId = company?.id;

    if (!companyId) {
      // Create new company if missing
      const { data: newCompany, error: companyError } = await supabase
        .from('companies')
        .insert({
          name_ar: 'منشأة ' + (user.email?.split('@')[0] || 'الجديدة'),
          owner_id: user.id,
          base_currency: 'SAR'
        })
        .select()
        .single();

      if (companyError) throw companyError;
      companyId = newCompany.id;
    }

    // 2. Create Profile
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .insert({
        id: user.id,
        company_id: companyId,
        full_name: user.user_metadata?.full_name || user.email?.split('@')[0],
        email: user.email,
        role: 'owner', // Default to owner for recovery
        role_id: 'owner' // Ensure compatibility with new schema
      })
      .select()
      .single();

    if (profileError) throw profileError;
    return profile;
  }
};
