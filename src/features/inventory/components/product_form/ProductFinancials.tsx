import React from 'react';
import { UseFormRegister } from 'react-hook-form';
import Input from '../../../../ui/base/Input';
import { ProductFormData } from '../../types';
import { Banknote, TrendingUp, Percent } from 'lucide-react';
import { useTranslation } from '../../../../lib/hooks/useTranslation';
import { useTaxRates } from '../../../accounting/hooks/useTaxRates';

interface Props { register: UseFormRegister<ProductFormData>; }

const ProductFinancials: React.FC<Props> = ({ register }) => {
  const { t } = useTranslation();
  const taxRatesQuery = useTaxRates();
  const taxRates = taxRatesQuery.data || [];

  return (
    <>
      <div className="relative">
        <Input
          label={t('purchase_cost')}
          type="number" step="0.01"
          {...register('cost_price', { valueAsNumber: true })}
          dir="ltr"
          icon={<Banknote className="text-rose-500" />}
          className="font-black text-rose-600 dark:text-rose-400 bg-rose-50/20 border-rose-100 dark:border-rose-900/30"
        />
      </div>
      <div className="relative">
        <Input
          label={t('selling_price')}
          type="number" step="0.01"
          {...register('sale_price', { valueAsNumber: true })}
          dir="ltr"
          icon={<TrendingUp className="text-emerald-500" />}
          className="font-black text-emerald-600 dark:text-emerald-400 bg-emerald-50/20 border-emerald-100 dark:border-emerald-900/30"
        />
      </div>
      <div className="col-span-2 relative mt-1">
        <label className="text-[9px] font-black text-gray-400 dark:text-slate-500 uppercase tracking-widest flex items-center gap-1.5 px-3 py-1">
          {t('tax_rate')}
        </label>
        <div className="relative group">
          <Percent className="absolute right-3 top-3 text-gray-400 group-focus-within:text-blue-500 transition-colors" size={14} />
          <select
            {...register('tax_rate_id')}
            className="w-full bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-xl py-2 px-9 text-[10px] font-bold outline-none ring-offset-2 focus:ring-2 focus:ring-blue-500/20 transition-all appearance-none"
          >
            <option value="">{t('no_tax')}</option>
            {taxRates.map((rate: any) => (
              <option key={rate.id} value={rate.id}>
                {rate.name_ar} ({rate.rate}%)
              </option>
            ))}
          </select>
        </div>
      </div>
    </>
  );
};

export default ProductFinancials;
