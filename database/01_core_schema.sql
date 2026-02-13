-- 1. Enable Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Companies (Multi-Tenant Root)
CREATE TABLE IF NOT EXISTS companies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name_ar TEXT NOT NULL,
    name_en TEXT,
    tax_number TEXT,
    commercial_registration TEXT,
    base_currency TEXT NOT NULL DEFAULT 'SAR',
    logo_url TEXT,
    address TEXT,
    city TEXT,
    country TEXT DEFAULT 'KSA',
    phone TEXT,
    email TEXT,
    website TEXT,
    fiscal_year_start_month INTEGER DEFAULT 1,
    owner_id UUID REFERENCES auth.users(id) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    settings JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now())
);

-- 3. Profiles (User Identity)
CREATE TABLE IF NOT EXISTS profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    company_id UUID REFERENCES companies(id),
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    role TEXT CHECK (role IN ('owner', 'manager', 'accountant', 'sales', 'warehouse_keeper', 'cashier', 'viewer')) DEFAULT 'viewer',
    avatar_url TEXT,
    department TEXT,
    position TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    permissions JSONB DEFAULT '{}'::jsonb,
    last_login_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now())
);

-- 4. RLS Helper Function
CREATE OR REPLACE FUNCTION get_my_company_id()
RETURNS UUID AS $$
  SELECT company_id FROM profiles WHERE id = auth.uid() LIMIT 1;
$$ LANGUAGE sql SECURITY DEFINER;

-- 5. Enable RLS
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- 6. RLS Policies

-- Companies
CREATE POLICY "Users can view their own company" ON companies
    FOR SELECT USING (id = get_my_company_id() OR owner_id = auth.uid());

CREATE POLICY "Owners can update company" ON companies
    FOR UPDATE USING (owner_id = auth.uid());

-- Profiles
CREATE POLICY "Users can view profiles in their company" ON profiles
    FOR SELECT USING (company_id = get_my_company_id() OR id = auth.uid());

CREATE POLICY "Users can update their own profile" ON profiles
    FOR UPDATE USING (id = auth.uid());
    
-- 7. Trigger to Auto-create Profile on Signup (or handle via backend logic)
-- For now, we assume profile creation is handled by the application logic post-signup or via a trigger if needed.
