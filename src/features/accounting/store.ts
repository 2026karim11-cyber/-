import { create } from 'zustand';
import { AccountingView } from './types/index';

interface AccountingState {
    activeView: AccountingView;
    isModalOpen: boolean;
    dateRange: { from: string; to: string };
    setActiveView: (view: AccountingView) => void;
    openJournalModal: () => void;
    closeJournalModal: () => void;
    setDateRange: (range: { from: string; to: string } | ((prev: { from: string; to: string }) => { from: string; to: string })) => void;
}

export const useAccountingStore = create<AccountingState>((set) => ({
    activeView: 'overview',
    isModalOpen: false,
    dateRange: {
        from: new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0],
        to: new Date().toISOString().split('T')[0]
    },
    setActiveView: (view) => set({ activeView: view }),
    openJournalModal: () => set({ isModalOpen: true }),
    closeJournalModal: () => set({ isModalOpen: false }),
    setDateRange: (range) => set((state) => ({
        dateRange: typeof range === 'function' ? range(state.dateRange) : range
    })),
}));

export const useAccountingView = () => {
    const store = useAccountingStore();
    return {
        activeView: store.activeView,
        setActiveView: store.setActiveView,
        isModalOpen: store.isModalOpen,
        openJournalModal: store.openJournalModal,
        closeJournalModal: store.closeJournalModal,
        dateRange: store.dateRange,
        setDateRange: store.setDateRange,
    };
};
