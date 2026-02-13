import React from 'react';
import { LucideIcon, ArrowRight, ArrowLeft, Search } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { cn } from '../../core/utils';
import { useTranslation } from '../../lib/hooks/useTranslation';

interface Tab {
  id: string;
  label: string;
  icon: LucideIcon;
}

interface MicroHeaderProps {
  title: string;
  icon: LucideIcon;
  iconColor?: string;
  actions?: React.ReactNode;
  tabs?: Tab[];
  activeTab?: string;
  onTabChange?: (id: any) => void;
  searchPlaceholder?: string;
  searchValue?: string;
  onSearchChange?: (val: string) => void;
  extraRow?: React.ReactNode;
}

const MicroHeader: React.FC<MicroHeaderProps> = ({
  title,
  icon: Icon,
  iconColor = "text-blue-600",
  actions,
  tabs,
  activeTab,
  onTabChange,
  searchPlaceholder,
  searchValue,
  onSearchChange,
  extraRow
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { dir } = useTranslation();
  const isRoot = location.pathname === '/';

  const BackIcon = dir === 'rtl' ? ArrowRight : ArrowLeft;

  return (
    <div className="sticky top-0 z-40 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-b-2 border-gray-100 dark:border-slate-800 transition-all no-print">
      <div className="lg:max-w-none mx-auto">
        {/* Main Row */}
        <div className="flex h-12 md:h-16 items-center justify-between px-3">
          <div className="flex items-center gap-2 overflow-hidden">
            {!isRoot && (
              <button onClick={() => navigate(-1)} className="p-1.5 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg transition-transform active:scale-90">
                <BackIcon className="text-gray-400 md:w-6 md:h-6 w-[18px] h-[18px]" />
              </button>
            )}
            <div className="flex items-center gap-2 bg-gray-50 dark:bg-slate-900 px-3 py-1 md:px-4 md:py-2 rounded-full border dark:border-slate-800">
              <Icon className={cn(iconColor, "md:w-6 md:h-6 w-3.5 h-3.5")} />
              <h1 className="text-[11px] md:text-lg font-black text-gray-800 dark:text-slate-100 whitespace-nowrap uppercase tracking-tighter">{title}</h1>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {actions}
          </div>
        </div>

        {/* Tab Row - Micro Tabs */}
        {tabs && onTabChange && (
          <div className="flex px-3 gap-0.5 overflow-x-auto no-scrollbar border-t border-gray-100 dark:border-slate-800">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={cn(
                  'flex items-center gap-2 px-3 py-2 md:px-6 md:py-4 text-[10px] md:text-sm font-black transition-all border-b-2 -mb-px',
                  activeTab === tab.id
                    ? 'border-blue-600 text-blue-600 bg-blue-50/50 dark:bg-blue-900/10'
                    : 'border-transparent text-gray-400 hover:text-gray-600 dark:hover:text-slate-300 hover:bg-gray-50/50 dark:hover:bg-slate-900/20'
                )}
              >
                <tab.icon className="md:w-5 md:h-5 w-3 h-3" />
                <span className="whitespace-nowrap uppercase tracking-widest">{tab.label}</span>
              </button>
            ))}
          </div>
        )}

        {/* Dynamic Search/Filter Row */}
        {(onSearchChange || extraRow) && (
          <div className="p-2 flex items-center gap-2 bg-gray-50/50 dark:bg-slate-900/30 border-t border-gray-100 dark:border-slate-800">
            {onSearchChange && (
              <div className="relative flex-1 group">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors" size={14} />
                <input
                  type="text"
                  placeholder={searchPlaceholder || "بحث ذكي..."}
                  value={searchValue}
                  onChange={(e) => onSearchChange(e.target.value)}
                  className="w-full bg-white dark:bg-slate-800 border-2 border-gray-100 dark:border-slate-700 rounded-xl py-1.5 md:py-3 pr-10 pl-4 text-[10px] md:text-sm font-black outline-none focus:border-blue-500/20 transition-all"
                />
              </div>
            )}
            {extraRow}
          </div>
        )}
      </div>
    </div>
  );
};

export default MicroHeader;
