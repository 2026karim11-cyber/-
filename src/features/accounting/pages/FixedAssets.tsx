
import React, { useEffect, useState } from 'react';
import { Plus, Trash2, AlertCircle, Save, Package, History } from 'lucide-react';
import { fixedAssetsService } from '../services/fixedAssetsService';
import { FixedAsset } from '../types/models';
import { formatCurrency } from '../../../core/utils';
import { useTranslation } from 'react-i18next';
import Modal from '../../../ui/base/Modal';
import Input from '../../../ui/base/Input';
import { useAccounts } from '../hooks/useAccounts';

export const FixedAssets = () => {
    const { t } = useTranslation();
    const [assets, setAssets] = useState<FixedAsset[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Hooks
    const { data: accountsRaw } = useAccounts();
    // Filter for Asset accounts for "Asset Account"
    // Filter for Expense accounts for "Depreciation Expense"
    // Filter for Asset (Contra) for "Accumulated Depreciation" - usually just Asset type
    const accounts = accountsRaw || [];

    const [formData, setFormData] = useState<Partial<FixedAsset>>({
        currency_code: 'SAR',
        useful_life_months: 60,
        salvage_value: 0
    });

    const fetchAssets = async () => {
        try {
            setIsLoading(true);
            const data = await fixedAssetsService.getAssets();
            setAssets(data);
        } catch (err) {
            console.error(err);
            setError('Failed to load assets');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchAssets();
    }, []);

    const resetForm = () => {
        setFormData({
            asset_name: '',
            asset_code: '',
            purchase_date: new Date().toISOString().split('T')[0],
            cost: 0,
            salvage_value: 0,
            useful_life_months: 60,
            asset_account_id: '',
            accumulated_depreciation_account_id: '',
            depreciation_expense_account_id: ''
        });
        setError(null);
    };

    const handleOpenCreate = () => {
        resetForm();
        setIsModalOpen(true);
    };

    const validateForm = () => {
        if (!formData.asset_name) return 'Asset name is required';
        if (!formData.cost || formData.cost <= 0) return 'Valid cost is required';
        if (!formData.purchase_date) return 'Purchase date is required';
        if (!formData.asset_account_id) return 'Asset account is required';
        if (!formData.accumulated_depreciation_account_id) return 'Accumulated dep. account is required';
        if (!formData.depreciation_expense_account_id) return 'Depreciation expense account is required';
        return null;
    };

    const handleSave = async () => {
        const validationError = validateForm();
        if (validationError) {
            setError(validationError);
            return;
        }

        try {
            // @ts-ignore
            await fixedAssetsService.createAsset(formData as any);
            await fetchAssets();
            setIsModalOpen(false);
        } catch (err: any) {
            console.error(err);
            setError(err.message || 'Failed to save asset');
        }
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm(t('Are you sure you want to delete this asset?'))) return;
        try {
            await fixedAssetsService.deleteAsset(id);
            setAssets(prev => prev.filter(a => a.id !== id));
        } catch (err) {
            console.error(err);
            alert('Failed to delete');
        }
    };

    return (
        <div className="p-6 space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-slate-100">{t('Fixed Assets')}</h1>
                    <p className="text-muted-foreground text-sm">{t('Manage assets and automated depreciation')}</p>
                </div>
                <button
                    onClick={handleOpenCreate}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium transition-colors shadow-sm"
                >
                    <Plus className="h-4 w-4" />
                    {t('Register Asset')}
                </button>
            </div>

            {error && !isModalOpen && (
                <div className="bg-rose-50 border border-rose-200 text-rose-700 p-3 rounded-md flex items-center gap-2 text-sm">
                    <AlertCircle className="h-4 w-4" />
                    {error}
                </div>
            )}

            <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-gray-50/50 dark:bg-slate-800/50 border-b border-gray-200 dark:border-slate-800">
                            <tr>
                                <th className="h-10 px-4 font-medium text-gray-500 dark:text-slate-400">{t('Asset Name')}</th>
                                <th className="h-10 px-4 font-medium text-gray-500 dark:text-slate-400">{t('Purchase Date')}</th>
                                <th className="h-10 px-4 font-medium text-gray-500 dark:text-slate-400">{t('Cost')}</th>
                                <th className="h-10 px-4 font-medium text-gray-500 dark:text-slate-400">{t('Book Value')}</th>
                                <th className="h-10 px-4 font-medium text-gray-500 dark:text-slate-400">{t('Life (Months)')}</th>
                                <th className="h-10 px-4 font-medium text-gray-500 dark:text-slate-400 text-right">{t('Actions')}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                            {isLoading ? (
                                <tr>
                                    <td colSpan={6} className="p-8 text-center text-gray-500">{t('Loading...')}</td>
                                </tr>
                            ) : assets.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="p-8 text-center text-gray-500">
                                        <div className="flex flex-col items-center gap-2">
                                            <Package className="h-8 w-8 text-gray-300" />
                                            <p>{t('No assets registered')}</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                assets.map((asset) => (
                                    <tr key={asset.id} className="group hover:bg-gray-50/50 dark:hover:bg-slate-800/50 transition-colors">
                                        <td className="p-4">
                                            <div className="font-medium text-gray-900 dark:text-slate-100">{asset.asset_name}</div>
                                            {asset.asset_code && <div className="text-xs text-muted-foreground">{asset.asset_code}</div>}
                                        </td>
                                        <td className="p-4 text-gray-600 dark:text-slate-300">{asset.purchase_date}</td>
                                        <td className="p-4 font-mono font-medium text-gray-900 dark:text-slate-100">
                                            {formatCurrency(asset.cost, 'SAR')}
                                        </td>
                                        <td className="p-4 font-mono font-medium text-emerald-600">
                                            {formatCurrency(asset.cost - (asset.accumulated_depreciation || 0), 'SAR')}
                                        </td>
                                        <td className="p-4 text-gray-600 dark:text-slate-300">{asset.useful_life_months}</td>
                                        <td className="p-4 text-right">
                                            <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button
                                                    onClick={() => handleDelete(asset.id)}
                                                    className="p-2 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-md text-gray-500 hover:text-rose-600 transition-colors"
                                                    title="Delete"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={t("Register New Asset")}
                description={t("Track asset value and automate depreciation.")}
                icon={Package}
                footer={
                    <div className="flex justify-between w-full">
                        <button
                            onClick={() => setIsModalOpen(false)}
                            className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
                        >
                            {t('Cancel')}
                        </button>
                        <button
                            onClick={handleSave}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm flex items-center gap-2"
                        >
                            <Save className="h-4 w-4" />
                            {t('Register Asset')}
                        </button>
                    </div>
                }
            >
                <div className="space-y-4 p-1">
                    {error && (
                        <div className="bg-rose-50 border border-rose-200 text-rose-700 p-3 rounded-lg text-xs font-medium">
                            {error}
                        </div>
                    )}

                    <div className="grid grid-cols-2 gap-4">
                        <Input
                            label={t("Asset Name")}
                            value={formData.asset_name || ''}
                            onChange={e => setFormData({ ...formData, asset_name: e.target.value })}
                            placeholder="e.g. Delivery Truck"
                        />
                        <Input
                            label={t("Asset Code")}
                            value={formData.asset_code || ''}
                            onChange={e => setFormData({ ...formData, asset_code: e.target.value })}
                            placeholder="e.g. AST-001"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-black text-gray-500 uppercase tracking-wider px-1">Purchase Date</label>
                            <input
                                type="date"
                                className="w-full px-4 py-3 bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-slate-700 rounded-xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                                value={formData.purchase_date}
                                onChange={e => setFormData({ ...formData, purchase_date: e.target.value })}
                            />
                        </div>
                        <Input
                            label={t("Cost (SAR)")}
                            type="number"
                            min="0"
                            value={formData.cost || 0}
                            onChange={e => setFormData({ ...formData, cost: parseFloat(e.target.value) })}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <Input
                            label={t("Useful Life (Months)")}
                            type="number"
                            min="1"
                            value={formData.useful_life_months || 60}
                            onChange={e => setFormData({ ...formData, useful_life_months: parseInt(e.target.value) })}
                        />
                        <Input
                            label={t("Salvage Value")}
                            type="number"
                            min="0"
                            value={formData.salvage_value || 0}
                            onChange={e => setFormData({ ...formData, salvage_value: parseFloat(e.target.value) })}
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-black text-emerald-600 uppercase tracking-wider px-1">Asset Account</label>
                            <select
                                className="w-full px-4 py-3 bg-emerald-50/50 border border-emerald-100 rounded-xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                                value={formData.asset_account_id || ''}
                                onChange={e => setFormData({ ...formData, asset_account_id: e.target.value })}
                            >
                                <option value="">Select Account...</option>
                                {accounts.map(acc => (
                                    <option key={acc.id} value={acc.id}>
                                        {acc.code} - {acc.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-[10px] font-black text-rose-600 uppercase tracking-wider px-1">Depr. Expense</label>
                            <select
                                className="w-full px-4 py-3 bg-rose-50/50 border border-rose-100 rounded-xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-rose-500/30"
                                value={formData.depreciation_expense_account_id || ''}
                                onChange={e => setFormData({ ...formData, depreciation_expense_account_id: e.target.value })}
                            >
                                <option value="">Select Account...</option>
                                {accounts.map(acc => (
                                    <option key={acc.id} value={acc.id}>
                                        {acc.code} - {acc.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-[10px] font-black text-amber-600 uppercase tracking-wider px-1">Accum. Depr.</label>
                            <select
                                className="w-full px-4 py-3 bg-amber-50/50 border border-amber-100 rounded-xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                                value={formData.accumulated_depreciation_account_id || ''}
                                onChange={e => setFormData({ ...formData, accumulated_depreciation_account_id: e.target.value })}
                            >
                                <option value="">Select Account...</option>
                                {accounts.map(acc => (
                                    <option key={acc.id} value={acc.id}>
                                        {acc.code} - {acc.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>
            </Modal>
        </div>
    );
};
