import { supabase } from '../../lib/supabaseClient';

const TABLES = {
    PRODUCTS: 'products' as const,
    TRANSACTIONS: 'stock_movements' as const,
    CATEGORIES: 'product_categories' as const,
    WAREHOUSES: 'warehouses' as const
};

export const inventoryApi = {
    getProducts: async (companyId: string) => {
        console.log('API getProducts called with companyId:', companyId);
        const result = await supabase
            .from('v_inventory_balance')
            .select('*')
            .eq('company_id', companyId);

        console.log('Supabase response for VIEW v_inventory_balance:', result);

        if (!result.data || result.data.length === 0) {
            console.log('View returned empty. Trying direct table fetch...');
            const directResult = await supabase
                .from(TABLES.PRODUCTS)
                .select('*')
                .eq('company_id', companyId)
                .is('deleted_at', null);

            console.log('Supabase response for TABLE products:', directResult);

            if (directResult.data && directResult.data.length > 0) {
                console.warn('⚠️ USING DIRECT TABLE DATA FALLBACK BECAUSE VIEW WAS EMPTY');
                return {
                    ...directResult,
                    data: directResult.data.map((p: any) => ({
                        ...p,
                        product_name_ar: p.name_ar,
                        product_code: p.code,
                        product_barcode: p.barcode,
                        quantity: 0,
                        stock_status: 'unknown',
                        category_name_ar: 'Direct Fetch'
                    }))
                };
            }
        }

        return result;
    },

    createProduct: async (product: any) => {
        return await (supabase
            .from(TABLES.PRODUCTS)
            .insert(product as any)
            .select()
            .single() as any);
    },

    updateProduct: async (id: string, updates: any) => {
        return await (supabase
            .from(TABLES.PRODUCTS)
            .update(updates as any)
            .eq('id', id)
            .select()
            .single() as any);
    },

    deleteProduct: async (id: string) => {
        return await (supabase
            .from(TABLES.PRODUCTS)
            .update({ deleted_at: new Date().toISOString() } as any)
            .eq('id', id) as any);
    },

    recordTransaction: async (data: any) => {
        const direction = data.quantity > 0 ? 'in' : 'out';
        const absQuantity = Math.abs(data.quantity);

        return await (supabase.from(TABLES.TRANSACTIONS).insert({
            company_id: data.company_id,
            product_id: data.product_id,
            warehouse_id: data.warehouse_id,
            direction: direction,
            quantity: absQuantity,
            unit_cost: data.unit_cost,
            total_cost: data.total_cost || (data.unit_cost ? data.unit_cost * absQuantity : 0),
            transaction_id: data.reference_id,
            transaction_type: data.transaction_type || data.reference_type,
            reference_number: data.reference_number,
            from_warehouse_id: data.from_warehouse_id,
            to_warehouse_id: data.to_warehouse_id,
            notes: data.notes,
            created_by: data.created_by,
            transaction_date: data.transaction_date || new Date().toISOString()
        } as any) as any);
    },

    createInventoryTransactions: async (transactions: any[]) => {
        const mappedTrans = transactions.map((t: any) => ({
            company_id: t.company_id,
            product_id: t.product_id,
            warehouse_id: t.warehouse_id,
            direction: t.quantity > 0 ? 'in' : 'out',
            quantity: Math.abs(t.quantity),
            unit_cost: t.unit_cost,
            total_cost: t.total_cost || (t.unit_cost ? t.unit_cost * Math.abs(t.quantity) : 0),
            transaction_id: t.reference_id,
            transaction_type: t.transaction_type || t.reference_type,
            reference_number: t.reference_number,
            notes: t.notes,
            created_by: t.created_by,
            transaction_date: t.transaction_date || new Date().toISOString()
        }));
        return await (supabase.from(TABLES.TRANSACTIONS).insert(mappedTrans as any) as any);
    },

    searchProduct: async (companyId: string, term: string) => {
        return await supabase
            .from(TABLES.PRODUCTS)
            .select('*')
            .eq('company_id', companyId)
            .is('deleted_at', null)
            .or(`name_ar.ilike.%${term}%,code.ilike.%${term}%,barcode.ilike.%${term}%`)
            .limit(10);
    },

    getCategories: async (companyId: string) => {
        return await supabase
            .from(TABLES.CATEGORIES)
            .select('*')
            .eq('company_id', companyId);
    },

    createCategory: async (category: any) => {
        return await (supabase
            .from(TABLES.CATEGORIES)
            .insert(category as any)
            .select()
            .single() as any);
    },

    getWarehouses: async (companyId: string) => {
        return await supabase
            .from(TABLES.WAREHOUSES)
            .select('id, name_ar, location, is_primary')
            .eq('company_id', companyId);
    },

    getProductMovements: async (productId: string) => {
        return await supabase
            .from(TABLES.TRANSACTIONS)
            .select('*')
            .eq('product_id', productId)
            .order('transaction_date', { ascending: false });
    },

    startAudit: async (audit: any) => {
        return await (supabase
            .from('inventory_audits' as any)
            .insert(audit as any)
            .select()
            .single() as any);
    },

    finalizeAudit: async (auditId: string, status: string = 'completed') => {
        return await (supabase
            .from('inventory_audits' as any)
            .update({ status } as any)
            .eq('id', auditId)
            .select()
            .single() as any);
    }
};
