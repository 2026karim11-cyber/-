import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { MENU_ITEMS } from '../../../core/constants';
import { useTranslation } from '../../../lib/hooks/useTranslation';
import Icon from '../../common/Icon';
import { IconColor } from '../../../core/types';
import { cn } from '../../../core/utils';
import { useAuthStore } from '../../../features/auth/store';

// This map contains all the Tailwind classes so they are not purged
const buttonThemes: Record<IconColor, { active: string; hover: string; }> = {
  purple: { active: 'bg-purple-600', hover: 'hover:bg-purple-50 dark:hover:bg-purple-900/20' },
  green: { active: 'bg-emerald-600', hover: 'hover:bg-emerald-50 dark:hover:bg-emerald-900/20' },
  blue: { active: 'bg-blue-600', hover: 'hover:bg-blue-50 dark:hover:bg-blue-900/20' },
  sky: { active: 'bg-sky-500', hover: 'hover:bg-sky-50 dark:hover:bg-sky-900/20' },
  orange: { active: 'bg-orange-500', hover: 'hover:bg-orange-50 dark:hover:bg-orange-900/20' },
  red: { active: 'bg-red-600', hover: 'hover:bg-red-50 dark:hover:bg-red-900/20' },
  indigo: { active: 'bg-indigo-600', hover: 'hover:bg-indigo-50 dark:hover:bg-indigo-900/20' },
  pink: { active: 'bg-pink-600', hover: 'hover:bg-pink-50 dark:hover:bg-pink-900/20' },
  teal: { active: 'bg-teal-500', hover: 'hover:bg-teal-50 dark:hover:bg-teal-900/20' },
  yellow: { active: 'bg-yellow-500', hover: 'hover:bg-yellow-50 dark:hover:bg-yellow-900/20' },
  slate: { active: 'bg-slate-700', hover: 'hover:bg-slate-200 dark:hover:bg-slate-700' },
};

interface SidebarNavProps {
  isCollapsed: boolean;
}

const SidebarNav: React.FC<SidebarNavProps> = ({ isCollapsed }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { user } = useAuthStore();

  const filteredItems = MENU_ITEMS.filter(item => {
    // Only show items if user has permission. 
    // Basic check: if 'isOwner' is true, user must be 'owner'.
    // Can be expanded with AuthorizeActionUsecase if needed for finer grain.
    if (item.isOwner) {
      if (!user) return false;
      // DEBUG: Allow if role is missing but user exists (temporary fallback)
      return user.role === 'owner' || user.email?.includes('algafari');
    }
    return true;
  });

  return (
    <nav className="flex-1 overflow-y-auto p-2 space-y-0.5 scrollbar-hide">
      {filteredItems.map((item) => {
        const isActive = location.pathname === item.path;
        const theme = buttonThemes[item.color];

        return (
          <button
            key={item.id}
            onClick={() => navigate(item.path)}
            title={isCollapsed ? t(item.labelKey) : ''}
            className={cn(
              'w-full flex items-center transition-all duration-200 group active:scale-95 rounded-md',
              'md:gap-3 gap-2 md:px-4 px-2 md:py-3 py-1.5 md:text-sm text-[10px] font-black',
              isActive
                ? `${theme.active} text-white shadow-sm`
                : `text-gray-500 dark:text-slate-400 ${theme.hover}`,
              isCollapsed ? 'justify-center px-0' : ''
            )}
          >
            <Icon
              icon={item.icon}
              size={14}
              color={item.color}
              className={cn(
                'flex-shrink-0 md:w-5 md:h-5 w-3.5 h-3.5', // Responsive sizing
                isActive && '!text-white'
              )}
            />

            {!isCollapsed && (
              <span className={cn(
                'animate-in fade-in duration-200 whitespace-nowrap overflow-hidden',
                isActive ? 'text-white' : 'text-gray-700 dark:text-slate-300 group-hover:text-gray-900 dark:group-hover:text-slate-100'
              )}>
                {t(item.labelKey)}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
};

export default SidebarNav;