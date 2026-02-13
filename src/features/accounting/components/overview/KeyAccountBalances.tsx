
import React from 'react';
// Fix: Corrected import path to point to the barrel file.
import { useAccounts } from '../../hooks/index';
import { Wallet, Landmark, Users, Building, Loader2 } from 'lucide-react';
import { formatCurrency } from '../../../../core/utils';

const KeyAccountBalances: React.FC = () => {
  const { data: accounts, isLoading } = useAccounts();

  const keyAccounts = [
    { code: '1010', label: 'الصناديق', icon: Wallet, color: 'text-emerald-500' },
    { code: '1020', label: 'البنوك', icon: Landmark, color: 'text-blue-500' },
    { code: '1100', label: 'ذمم العملاء', icon: Users, color: 'text-amber-500' },
    { code: '2010', label: 'ذمم الموردين', icon: Building, color: 'text-rose-500' },
  ];

  if (isLoading) {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-none border border-gray-100 dark:border-slate-800 p-4 shadow-sm h-full flex items-center justify-center">
        <Loader2 className="animate-spin text-gray-300" />
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-900 rounded-none border border-gray-100 dark:border-slate-800 p-3 shadow-sm">
      <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 px-1">أرصدة رئيسية</h3>
      <div className="space-y-1">
        {keyAccounts.map(ka => {
          const account = accounts?.find(a => a.code === ka.code);
          return (
            <div key={ka.code} className="flex justify-between items-center p-2 hover:bg-gray-50/50 dark:hover:bg-slate-800/30">
              <div className="flex items-center gap-2">
                <ka.icon size={14} className={ka.color} />
                <span className="text-[10px] font-bold text-gray-700 dark:text-slate-200">{ka.label}</span>
              </div>
              <span dir="ltr" className={`text-[11px] font-black font-mono ${(account?.balance || 0) < 0 ? 'text-rose-600' : 'text-gray-800 dark:text-slate-100'}`}>
                {formatCurrency(account?.balance || 0)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default KeyAccountBalances;