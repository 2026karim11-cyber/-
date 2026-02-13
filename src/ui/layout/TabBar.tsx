import React from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { useTabStore, Tab } from '../../core/store/useTabStore';
import { cn } from '../../core/utils';
import { useNavigate } from 'react-router-dom';

const TabBar: React.FC = () => {
    const { tabs, activeTabId, removeTab, setActiveTab } = useTabStore();
    const navigate = useNavigate();

    if (tabs.length === 0) return null;

    return (
        <div className="flex items-center bg-white dark:bg-slate-900 border-b dark:border-slate-800 h-10 md:h-14 overflow-x-auto custom-scrollbar no-scrollbar select-none">
            <div className="flex-1 flex gap-0.5 px-2">
                {tabs.map((tab) => {
                    const isActive = tab.id === activeTabId;
                    const Icon = tab.icon;

                    return (
                        <div
                            key={tab.id}
                            onClick={() => {
                                setActiveTab(tab.id);
                                navigate(tab.path);
                            }}
                            className={cn(
                                "group flex items-center gap-2 px-3 md:px-5 min-w-[120px] md:min-w-[180px] max-w-[200px] md:max-w-[300px] h-9 md:h-12 mt-1 rounded-t-lg transition-all cursor-pointer relative",
                                isActive
                                    ? "bg-gray-50 dark:bg-slate-950 text-blue-600 dark:text-blue-400 border-x border-t dark:border-slate-800"
                                    : "text-gray-500 hover:bg-gray-100 dark:hover:bg-slate-800/50"
                            )}
                        >
                            {Icon && <Icon className={cn("md:w-5 md:h-5 w-3.5 h-3.5", isActive ? "text-blue-500" : "text-gray-400")} />}
                            <span className="text-[10px] md:text-sm font-black uppercase truncate flex-1">{tab.label}</span>

                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    removeTab(tab.id);
                                }}
                                className={cn(
                                    "p-0.5 rounded-full hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors",
                                    isActive ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                                )}
                            >
                                <X size={10} />
                            </button>

                            {isActive && (
                                <div className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-blue-600 dark:bg-blue-500 z-10"></div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default TabBar;
