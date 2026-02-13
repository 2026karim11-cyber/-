
import React, { useState, useRef } from 'react';
import { Calendar, Hash, CreditCard, Warehouse, Wallet, Coins } from 'lucide-react';
import { useSalesStore } from '../../store';
import CustomerSelector from '../CreateInvoice/CustomerSelector';

interface Props {
  invoiceNumber?: string;
}

const InvoiceMeta: React.FC<Props> = ({ invoiceNumber }) => {
  const { 
    invoiceType, currency, warehouseId, cashboxId,
    setMetadata 
  } = useSalesStore();
  
  const date = new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD

  const MetaBlock = ({ label, value, icon: Icon, isSelect, options, field, colorClass }: any) => (
    <div className="flex-1 bg-white dark:bg-slate-900/50 border-r border-gray-100 dark:border-slate-800 p-2.5 flex flex-col group hover:bg-gray-50/40 transition-colors">
        <div className="flex items-center gap-1.5 mb-1.5">
            <Icon size={12} className={colorClass || "text-gray-400"} />
            <span className="text-[9px] font-black text-gray-500 dark:text-slate-400 uppercase tracking-widest">{label}</span>
        </div>
        {isSelect ? (
            <select 
                value={value} 
                onChange={(e) => setMetadata(field, e.target.value)}
                className="bg-transparent text-[11px] font-black outline-none appearance-none cursor-pointer text-gray-800 dark:text-slate-100 text-right"
            >
                {options.map((opt: any) => <option key={opt.id} value={opt.id}>{opt.label}</option>)}
            </select>
        ) : (
            <span className="text-sm font-black text-gray-800 dark:text-slate-100 font-mono leading-none">
                {value}
            </span>
        )}
    </div>
  );

  return (
    <div className="bg-gray-50 dark:bg-slate-950/50 border-y-2 border-gray-100 dark:border-slate-800 flex flex-col lg:flex-row">
        <div className="lg:w-[40%] p-3 border-b lg:border-b-0 lg:border-l border-gray-100 dark:border-slate-800 flex items-center">
            <CustomerSelector />
        </div>
        <div className="flex-1 flex flex-col">
            <div className="flex -space-x-px">
                <MetaBlock label="تاريخ الإصدار" value={date} icon={Calendar} colorClass="text-emerald-500" />
                <MetaBlock label="رقم الفاتورة" value={invoiceNumber || '---'} icon={Hash} colorClass="text-blue-500" />
                <MetaBlock 
                    label="طريقة الدفع" field="invoiceType" value={invoiceType} icon={CreditCard} isSelect
                    options={[{id: 'cash', label: 'نقداً (CASH)'}, {id: 'credit', label: 'آجل (CREDIT)'}]} 
                />
            </div>
            <div className="flex -space-x-px border-t border-gray-100 dark:border-slate-800">
                <MetaBlock label="العملة" field="currency" value={currency} icon={Coins} isSelect
                    options={[{id: 'SAR', label: 'SAR'}, {id: 'USD', label: 'USD'}]} />
                <MetaBlock label="حساب الصندوق" field="cashboxId" value={cashboxId} icon={Wallet} isSelect
                    options={[{id: 'box_1', label: 'الرئيسي'}, {id: 'box_2', label: 'البنك'}]} />
                <MetaBlock label="الفرع / المخزن" field="warehouseId" value={warehouseId} icon={Warehouse} isSelect
                    options={[{id: 'wh_main', label: 'المستودع الرئيسي'}]} />
            </div>
        </div>
    </div>
  );
};

export default InvoiceMeta;
