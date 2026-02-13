
import { supabase } from '../../../../lib/supabaseClient';
import { FixedAsset } from '../types/models';

export const fixedAssetsService = {
    async getAssets() {
        const { data, error } = await supabase
            .from('fixed_assets')
            .select(`
        *,
        asset_account:accounts!asset_account_id(id, name, code),
        accumulated_depreciation_account:accounts!accumulated_depreciation_account_id(id, name, code),
        depreciation_expense_account:accounts!depreciation_expense_account_id(id, name, code)
      `)
            .order('purchase_date', { ascending: false });

        if (error) throw error;
        return data as FixedAsset[];
    },

    async createAsset(asset: Omit<FixedAsset, 'id' | 'created_at' | 'company_id' | 'accumulated_depreciation'>) {
        const { data, error } = await supabase
            .from('fixed_assets')
            .insert({
                ...asset,
                accumulated_depreciation: 0,
                status: 'active'
            } as any)
            .select()
            .single();

        if (error) throw error;
        return data as FixedAsset;
    },

    async deleteAsset(id: string) {
        const { error } = await supabase
            .from('fixed_assets')
            .delete()
            .eq('id', id);

        if (error) throw error;
    }
};
