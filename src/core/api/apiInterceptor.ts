
import { PostgrestError } from '@supabase/supabase-js';
import { useFeedbackStore } from '../../features/feedback/store';

// export interface PostgrestError {
//     message: string;
//     details: string;
//     hint: string;
//     code: string;
// }


/**
 * Global API Interceptor for Supabase Requests
 * Wraps async Supabase calls to handle errors uniformly.
 */
export async function safeRequest<T>(
    promise: Promise<{ data: T | null; error: PostgrestError | null }>
): Promise<T | null> {
    try {
        const { data, error } = await promise;

        if (error) {
            handleSupabaseError(error);
            throw error; // Re-throw to let the caller handle specifics if needed, or stop execution
        }

        return data;
    } catch (err: any) {
        // If it's a network error or something not caught by Supabase response structure
        if (!err.code && !err.details) {
            useFeedbackStore.getState().showToast('خطأ في الاتصال', 'error', {
                message: err.message || 'Unknown network error',
                code: 'NETWORK_ERR',
                severity: 'critical'
            });
        }
        throw err;
    }
}

/**
 * Centralized Supabase Error Handler
 */
const handleSupabaseError = (error: PostgrestError) => {
    const { showToast } = useFeedbackStore.getState();

    // Custom mapping for common Supabase/Postgres error codes
    const errorMap: Record<string, string> = {
        '42501': 'ليس لديك صلاحية للقيام بهذا الإجراء (RLS)', // Permission denied
        '23505': 'هذا السجل موجود مسبقاً (بيانات مكررة)', // Unique violation
        '23503': 'لا يمكن الحذف لارتباط السجل ببيانات أخرى', // Foreign key violation
        'PGRST116': 'البيانات المطلوبة غير صحيحة أو غير موجودة', // JSON object empty
    };

    const friendlyMessage = errorMap[error.code] || 'حدث خطأ أثناء معالجة الطلب';

    showToast(friendlyMessage, 'error', {
        code: error.code,
        message: error.message,
        details: error.details,
        hint: error.hint,
        severity: error.code === '42501' ? 'warning' : 'error' // RLS is warning, System crash is error
    });
};
