
// Export individual API modules for granular usage
export * from './accountsApi';
export * from './journalsApi';
export * from './reportsApi';
export * from './taxApi';
export * from './costCenterApi';

// Optional: Export a combined object if needed for backward compatibility
import { accountsApi } from './accountsApi';
import { journalsApi } from './journalsApi';
import { reportsApi } from './reportsApi';
import { taxApi } from './taxApi';
import { costCenterApi } from './costCenterApi';

export const accountingApi = {
  ...accountsApi,
  ...journalsApi,
  ...reportsApi,
  ...taxApi,
  ...costCenterApi
};