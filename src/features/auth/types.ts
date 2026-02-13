
export interface AuthUser {
  id: string;
  email: string;
  full_name: string;
  avatar_url?: string | null;

  // هذه الحقول تأتي الآن من جدول الربط (Join Table)
  // وتضاف برمجياً في الـ API Layer
  role?: string;
  role_code?: string;
  company_id?: string;
  company_name?: string;
  permissions?: string[];
}

export interface LoginCredentials {
  email: string;
  pass: string;
}
