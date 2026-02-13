
import React from 'react';
import { useTranslation } from '../../lib/hooks/useTranslation';

interface TopCustomersTableProps {
  customers: { name: string; balance: string; invoices?: number }[];
}

const TopCustomersTable: React.FC<TopCustomersTableProps> = ({ customers }) => {
  const { t } = useTranslation();

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-center">
        <thead className="border-b border-gray-200 dark:border-slate-700">
          <tr>
            <th className="p-3 font-bold text-gray-500 dark:text-slate-400">{t('name')}</th>
            <th className="p-3 font-bold text-gray-500 dark:text-slate-400">{t('balance')}</th>
          </tr>
        </thead>
        <tbody>
          {customers.map((c, index) => (
            <tr key={index} className="border-b border-gray-100 dark:border-slate-800 last:border-0">
              <td className="p-3 font-medium text-gray-800 dark:text-slate-200">{c.name}</td>
              <td className="p-3 font-bold text-brand-green">{c.balance}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default TopCustomersTable;