import { companyService } from './services/companyService';
import { warehouseService } from './services/warehouseService';
import { fiscalService } from './services/fiscalService';
import { currencyService } from './services/currencyService';
import { dataService } from './services/dataService';

export const settingsService = {
    ...companyService,
    ...warehouseService,
    ...fiscalService,
    ...currencyService,
    ...dataService,
};
