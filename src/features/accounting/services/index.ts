import { accountsService } from './accountsService';
import { journalService } from './journalService';
import { reportService } from './reportService';
import { taxService } from './taxService';
import { costCenterService } from './costCenterService';
import { settingsService } from '../../settings/service';

export const accountingService = {
  ...accountsService,
  ...journalService,
  ...reportService,
  ...taxService,
  ...costCenterService,
  fetchFiscalYears: settingsService.fetchFiscalYears
};