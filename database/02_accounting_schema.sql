-- 1. Account Types
CREATE TABLE IF NOT EXISTS account_types (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID REFERENCES companies(id), -- Null for system defaults
    code TEXT NOT NULL,
    name_ar TEXT NOT NULL,
    name_en TEXT,
    main_type TEXT CHECK (main_type IN ('asset', 'liability', 'equity', 'revenue', 'expense', 'cost_of_sales')) NOT NULL,
    is_system BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now()),
    UNIQUE(company_id, code)
);

-- 2. Chart of Accounts
CREATE TABLE IF NOT EXISTS accounts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID REFERENCES companies(id) NOT NULL,
    account_type_id UUID REFERENCES account_types(id),
    code TEXT NOT NULL,
    name_ar TEXT NOT NULL,
    name_en TEXT,
    description TEXT,
    parent_id UUID REFERENCES accounts(id),
    level INTEGER DEFAULT 1,
    is_parent BOOLEAN DEFAULT FALSE,
    main_type TEXT CHECK (main_type IN ('asset', 'liability', 'equity', 'revenue', 'expense', 'cost_of_sales')) NOT NULL,
    normal_balance TEXT CHECK (normal_balance IN ('debit', 'credit')) NOT NULL,
    opening_balance DECIMAL(20, 2) DEFAULT 0,
    current_balance DECIMAL(20, 2) DEFAULT 0,
    currency_code TEXT DEFAULT 'SAR',
    is_system BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    allow_manual_entry BOOLEAN DEFAULT TRUE,
    is_bank_account BOOLEAN DEFAULT FALSE,
    is_cash_account BOOLEAN DEFAULT FALSE,
    tags JSONB DEFAULT '[]'::jsonb,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now()),
    UNIQUE(company_id, code)
);

-- 3. Fiscal Years
CREATE TABLE IF NOT EXISTS fiscal_years (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID REFERENCES companies(id) NOT NULL,
    name_ar TEXT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    is_closed BOOLEAN DEFAULT FALSE,
    closed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now())
);

-- 4. Journal Entries (Header)
CREATE TABLE IF NOT EXISTS journal_entries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID REFERENCES companies(id) NOT NULL,
    entry_number TEXT NOT NULL,
    entry_date DATE NOT NULL,
    posting_date TIMESTAMP WITH TIME ZONE,
    reference_type TEXT, -- 'invoice', 'payment', 'manual'
    reference_id UUID,
    reference_number TEXT,
    description TEXT NOT NULL,
    notes TEXT,
    currency_code TEXT DEFAULT 'SAR',
    total_debit DECIMAL(20, 2) DEFAULT 0,
    total_credit DECIMAL(20, 2) DEFAULT 0,
    status TEXT CHECK (status IN ('draft', 'posted', 'void', 'reversed')) DEFAULT 'draft',
    is_auto_generated BOOLEAN DEFAULT FALSE,
    is_recurring BOOLEAN DEFAULT FALSE,
    created_by UUID REFERENCES auth.users(id),
    approved_by UUID REFERENCES auth.users(id),
    approved_at TIMESTAMP WITH TIME ZONE,
    posted_by UUID REFERENCES auth.users(id),
    posted_at TIMESTAMP WITH TIME ZONE,
    reversed_by UUID REFERENCES auth.users(id),
    reversed_at TIMESTAMP WITH TIME ZONE,
    reversal_reason TEXT,
    attachments JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now())
);

-- 5. Journal Entry Lines (Details)
CREATE TABLE IF NOT EXISTS journal_entry_lines (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    journal_entry_id UUID REFERENCES journal_entries(id) ON DELETE CASCADE,
    line_number INTEGER NOT NULL,
    account_id UUID REFERENCES accounts(id) NOT NULL,
    debit_amount DECIMAL(20, 2) DEFAULT 0 CHECK (debit_amount >= 0),
    credit_amount DECIMAL(20, 2) DEFAULT 0 CHECK (credit_amount >= 0),
    description TEXT,
    cost_center_id UUID,
    project_id UUID,
    party_id UUID, -- Optional link to customer/vendor
    reference_number TEXT,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now()),
    CONSTRAINT non_negative_amounts CHECK (debit_amount >= 0 AND credit_amount >= 0)
);

-- 6. RLS
ALTER TABLE account_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE fiscal_years ENABLE ROW LEVEL SECURITY;
ALTER TABLE journal_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE journal_entry_lines ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "View account types" ON account_types FOR SELECT USING (company_id = get_my_company_id() OR company_id IS NULL);
CREATE POLICY "Manage account types" ON account_types FOR ALL USING (company_id = get_my_company_id());

CREATE POLICY "View accounts" ON accounts FOR SELECT USING (company_id = get_my_company_id());
CREATE POLICY "Manage accounts" ON accounts FOR ALL USING (company_id = get_my_company_id());

CREATE POLICY "View fiscal years" ON fiscal_years FOR SELECT USING (company_id = get_my_company_id());
CREATE POLICY "Manage fiscal years" ON fiscal_years FOR ALL USING (company_id = get_my_company_id());

CREATE POLICY "View journals" ON journal_entries FOR SELECT USING (company_id = get_my_company_id());
CREATE POLICY "Create journals" ON journal_entries FOR INSERT WITH CHECK (company_id = get_my_company_id());
CREATE POLICY "Update draft journals" ON journal_entries FOR UPDATE USING (company_id = get_my_company_id() AND status = 'draft');

CREATE POLICY "View lines" ON journal_entry_lines FOR SELECT USING (EXISTS (SELECT 1 FROM journal_entries WHERE id = journal_entry_id AND company_id = get_my_company_id()));
CREATE POLICY "Manage lines" ON journal_entry_lines FOR ALL USING (EXISTS (SELECT 1 FROM journal_entries WHERE id = journal_entry_id AND company_id = get_my_company_id() AND status = 'draft'));
