
import React from 'react';
import { cn } from '../../core/utils';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  noPadding?: boolean;
}

const Card: React.FC<CardProps> = ({ className, children, noPadding, ...props }) => {
  return (
    <div 
      className={cn(
        "bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-100 dark:border-slate-800 overflow-hidden transition-all duration-300", 
        !noPadding && "p-2.5 sm:p-3",
        className
      )} 
      {...props}
    >
      {children}
    </div>
  );
};

export default Card;
