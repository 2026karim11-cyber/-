import React, { useState } from 'react';
import TreasurySidebar from './TreasurySidebar';
import TreasuryDashboard from './TreasuryDashboard';
import LedgerView from '../reports/LedgerView';
import { useAuthStore } from '../../../auth/store';
import { accountsService } from '../../services/accountsService';
import { RefreshCw } from 'lucide-react';

interface Props {
    dateRange: { from: string; to: string };
}

const TreasuryView: React.FC<Props> = ({ dateRange }) => {
    const [selectedAccountId, setSelectedAccountId] = useState<string | null>(null);
    const { user } = useAuthStore();
    const [isSeeding, setIsSeeding] = useState(false);

    const handleSeed = async () => {
        if (!user?.company_id) return;
        if (!window.confirm('هل تريد إضافة صناديق العملات الافتراضية (ريال يمني، سعودي، دولار...)؟')) return;

        setIsSeeding(true);
        try {
            await accountsService.seedYemeniExchanges(user.company_id);
            alert('تم إضافة الحسابات بنجاح. يرجى تحديث الصفحة لرؤيتها.');
            window.location.reload();
        } catch (error) {
            console.error(error);
            alert('حدث خطأ أثناء الإضافة');
        } finally {
            setIsSeeding(false);
        }
    };

    return (
        <div className="flex flex-col lg:flex-row gap-6 items-start">
            <aside className="w-full lg:w-[380px] flex-shrink-0 lg:sticky lg:top-4">
                <TreasurySidebar onSelectAccount={setSelectedAccountId} selectedAccountId={selectedAccountId} />
            </aside>
            <main className="flex-1 w-full min-w-0">
                {selectedAccountId ? (
                    <div className="bg-white dark:bg-slate-900 border dark:border-slate-800 shadow-sm">
                        <LedgerView dateRange={dateRange} accountId={selectedAccountId} />
                    </div>
                ) : (
                    <TreasuryDashboard dateRange={dateRange} />
                )}

                {/* Temporary Seed Button */}
                <div className="fixed bottom-4 left-4 z-50">
                    <button
                        onClick={handleSeed}
                        disabled={isSeeding}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-full shadow-lg text-sm font-bold flex items-center gap-2"
                        title="إضافة صناديق العملات"
                    >
                        <RefreshCw size={16} className={isSeeding ? "animate-spin" : ""} />
                        {isSeeding ? 'جاري الإضافة...' : 'تحديث الصناديق'}
                    </button>
                </div>
            </main>
        </div>
    );
};

export default TreasuryView;
