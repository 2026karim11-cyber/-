
import React, { useMemo, useState, Fragment } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '../../../../features/auth/store';
import { accountsService } from '../../services/accountsService';
import { useAccounts, useAccountMutations } from '../../hooks/index';
import { formatCurrency } from '../../../../core/utils';
import { Wallet, Landmark, Loader2, Globe, Search, RefreshCw } from 'lucide-react';
import { cn } from '../../../../core/utils';
import Button from '../../../../ui/base/Button';
import AddAccountModal from '../accounts/AddAccountModal';

interface Props {
    onSelectAccount: (id: string) => void;
    selectedAccountId: string | null;
}

const TreasurySidebar: React.FC<Props> = ({ onSelectAccount, selectedAccountId }) => {
    const { data: accounts, isLoading } = useAccounts();
    const queryClient = useQueryClient();
    const { user } = useAuthStore();
    const { createAccount, isCreating, seedYemeniExchanges, isSeedingExchanges } = useAccountMutations();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalData, setModalData] = useState<any>(null);
    const [searchTerm, setSearchTerm] = useState('');

    const hasExchangeAccounts = useMemo(() => {
        return !!accounts?.some(acc => acc.name.includes('للصرافة'));
    }, [accounts]);

    const groups = useMemo(() => {
        if (!accounts) return [];

        const treasuryAccounts = accounts.filter(acc =>
            (acc.type === 'asset' && (acc.code.startsWith('10') || acc.code.startsWith('111'))) ||
            acc.name?.includes('صندوق') || acc.name?.includes('بنك') || acc.name?.includes('للصرافة')
        );

        const filtered = treasuryAccounts.filter(acc =>
            acc.name.includes(searchTerm) || acc.code.includes(searchTerm)
        );

        const cash = filtered.filter(acc => acc.code.startsWith('101') || acc.code.startsWith('111') && !acc.code.startsWith('1112') || acc.name.includes('صندوق'));
        const banks = filtered.filter(acc => acc.code.startsWith('102') || acc.code.startsWith('1112') || acc.name.includes('بنك'));
        const exchanges = filtered.filter(acc => acc.name.includes('للصرافة'));

        return [
            { id: 'cash', name: 'الصناديق النقدية', items: cash, icon: <Wallet size={16} /> },
            { id: 'banks', name: 'الحسابات البنكية', items: banks, icon: <Landmark size={16} /> },
            { id: 'exchanges', name: 'شركات الصرافة', items: exchanges, icon: <Globe size={16} /> }
        ].filter(g => g.items.length > 0);
    }, [accounts, searchTerm]);

    const totalLiquidity = useMemo(() => {
        return (accounts || [])
            .filter(acc => acc.type === 'asset' && (acc.code.startsWith('10') || acc.code.startsWith('11')) && !(accounts || []).some(a => a.parent_id === acc.id))
            .reduce((sum, acc) => sum + (acc.balance || 0), 0);
    }, [accounts]);

    if (isLoading) return <div className="p-10 text-center"><Loader2 className="animate-spin text-blue-500 mx-auto" /></div>;

    return (
        <div className="bg-white dark:bg-slate-950 border dark:border-slate-800 shadow-xl flex flex-col h-full overflow-hidden">
            {/* Header / Summary */}
            <div className="p-6 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 text-white relative overflow-hidden">
                <div className="relative z-10">
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-400 mb-1">السيولة المركزية</p>
                    <h3 dir="ltr" className="text-3xl font-black font-mono tracking-tighter text-emerald-400">
                        {formatCurrency(totalLiquidity)}
                    </h3>
                </div>
                <div className="absolute -right-4 -bottom-4 opacity-10 rotate-12">
                    <Wallet size={120} />
                </div>
            </div>

            {/* Search */}
            <div className="p-3 border-b dark:border-slate-800 bg-gray-50/50 dark:bg-slate-900/50">
                <div className="relative">
                    <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                    <input
                        type="text"
                        placeholder="بحث في الحسابات..."
                        className="w-full pr-10 pl-3 py-2 bg-white dark:bg-slate-800 border dark:border-slate-700 text-[11px] focus:ring-1 focus:ring-blue-500 outline-none transition-all"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* Account List */}
            <div className="flex-1 overflow-y-auto custom-scrollbar">
                {groups.map(group => (
                    <div key={group.id} className="mb-2">
                        <div className="px-4 py-2 flex items-center gap-2 bg-gray-100/50 dark:bg-slate-800/50">
                            <span className="text-blue-500">{group.icon}</span>
                            <span className="text-[10px] font-black uppercase tracking-widest opacity-60">{group.name}</span>
                        </div>
                        <div className="divide-y dark:divide-slate-800">
                            {group.items.map(acc => (
                                <button
                                    key={acc.id}
                                    onClick={() => onSelectAccount(acc.id)}
                                    className={cn(
                                        "w-full px-4 py-3 flex items-center justify-between transition-all group border-r-4",
                                        selectedAccountId === acc.id
                                            ? "bg-blue-600 border-blue-400 text-white"
                                            : "hover:bg-blue-50 dark:hover:bg-blue-900/10 border-transparent"
                                    )}
                                >
                                    <div className="flex items-center gap-3">
                                        <div className={cn(
                                            "w-8 h-8 rounded-lg flex items-center justify-center transition-colors",
                                            selectedAccountId === acc.id ? "bg-white/20" : "bg-gray-100 dark:bg-slate-800 group-hover:bg-blue-100"
                                        )}>
                                            {acc.code.startsWith('101') ? <Wallet size={16} /> : acc.code.startsWith('102') ? <Landmark size={16} /> : <Globe size={16} />}
                                        </div>
                                        <div className="text-right">
                                            <p className="text-[11px] font-black leading-none mb-1">{acc.name}</p>
                                            <p className={cn("text-[9px] font-mono", selectedAccountId === acc.id ? "text-blue-200" : "text-gray-400")}>{acc.code}</p>
                                        </div>
                                    </div>
                                    <div className="text-left">
                                        <p dir="ltr" className={cn("font-mono font-black text-sm", selectedAccountId === acc.id ? "text-white" : "text-slate-900 dark:text-white")}>
                                            {(acc.balance || 0).toLocaleString()}
                                        </p>
                                        <p className={cn("text-[8px] font-bold uppercase", selectedAccountId === acc.id ? "text-blue-200" : "text-emerald-500")}>
                                            {acc.currency_code || 'SAR'}
                                        </p>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            {/* Actions */}
            <div className="p-4 border-t dark:border-slate-800 bg-white dark:bg-slate-900 grid grid-cols-1 gap-2">
                <div className="flex gap-2">
                    <Button
                        onClick={() => { setModalData({ code: '101', type: 'asset', name: 'صندوق ' }); setIsModalOpen(true); }}
                        variant="primary"
                        size="sm"
                        className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                        leftIcon={<Wallet size={14} />}
                    >
                        إضافة صندوق
                    </Button>
                    <Button
                        onClick={() => { setModalData({ code: '102', type: 'asset', name: 'بنك ' }); setIsModalOpen(true); }}
                        variant="primary"
                        size="sm"
                        className="flex-1 bg-blue-600 hover:bg-blue-700"
                        leftIcon={<Landmark size={14} />}
                    >
                        إضافة بنك
                    </Button>
                </div>
                {!hasExchangeAccounts && (
                    <Button
                        onClick={async () => {
                            await seedYemeniExchanges();
                            queryClient.invalidateQueries({ queryKey: ['accounts'] });
                            alert('تم إضافة الحسابات بنجاح');
                        }}
                        isLoading={isSeedingExchanges}
                        variant="secondary"
                        size="sm"
                        className="w-full"
                        leftIcon={<Globe size={14} />}
                    >
                        تهيئة الصرافين اليمنيين
                    </Button>
                )}

                {/* Seed/Clear Buttons */}
                <div className="flex gap-2">
                    <Button
                        onClick={async () => {
                            if (!window.confirm('هل أنت متأكد من حذف الحسابات التي تم إضافتها؟ (الصناديق وشركات الصرافة)')) return;
                            try {
                                await accountsService.cleanupSeededAccounts(user?.company_id || '');
                                queryClient.invalidateQueries({ queryKey: ['accounts'] });
                                alert('تم تنظيف الحسابات بنجاح');
                            } catch (e) {
                                console.error(e);
                                alert('حدث خطأ أثناء الحذف');
                            }
                        }}
                        variant="danger"
                        size="sm"
                        className="w-full flex-1"
                        leftIcon={<RefreshCw size={14} />}
                    >
                        تصفية
                    </Button>
                </div>
            </div>



            <AddAccountModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSubmit={(data) => {
                    createAccount({ ...data, type: 'asset' }, { onSuccess: () => setIsModalOpen(false) });
                }}
                isSubmitting={isCreating}
                initialData={modalData}
            />
        </div >
    );
};

export default TreasurySidebar;