
import React from 'react';
import CurrencyManager from '../CurrencyManager';
import FiscalYearManager from '../FiscalYearManager';
import { Banknote, Calendar, ShieldCheck, Zap } from 'lucide-react';
import DefaultAccountsManager from './DefaultAccountsManager';
import TaxSettingsManager from './TaxSettingsManager';
import FinancialDefaultsManager from './FinancialDefaultsManager';
import InventoryDefaultsManager from './InventoryDefaultsManager';

const FinancialSettings: React.FC = () => {
   return (
      <div className="p-3 md:p-4 animate-in fade-in slide-in-from-left-4 duration-500 max-w-6xl mx-auto space-y-8 pb-20">
         {/* Header Section */}
         <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b dark:border-slate-800 pb-6">
            <div>
               <h2 className="text-3xl font-black text-gray-800 dark:text-slate-100 flex items-center gap-3">
                  <div className="p-3 bg-blue-600 text-white rounded-2xl shadow-xl shadow-blue-500/20">
                     <Banknote size={28} />
                  </div>
                  النظام المالي
               </h2>
               <p className="text-xs font-bold text-gray-400 mt-2 uppercase tracking-widest leading-none">تكوين الدورة المحاسبية وقواعد الصرف النقدية</p>
            </div>
            <div className="bg-emerald-50 dark:bg-emerald-950/20 px-4 py-2 rounded-2xl border border-emerald-100 dark:border-emerald-900/30 flex items-center gap-3">
               <Zap size={18} className="text-emerald-500 animate-pulse" />
               <span className="text-[10px] font-black text-emerald-800 dark:text-emerald-400 uppercase tracking-widest">Financial Engine Active</span>
            </div>
         </div>

         <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left Column: Fiscal Years */}
            <div className="lg:col-span-5 space-y-4">
               <div className="flex items-center gap-2 px-2">
                  <div className="w-1.5 h-4 bg-purple-500 rounded-full"></div>
                  <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">الفترات والسنوات المالية</h3>
               </div>
               <FiscalYearManager />

               <div className="p-5 bg-slate-900 rounded-[2rem] text-white relative overflow-hidden shadow-xl border-r-4 border-purple-500">
                  <div className="relative z-10">
                     <h4 className="text-xs font-black text-purple-400 mb-2 uppercase tracking-widest">إغلاق الفترة</h4>
                     <p className="text-[10px] font-bold text-slate-400 leading-relaxed">
                        إغلاق السنة المالية يمنع أي تعديلات على القيود السابقة ويولد "قيود الإقفال" آلياً إلى حساب الأرباح المحتجزة.
                     </p>
                  </div>
                  <div className="absolute -right-4 -bottom-4 opacity-5 rotate-12">
                     <ShieldCheck size={80} />
                  </div>
               </div>
            </div>

            {/* Right Column: Currencies & Defaults */}
            <div className="lg:col-span-7 space-y-4">
               <div className="flex items-center gap-2 px-2">
                  <div className="w-1.5 h-4 bg-orange-500 rounded-full"></div>
                  <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">الثوابت المالية والسياسات</h3>
               </div>
               <FinancialDefaultsManager />

               <div className="flex items-center gap-2 px-2">
                  <div className="w-1.5 h-4 bg-blue-500 rounded-full"></div>
                  <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">تعدد العملات وأسواق الصرف</h3>
               </div>
               <CurrencyManager />

               <div className="flex items-center gap-2 px-2 mt-8">
                  <div className="w-1.5 h-4 bg-emerald-500 rounded-full"></div>
                  <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">أتمتة القيود (Default Mapping)</h3>
               </div>
               <DefaultAccountsManager />
               <TaxSettingsManager />
               <InventoryDefaultsManager />
            </div>
         </div>
      </div>
   );
};

export default FinancialSettings;
