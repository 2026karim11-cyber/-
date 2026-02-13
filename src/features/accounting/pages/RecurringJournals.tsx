
import React, { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, Play, Pause, AlertCircle, Save, X, Calendar as CalendarIcon, Repeat } from 'lucide-react';
import { recurringService } from '../services/recurringService';
import { RecurringJournalTemplate } from '../types/models';
import { formatCurrency } from '../../../core/utils';
import { useTranslation } from 'react-i18next';
import Modal from '../../../ui/base/Modal';
import Input from '../../../ui/base/Input';
import { useAccounts } from '../hooks/useAccounts'; // Adjust path if needed

export const RecurringJournals = () => {
    const { t } = useTranslation();
    const [templates, setTemplates] = useState<RecurringJournalTemplate[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Hooks
    const { data: accountsRaw } = useAccounts();
    // Filter accounts if needed, e.g., only active
    const accounts = accountsRaw || [];

    // Form State
    const [editingId, setEditingId] = useState<string | null>(null);
    const [formData, setFormData] = useState<Partial<RecurringJournalTemplate>>({
        frequency: 'monthly',
        currency_code: 'SAR',
        is_active: true,
        amount: 0
    });

    const fetchTemplates = async () => {
        try {
            setIsLoading(true);
            const data = await recurringService.getTemplates();
            setTemplates(data);
        } catch (err) {
            console.error(err);
            setError('Failed to load templates');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchTemplates();
    }, []);

    const resetForm = () => {
        setFormData({
            frequency: 'monthly',
            currency_code: 'SAR',
            is_active: true,
            amount: 0,
            template_name: '',
            description: '',
            next_run_date: new Date().toISOString().split('T')[0],
            debit_account_id: '',
            credit_account_id: ''
        });
        setEditingId(null);
        setError(null);
    };

    const handleOpenCreate = () => {
        resetForm();
        setIsModalOpen(true);
    };

    const handleOpenEdit = (template: RecurringJournalTemplate) => {
        setFormData({
            template_name: template.template_name,
            description: template.description,
            frequency: template.frequency,
            next_run_date: template.next_run_date,
            amount: template.amount,
            currency_code: template.currency_code,
            debit_account_id: template.debit_account_id,
            credit_account_id: template.credit_account_id,
            is_active: template.is_active
        });
        setEditingId(template.id);
        setIsModalOpen(true);
    };

    const validateForm = () => {
        if (!formData.template_name) return 'Template name is required';
        if (!formData.amount || formData.amount <= 0) return 'Valid amount is required';
        if (!formData.next_run_date) return 'Next run date is required';
        if (!formData.debit_account_id) return 'Debit account is required';
        if (!formData.credit_account_id) return 'Credit account is required';
        if (formData.debit_account_id === formData.credit_account_id) return 'Debit and Credit accounts must be different';
        return null;
    };

    const handleSave = async () => {
        const validationError = validateForm();
        if (validationError) {
            setError(validationError);
            return;
        }

        try {
            if (editingId) {
                await recurringService.updateTemplate(editingId, formData);
            } else {
                // @ts-ignore - ID and created_at handled by DB
                await recurringService.createTemplate(formData);
            }
            await fetchTemplates();
            setIsModalOpen(false);
        } catch (err: any) {
            console.error(err);
            setError(err.message || 'Failed to save template');
        }
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm(t('Are you sure you want to delete this template?'))) return;
        try {
            await recurringService.deleteTemplate(id);
            setTemplates(prev => prev.filter(t => t.id !== id));
        } catch (err) {
            console.error(err);
            alert('Failed to delete');
        }
    };

    const handleToggle = async (id: string, currentStatus: boolean) => {
        try {
            await recurringService.toggleStatus(id, !currentStatus);
            setTemplates(prev => prev.map(t =>
                t.id === id ? { ...t, is_active: !currentStatus } : t
            ));
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div className="p-6 space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-slate-100">{t('Recurring Journals')}</h1>
                    <p className="text-muted-foreground text-sm">{t('Manage automated recurring entries like Rent and Salaries')}</p>
                </div>
                <button
                    onClick={handleOpenCreate}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium transition-colors shadow-sm"
                >
                    <Plus className="h-4 w-4" />
                    {t('New Template')}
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
                                <th className="h-10 px-4 font-medium text-gray-500 dark:text-slate-400">{t('Name')}</th>
                                <th className="h-10 px-4 font-medium text-gray-500 dark:text-slate-400">{t('Frequency')}</th>
                                <th className="h-10 px-4 font-medium text-gray-500 dark:text-slate-400">{t('Next Run')}</th>
                                <th className="h-10 px-4 font-medium text-gray-500 dark:text-slate-400">{t('Amount')}</th>
                                <th className="h-10 px-4 font-medium text-gray-500 dark:text-slate-400">{t('Dr / Cr Accounts')}</th>
                                <th className="h-10 px-4 font-medium text-gray-500 dark:text-slate-400">{t('Status')}</th>
                                <th className="h-10 px-4 font-medium text-gray-500 dark:text-slate-400 text-right">{t('Actions')}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                            {isLoading ? (
                                <tr>
                                    <td colSpan={7} className="p-8 text-center text-gray-500">{t('Loading...')}</td>
                                </tr>
                            ) : templates.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="p-8 text-center text-gray-500">
                                        <div className="flex flex-col items-center gap-2">
                                            <Repeat className="h-8 w-8 text-gray-300" />
                                            <p>{t('No recurring templates found')}</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                templates.map((template) => (
                                    <tr key={template.id} className="group hover:bg-gray-50/50 dark:hover:bg-slate-800/50 transition-colors">
                                        <td className="p-4 font-medium text-gray-900 dark:text-slate-100">{template.template_name}</td>
                                        <td className="p-4 capitalize">
                                            <span className="px-2 py-1 bg-blue-50 text-blue-700 rounded text-xs border border-blue-100">
                                                {template.frequency}
                                            </span>
                                        </td>
                                        <td className="p-4 text-gray-600 dark:text-slate-300">{template.next_run_date}</td>
                                        <td className="p-4 font-mono font-medium text-gray-900 dark:text-slate-100">
                                            {formatCurrency(template.amount, template.currency_code)}
                                        </td>
                                        <td className="p-4 text-xs">
                                            <div className="flex items-center gap-1 text-emerald-600 mb-1">
                                                <span className="font-bold">Dr:</span>
                                                {template.debit_account?.name || template.debit_account_id}
                                            </div>
                                            <div className="flex items-center gap-1 text-rose-600">
                                                <span className="font-bold">Cr:</span>
                                                {template.credit_account?.name || template.credit_account_id}
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold border ${template.is_active
                                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                    : 'bg-amber-50 text-amber-700 border-amber-200'
                                                }`}>
                                                <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${template.is_active ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
                                                {template.is_active ? 'Active' : 'Paused'}
                                            </div>
                                        </td>
                                        <td className="p-4 text-right">
                                            <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button
                                                    onClick={() => handleToggle(template.id, template.is_active)}
                                                    className="p-2 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-md text-gray-500 hover:text-blue-600 transition-colors"
                                                    title={template.is_active ? "Pause" : "Resume"}
                                                >
                                                    {template.is_active ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                                                </button>
                                                <button
                                                    onClick={() => handleOpenEdit(template)}
                                                    className="p-2 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-md text-gray-500 hover:text-emerald-600 transition-colors"
                                                    title="Edit"
                                                >
                                                    <Edit2 className="h-4 w-4" />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(template.id)}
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
                title={editingId ? t("Edit Recurring Template") : t("New Recurring Template")}
                description={t("Set up automated journal entries.")}
                icon={Repeat}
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
                            {t('Save Template')}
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

                    <Input
                        label={t("Template Name")}
                        value={formData.template_name || ''}
                        onChange={e => setFormData({ ...formData, template_name: e.target.value })}
                        placeholder="e.g. Monthly Rent"
                    />

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-black text-gray-500 uppercase tracking-wider px-1">Frequency</label>
                            <select
                                className="w-full px-4 py-3 bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-slate-700 rounded-xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                                value={formData.frequency}
                                onChange={e => setFormData({ ...formData, frequency: e.target.value as any })}
                            >
                                <option value="daily">Daily</option>
                                <option value="weekly">Weekly</option>
                                <option value="monthly">Monthly</option>
                                <option value="quarterly">Quarterly</option>
                                <option value="yearly">Yearly</option>
                            </select>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-[10px] font-black text-gray-500 uppercase tracking-wider px-1">Next Run Date</label>
                            <div className="relative">
                                <input
                                    type="date"
                                    className="w-full px-4 py-3 bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-slate-700 rounded-xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                                    value={formData.next_run_date}
                                    onChange={e => setFormData({ ...formData, next_run_date: e.target.value })}
                                />
                                <CalendarIcon className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                            </div>
                        </div>
                    </div>

                    <Input
                        label={t("Amount (SAR)")}
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={formData.amount || 0}
                        onChange={e => setFormData({ ...formData, amount: parseFloat(e.target.value) })}
                    />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-black text-emerald-600 uppercase tracking-wider px-1">Debit Account (Dr)</label>
                            <select
                                className="w-full px-4 py-3 bg-emerald-50/50 border border-emerald-100 rounded-xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                                value={formData.debit_account_id || ''}
                                onChange={e => setFormData({ ...formData, debit_account_id: e.target.value })}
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
                            <label className="text-[10px] font-black text-rose-600 uppercase tracking-wider px-1">Credit Account (Cr)</label>
                            <select
                                className="w-full px-4 py-3 bg-rose-50/50 border border-rose-100 rounded-xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-rose-500/30"
                                value={formData.credit_account_id || ''}
                                onChange={e => setFormData({ ...formData, credit_account_id: e.target.value })}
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

                    <Input
                        label={t("Description")}
                        value={formData.description || ''}
                        onChange={e => setFormData({ ...formData, description: e.target.value })}
                        placeholder="Optional description"
                    />
                </div>
            </Modal>
        </div>
    );
};
