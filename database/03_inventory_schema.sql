-- 1. Product Categories
CREATE TABLE IF NOT EXISTS product_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID REFERENCES companies(id) NOT NULL,
    name_ar TEXT NOT NULL,
    name_en TEXT,
    parent_id UUID REFERENCES product_categories(id),
    code TEXT,
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now()),
    UNIQUE(company_id, code)
);

-- 2. Units of Measure
CREATE TABLE IF NOT EXISTS units_of_measure (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID REFERENCES companies(id), -- Null for system
    code TEXT NOT NULL,
    name_ar TEXT NOT NULL,
    name_en TEXT,
    is_system BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now())
);

-- 3. Products / Services
CREATE TABLE IF NOT EXISTS products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID REFERENCES companies(id) NOT NULL,
    code TEXT NOT NULL,
    barcode TEXT,
    name_ar TEXT NOT NULL,
    name_en TEXT,
    description_ar TEXT,
    description_en TEXT,
    product_type TEXT CHECK (product_type IN ('goods', 'service', 'raw_material', 'finished_goods')) DEFAULT 'goods',
    category_id UUID REFERENCES product_categories(id),
    unit_id UUID REFERENCES units_of_measure(id),
    cost_price DECIMAL(20, 2) DEFAULT 0,
    sale_price DECIMAL(20, 2) DEFAULT 0,
    tax_rate DECIMAL(5, 2) DEFAULT 15.00,
    track_inventory BOOLEAN DEFAULT TRUE,
    reorder_level INTEGER DEFAULT 0,
    min_stock INTEGER DEFAULT 0,
    max_stock INTEGER,
    brand TEXT,
    manufacturer TEXT,
    weight DECIMAL(10, 2),
    dimensions TEXT,
    color TEXT,
    size TEXT,
    image_url TEXT,
    images JSONB DEFAULT '[]'::jsonb,
    is_active BOOLEAN DEFAULT TRUE,
    is_featured BOOLEAN DEFAULT FALSE,
    notes TEXT,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now()),
    UNIQUE(company_id, code),
    UNIQUE(company_id, barcode) -- Optional, some might allow duplicates if different SKUs share barcode? Usually unique.
);

-- 4. Warehouses
CREATE TABLE IF NOT EXISTS warehouses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID REFERENCES companies(id) NOT NULL,
    code TEXT NOT NULL,
    name_ar TEXT NOT NULL,
    name_en TEXT,
    location TEXT,
    manager_id UUID REFERENCES auth.users(id),
    is_primary BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    capacity DECIMAL(20, 2),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now()),
    UNIQUE(company_id, code)
);

-- 5. Products Stock (Current Balance per Warehouse)
CREATE TABLE IF NOT EXISTS product_stock (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID REFERENCES companies(id) NOT NULL,
    product_id UUID REFERENCES products(id) NOT NULL,
    warehouse_id UUID REFERENCES warehouses(id) NOT NULL,
    quantity DECIMAL(20, 2) DEFAULT 0,
    reserved_quantity DECIMAL(20, 2) DEFAULT 0,
    available_quantity DECIMAL(20, 2) GENERATED ALWAYS AS (quantity - reserved_quantity) STORED,
    last_cost DECIMAL(20, 2) DEFAULT 0,
    average_cost DECIMAL(20, 2) DEFAULT 0,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now()),
    UNIQUE(product_id, warehouse_id)
);

-- 6. Inventory Transactions (Log)
CREATE TABLE IF NOT EXISTS inventory_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID REFERENCES companies(id) NOT NULL,
    product_id UUID REFERENCES products(id) NOT NULL,
    warehouse_id UUID REFERENCES warehouses(id) NOT NULL,
    transaction_type TEXT CHECK (transaction_type IN ('IN', 'OUT', 'TRANSFER', 'ADJUSTMENT', 'RETURN', 'DAMAGED', 'INITIAL')) NOT NULL,
    quantity DECIMAL(20, 2) NOT NULL, -- Positive for IN, Negative for OUT usually, or use type to determine sign
    unit_cost DECIMAL(20, 2) DEFAULT 0,
    total_cost DECIMAL(20, 2) DEFAULT 0,
    reference_type TEXT, -- 'invoice', 'purchase_order', 'audit'
    reference_id UUID,
    reference_number TEXT,
    from_warehouse_id UUID REFERENCES warehouses(id), -- For transfers
    to_warehouse_id UUID REFERENCES warehouses(id),   -- For transfers
    transaction_date TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now()),
    notes TEXT,
    created_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now())
);

-- RLS
ALTER TABLE product_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE units_of_measure ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE warehouses ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_stock ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_transactions ENABLE ROW LEVEL SECURITY;

-- Policies (Simplified: View/Manage own company)
CREATE POLICY "View inventory" ON product_categories FOR SELECT USING (company_id = get_my_company_id());
CREATE POLICY "Manage inventory" ON product_categories FOR ALL USING (company_id = get_my_company_id());

CREATE POLICY "View units" ON units_of_measure FOR SELECT USING (company_id = get_my_company_id() OR company_id IS NULL);

CREATE POLICY "View products" ON products FOR SELECT USING (company_id = get_my_company_id());
CREATE POLICY "Manage products" ON products FOR ALL USING (company_id = get_my_company_id());

CREATE POLICY "View warehouses" ON warehouses FOR SELECT USING (company_id = get_my_company_id());
CREATE POLICY "Manage warehouses" ON warehouses FOR ALL USING (company_id = get_my_company_id());

CREATE POLICY "View stock" ON product_stock FOR SELECT USING (company_id = get_my_company_id());

CREATE POLICY "View transactions" ON inventory_transactions FOR SELECT USING (company_id = get_my_company_id());
-- Transactions are usually inserted via system functions, but allowing manual for now via app logic
CREATE POLICY "Create transactions" ON inventory_transactions FOR INSERT WITH CHECK (company_id = get_my_company_id());
