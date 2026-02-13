-- 1. Parties (Customers & Suppliers)
CREATE TABLE IF NOT EXISTS parties (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID REFERENCES companies(id) NOT NULL,
    type TEXT CHECK (type IN ('customer', 'supplier', 'both')) NOT NULL,
    code TEXT,
    name_ar TEXT NOT NULL,
    name_en TEXT,
    contact_person TEXT,
    phone TEXT,
    mobile TEXT,
    email TEXT,
    website TEXT,
    tax_number TEXT,
    commercial_registration TEXT,
    address TEXT,
    city TEXT,
    region TEXT,
    country TEXT,
    postal_code TEXT,
    payment_terms TEXT CHECK (payment_terms IN ('cash', 'credit_7', 'credit_15', 'credit_30', 'credit_60', 'credit_90', 'custom')) DEFAULT 'cash',
    credit_limit DECIMAL(20, 2) DEFAULT 0,
    currency_code TEXT DEFAULT 'SAR',
    opening_balance DECIMAL(20, 2) DEFAULT 0,
    current_balance DECIMAL(20, 2) DEFAULT 0,
    category TEXT,
    rating INTEGER CHECK (rating BETWEEN 1 AND 5),
    is_active BOOLEAN DEFAULT TRUE,
    notes TEXT,
    tags JSONB DEFAULT '[]'::jsonb,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now()),
    UNIQUE(company_id, type, code)
);

-- 2. Invoices (Sales & Purchases)
CREATE TABLE IF NOT EXISTS invoices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID REFERENCES companies(id) NOT NULL,
    invoice_type TEXT CHECK (invoice_type IN ('sale', 'purchase', 'return_sale', 'return_purchase', 'quotation', 'proforma')) NOT NULL,
    invoice_number TEXT NOT NULL,
    reference_number TEXT,
    party_id UUID REFERENCES parties(id),
    party_name TEXT, -- Snapshot in case party deleted/changed
    party_tax_number TEXT,
    party_address TEXT,
    issue_date DATE NOT NULL,
    due_date DATE,
    warehouse_id UUID REFERENCES warehouses(id),
    currency_code TEXT DEFAULT 'SAR',
    exchange_rate DECIMAL(20, 10) DEFAULT 1,
    subtotal DECIMAL(20, 2) DEFAULT 0,
    discount_amount DECIMAL(20, 2) DEFAULT 0,
    discount_percentage DECIMAL(5, 2) DEFAULT 0,
    tax_amount DECIMAL(20, 2) DEFAULT 0,
    shipping_cost DECIMAL(20, 2) DEFAULT 0,
    other_charges DECIMAL(20, 2) DEFAULT 0,
    total_amount DECIMAL(20, 2) DEFAULT 0,
    paid_amount DECIMAL(20, 2) DEFAULT 0,
    remaining_amount DECIMAL(20, 2) GENERATED ALWAYS AS (total_amount - paid_amount) STORED,
    status TEXT CHECK (status IN ('draft', 'pending', 'posted', 'partial_paid', 'paid', 'cancelled', 'void')) DEFAULT 'draft',
    notes TEXT,
    terms_conditions TEXT,
    internal_notes TEXT,
    attachments JSONB DEFAULT '[]'::jsonb,
    created_by UUID REFERENCES auth.users(id),
    approved_by UUID REFERENCES auth.users(id),
    approved_at TIMESTAMP WITH TIME ZONE,
    posted_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now()),
    UNIQUE(company_id, invoice_type, invoice_number)
);

-- 3. Invoice Items
CREATE TABLE IF NOT EXISTS invoice_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    invoice_id UUID REFERENCES invoices(id) ON DELETE CASCADE,
    line_number INTEGER NOT NULL,
    product_id UUID REFERENCES products(id),
    description_ar TEXT NOT NULL,
    description_en TEXT,
    quantity DECIMAL(20, 2) NOT NULL CHECK (quantity > 0),
    unit_price DECIMAL(20, 2) NOT NULL,
    discount_percentage DECIMAL(5, 2) DEFAULT 0,
    discount_amount DECIMAL(20, 2) DEFAULT 0,
    tax_rate DECIMAL(5, 2) DEFAULT 15.00,
    tax_amount DECIMAL(20, 2) DEFAULT 0,
    subtotal DECIMAL(20, 2) NOT NULL,
    total DECIMAL(20, 2) NOT NULL,
    notes TEXT,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now())
);

-- 4. Financial Bonds (Payments/Receipts)
CREATE TABLE IF NOT EXISTS financial_bonds (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID REFERENCES companies(id) NOT NULL,
    bond_type TEXT CHECK (bond_type IN ('receipt', 'payment')) NOT NULL,
    bond_number TEXT NOT NULL,
    bond_date DATE NOT NULL,
    amount DECIMAL(20, 2) NOT NULL CHECK (amount > 0),
    currency_code TEXT DEFAULT 'SAR',
    exchange_rate DECIMAL(20, 10) DEFAULT 1,
    amount_in_base_currency DECIMAL(20, 2),
    party_id UUID REFERENCES parties(id),
    party_name TEXT,
    cash_account_id UUID REFERENCES accounts(id) NOT NULL, -- Cash/Bank account
    counterparty_account_id UUID REFERENCES accounts(id), -- If manual GL selection
    payment_method TEXT DEFAULT 'cash',
    check_number TEXT,
    check_date DATE,
    bank_name TEXT,
    journal_entry_id UUID REFERENCES journal_entries(id),
    reference_type TEXT,
    reference_id UUID,
    reference_number TEXT,
    description TEXT NOT NULL,
    notes TEXT,
    status TEXT CHECK (status IN ('draft', 'posted', 'cancelled')) DEFAULT 'draft',
    created_by UUID REFERENCES auth.users(id),
    approved_by UUID REFERENCES auth.users(id),
    approved_at TIMESTAMP WITH TIME ZONE,
    attachments JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now()),
    UNIQUE(company_id, bond_type, bond_number)
);

-- RLS
ALTER TABLE parties ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoice_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE financial_bonds ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "View parties" ON parties FOR SELECT USING (company_id = get_my_company_id());
CREATE POLICY "Manage parties" ON parties FOR ALL USING (company_id = get_my_company_id());

CREATE POLICY "View invoices" ON invoices FOR SELECT USING (company_id = get_my_company_id());
CREATE POLICY "Manage invoices" ON invoices FOR ALL USING (company_id = get_my_company_id());

CREATE POLICY "View invoice items" ON invoice_items FOR SELECT USING (EXISTS (SELECT 1 FROM invoices WHERE id = invoice_id AND company_id = get_my_company_id()));
CREATE POLICY "Manage invoice items" ON invoice_items FOR ALL USING (EXISTS (SELECT 1 FROM invoices WHERE id = invoice_id AND company_id = get_my_company_id()));

CREATE POLICY "View bonds" ON financial_bonds FOR SELECT USING (company_id = get_my_company_id());
CREATE POLICY "Manage bonds" ON financial_bonds FOR ALL USING (company_id = get_my_company_id());
