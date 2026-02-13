import React, { useState, useEffect, Suspense, useMemo } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import TabBar from './TabBar';
import { LayoutDashboard, ShoppingBag, Store, Wrench, WifiOff } from 'lucide-react';
import { ROUTES } from '../../core/routes/paths';
import { useI18nStore } from '../../lib/i18nStore';
import { useThemeStore } from '../../lib/themeStore';
import { ErrorBoundary } from '../base/ErrorBoundary';
import PageLoader from '../base/PageLoader';
import { cn } from '../../core/utils';
import { useBreakpoint } from '../../lib/hooks/useBreakpoint';
import { useTranslation } from '../../lib/hooks/useTranslation';
import { useNetworkStatus } from '../../lib/hooks/useNetworkStatus';
import { useTabStore, Tab } from '../../core/store/useTabStore';

const MainLayout: React.FC = () => {
  const isDesktop = useBreakpoint('md');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(isDesktop);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const isOnline = useNetworkStatus();

  const { dir } = useI18nStore();
  const location = useLocation();
  const navigate = useNavigate();
  const { initializeTheme } = useThemeStore();
  const { t } = useTranslation();
  const { tabs, activeTabId, addTab, setActiveTab } = useTabStore();

  useEffect(() => {
    initializeTheme();
  }, [initializeTheme]);

  useEffect(() => {
    setIsSidebarCollapsed(isDesktop);
  }, [isDesktop]);

  const navItems = useMemo(() => [
    { id: 'dashboard', icon: LayoutDashboard, label: t('overview'), path: ROUTES.DASHBOARD.ROOT },
    { id: 'pos', icon: Store, label: t('pos'), path: ROUTES.DASHBOARD.POS },
    { id: 'sales', icon: ShoppingBag, label: t('invoices'), path: ROUTES.DASHBOARD.SALES },
    { id: 'inventory', icon: Wrench, label: t('products'), path: ROUTES.DASHBOARD.INVENTORY },
    { id: 'accounting', icon: LayoutDashboard, label: t('accounting'), path: ROUTES.DASHBOARD.ACCOUNTING },
    { id: 'purchases', icon: ShoppingBag, label: t('purchases'), path: ROUTES.DASHBOARD.PURCHASES },
    { id: 'expenses', icon: ShoppingBag, label: t('expenses'), path: ROUTES.DASHBOARD.EXPENSES },
    { id: 'suppliers', icon: Store, label: t('suppliers'), path: ROUTES.DASHBOARD.SUPPLIERS },
    { id: 'clients', icon: Store, label: t('clients'), path: ROUTES.DASHBOARD.CLIENTS },
    { id: 'reports', icon: LayoutDashboard, label: t('reports'), path: ROUTES.DASHBOARD.REPORTS },
    { id: 'settings', icon: Wrench, label: t('settings'), path: ROUTES.DASHBOARD.SETTINGS },
    { id: 'appearance', icon: Wrench, label: t('appearance'), path: ROUTES.DASHBOARD.APPEARANCE },
    { id: 'bonds', icon: LayoutDashboard, label: t('bonds'), path: ROUTES.DASHBOARD.BONDS },
  ], [t]);

  // Handle automatic tab addition on navigation
  useEffect(() => {
    const currentNavItem = navItems.find(item => item.path === location.pathname);
    if (currentNavItem) {
      if (activeTabId !== currentNavItem.id) {
        addTab({
          id: currentNavItem.id,
          path: currentNavItem.path,
          title: currentNavItem.label,
          label: currentNavItem.label,
          icon: currentNavItem.icon
        });
      }
    } else if (location.pathname === '/') {
      const dash = navItems.find(i => i.id === 'dashboard');
      if (dash && activeTabId !== 'dashboard') {
        addTab({ ...dash, title: dash.label });
      }
    }
  }, [location.pathname, addTab, navItems, activeTabId]);

  useEffect(() => {
    setIsMobileSidebarOpen(false);
  }, [location.pathname]);

  return (
    <div className="h-screen bg-gray-50 dark:bg-slate-950 overflow-hidden font-sans flex flex-col" dir={dir}>
      {/* Network Alert Overlay */}
      {!isOnline && (
        <div className="fixed top-0 left-0 right-0 h-1 bg-rose-600 z-[300] animate-pulse"></div>
      )}

      {/* Mobile Sidebar Overlay */}
      {isMobileSidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[90] md:hidden animate-in fade-in duration-300"
          onClick={() => setIsMobileSidebarOpen(false)}
        ></div>
      )}

      <div className="flex flex-1 overflow-hidden relative">
        <Sidebar
          isCollapsed={isSidebarCollapsed}
          toggleSidebar={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
          isMobileOpen={isMobileSidebarOpen}
          onCloseMobile={() => setIsMobileSidebarOpen(false)}
        />

        <div className={cn(
          "flex-1 flex flex-col h-full overflow-hidden relative transition-all duration-300 ease-in-out",
          isDesktop && (isSidebarCollapsed
            ? (dir === 'rtl' ? 'md:mr-16' : 'md:ml-16')
            : (dir === 'rtl' ? 'md:mr-48' : 'md:ml-48'))
        )}>
          <Header onMenuClick={() => setIsMobileSidebarOpen(true)} />

          {/* Multi-Tab Bar */}
          <div className="hidden md:block">
            <TabBar />
          </div>

          {!isOnline && (
            <div className="bg-rose-500 text-white text-[9px] font-black py-1.5 flex items-center justify-center gap-2 uppercase tracking-widest shadow-lg">
              <WifiOff size={12} />
              <span>Offline Mode Active - Data synced to neural local cache</span>
            </div>
          )}

          <main className="flex-1 overflow-hidden relative pb-20 md:pb-0">
            <ErrorBoundary>
              <div className="h-full w-full relative">
                {/* 
                  Instead of a single Outlet, we render all tabs and use CSS to show only the active one.
                  This preserves the DOM state (input values, scroll position) of inactive tabs.
                */}
                {tabs.length === 0 ? (
                  <Suspense fallback={<PageLoader />}>
                    <div className="h-full overflow-y-auto custom-scrollbar p-4">
                      <Outlet />
                    </div>
                  </Suspense>
                ) : (
                  tabs.map((tab) => (
                    <div
                      key={tab.id}
                      className={cn(
                        "absolute inset-0 overflow-y-auto custom-scrollbar p-4 transition-opacity duration-300",
                        tab.id === activeTabId ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
                      )}
                    >
                      <Suspense fallback={<PageLoader />}>
                        {/* We use the current Outlet content for the active tab path */}
                        {tab.id === activeTabId ? <Outlet /> : null}
                      </Suspense>
                    </div>
                  ))
                )}
              </div>
            </ErrorBoundary>
          </main>

          {/* Tactical Mobile Navigation */}
          <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t-2 border-gray-100 dark:border-slate-800 h-16 flex items-center justify-around z-[80] px-2 shadow-[0_-4px_20px_rgba(0,0,0,0.1)]">
            {navItems.slice(0, 4).map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <button
                  key={item.path}
                  onClick={() => navigate(item.path)}
                  className={cn(
                    "flex flex-col items-center justify-center flex-1 h-full transition-all duration-300 active:scale-90",
                    isActive ? "text-blue-600 dark:text-blue-400" : "text-gray-400 dark:text-slate-500"
                  )}
                >
                  <div className={cn(
                    "p-2 rounded-xl transition-all duration-500",
                    isActive ? "bg-blue-600 text-white shadow-lg shadow-blue-500/20" : "hover:bg-gray-100 dark:hover:bg-slate-800"
                  )}>
                    <item.icon size={20} strokeWidth={isActive ? 3 : 2} />
                  </div>
                  <span className="text-[8px] font-black mt-1 uppercase tracking-widest leading-none">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>
    </div>
  );
};

export default MainLayout;