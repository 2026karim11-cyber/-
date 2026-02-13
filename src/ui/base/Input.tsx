
import React, { InputHTMLAttributes, forwardRef } from 'react';
import { cn } from '../../core/utils';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
  onIconClick?: () => void; // إضافة خاصية للنقر على الأيقونة
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, icon, onIconClick, ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label className="block text-[10px] font-black text-gray-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 px-1">
            {label}
          </label>
        )}
        <div className="relative">
          <input
            ref={ref}
            className={cn(
              "w-full px-4 py-3 bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-slate-700 rounded-xl",
              "text-sm font-bold text-gray-800 dark:text-slate-100 placeholder:text-gray-400",
              "focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500",
              icon ? "pr-10" : "pr-4",
              error ? "border-rose-500 ring-rose-500/30" : "",
              className
            )}
            {...props}
          />
          {icon && (
            <div 
              onClick={onIconClick}
              className={cn(
                "absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-500 transition-colors",
                onIconClick ? "cursor-pointer hover:text-blue-600 dark:hover:text-blue-400" : "pointer-events-none"
              )}
            >
              {React.cloneElement(icon as React.ReactElement, { size: 18 })}
            </div>
          )}
        </div>
        {error && (
          <p className="text-[9px] text-rose-600 mt-1 font-bold px-1">
            {error}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
export default Input;
