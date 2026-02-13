
import React from 'react';
import { Check, Moon } from 'lucide-react';
import { ThemePreset } from '../types';
import { cn } from '../../../core/utils';

interface Props {
  preset: ThemePreset;
  isActive: boolean;
  onSelect: (id: string) => void;
}

const ThemePresetCard: React.FC<Props> = ({ preset, isActive, onSelect }) => {
  return (
    <button 
      onClick={() => onSelect(preset.id)}
      className={cn(
        "group relative flex flex-col bg-white dark:bg-slate-900 rounded-2xl border-2 transition-all duration-300 text-right overflow-hidden active:scale-[0.98]",
        isActive ? "border-blue-500 shadow-xl shadow-blue-500/10" : "border-gray-100 dark:border-slate-800 hover:border-blue-200"
      )}
    >
      {/* Selection Dot */}
      <div className={cn(
        "absolute top-2 left-2 z-20 w-4 h-4 rounded-full flex items-center justify-center transition-all",
        isActive ? "bg-blue-500 text-white scale-100" : "bg-gray-100 dark:bg-slate-800 scale-0"
      )}>
        <Check size={10} strokeWidth={4} />
      </div>

      {/* Preview Section */}
      <div className="flex h-20 w-full border-b dark:border-slate-800">
        {/* Left Side: 3 Color Strips */}
        <div className="w-[30%] flex flex-col h-full">
          {preset.colors.map((color, i) => (
            <div key={i} className="flex-1" style={{ backgroundColor: color }} />
          ))}
        </div>
        {/* Right Side: Main Preview Color */}
        <div className="flex-1 relative h-full" style={{ backgroundColor: preset.previewColor }}>
           {preset.isDark && (
              <div className="absolute top-1.5 right-1.5 p-0.5 bg-black/20 rounded-full">
                <Moon size={8} className="text-white" />
              </div>
           )}
           <div className="absolute inset-0 bg-gradient-to-l from-black/5 to-transparent"></div>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-3 flex-1 bg-white dark:bg-slate-900 transition-colors text-right">
        <h4 className="text-[10px] font-black text-gray-800 dark:text-slate-100 mb-0.5">{preset.name}</h4>
        <p className="text-[8px] font-bold text-gray-400 dark:text-slate-500 leading-tight">{preset.description}</p>
      </div>
    </button>
  );
};

export default ThemePresetCard;
