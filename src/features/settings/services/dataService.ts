import { AutoBackupConfig } from '../types';

export const dataService = {
    getStorageStats: () => {
        return {
            totalRecords: 'Cloud Sync Active',
            details: { backend: 'Supabase' },
            lastSync: new Date().toISOString()
        };
    },

    exportSystemData: () => {
        alert("تصدير البيانات متاح حالياً من خلال لوحة تحكم Supabase فقط.");
    },

    importSystemData: async (file: File) => {
        alert("استيراد البيانات متاح حالياً من خلال لوحة تحكم Supabase فقط.");
    },

    getAutoBackupConfig: (): AutoBackupConfig => { return { enabled: true, frequency: 'daily', retentionDays: 30, includeImages: false, lastBackupStatus: 'success' }; },
    saveAutoBackupConfig: (config: AutoBackupConfig) => { }
};
