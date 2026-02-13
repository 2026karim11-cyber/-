/**
 * @deprecated ⚠️ This file is deprecated. Please use 'lib/supabase' directly.
 * Helpers (generateUUID, etc.) have been moved to 'utils/common'.
 */

// Re-export core client
export { supabase, getCurrentUserId, isAuthenticated } from './supabase';

// Deprecated constants
export const isSupabaseConfigured = true;
export const currentStorageMode = 'supabase';

// Re-export common utils compatibility
import { generateUUID as genUUID, getCurrentTimestamp as getTs } from '../utils/common';
export const generateUUID = genUUID;
export const getCurrentTimestamp = getTs;

