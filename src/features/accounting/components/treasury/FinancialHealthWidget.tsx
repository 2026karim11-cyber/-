
import React, { useEffect, useState } from 'react';
import { AlertTriangle, Info, CheckCircle, Bell } from 'lucide-react';
import { financialAlertsService, FinancialAlert } from '../services/financialAlertsService';
import { useTranslation } from 'react-i18next';

export const FinancialHealthWidget = () => {
    const { t } = useTranslation();
    const [alerts, setAlerts] = useState<FinancialAlert[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchAlerts();
    }, []);

    const fetchAlerts = async () => {
        try {
            const data = await financialAlertsService.getActiveAlerts();
            setAlerts(data);
        } catch (err) {
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    const handleDismiss = async (id: string) => {
        try {
            await financialAlertsService.markAsRead(id);
            setAlerts(prev => prev.filter(a => a.id !== id));
        } catch (err) {
            console.error(err);
        }
    };

    if (isLoading) return null; // Or skeleton
    if (alerts.length === 0) return null; // Hide if no alerts

    return (
        <div className="mb-6 space-y-2 animate-in slide-in-from-top-2 duration-500">
            {alerts.map(alert => (
                <div
                    key={alert.id}
                    className={`
            p-4 rounded-lg border shadow-sm flex items-start gap-3
            ${alert.severity === 'critical' ? 'bg-rose-50 border-rose-200 text-rose-900 dark:bg-rose-900/20 dark:border-rose-800 dark:text-rose-100' : ''}
            ${alert.severity === 'high' ? 'bg-orange-50 border-orange-200 text-orange-900 dark:bg-orange-900/20 dark:border-orange-800 dark:text-orange-100' : ''}
            ${alert.severity === 'medium' ? 'bg-yellow-50 border-yellow-200 text-yellow-900 dark:bg-yellow-900/20 dark:border-yellow-800 dark:text-yellow-100' : ''}
            ${alert.severity === 'low' ? 'bg-blue-50 border-blue-200 text-blue-900 dark:bg-blue-900/20 dark:border-blue-800 dark:text-blue-100' : ''}
          `}
                >
                    <div className="mt-0.5 shrink-0">
                        {alert.severity === 'critical' ? <AlertTriangle className="h-5 w-5 text-rose-600" /> : <Bell className="h-5 w-5" />}
                    </div>
                    <div className="flex-1">
                        <h3 className="font-bold text-sm">{alert.title}</h3>
                        <p className="text-sm opacity-90">{alert.message}</p>
                        <p className="text-[10px] mt-1 opacity-60">
                            {new Date(alert.created_at).toLocaleDateString()} {new Date(alert.created_at).toLocaleTimeString()}
                        </p>
                    </div>
                    <button
                        onClick={() => handleDismiss(alert.id)}
                        className="p-1 hover:bg-black/5 rounded-full transition-colors"
                        title={t('Dismiss')}
                    >
                        <CheckCircle className="h-4 w-4 opacity-50 hover:opacity-100" />
                    </button>
                </div>
            ))}
        </div>
    );
};
