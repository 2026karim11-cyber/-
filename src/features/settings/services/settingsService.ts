import { companyApi } from '../api/companyApi';
import { CompanyFormData, CompanySettings } from '../types';
import { companySettingsApi } from '../api/companySettingsApi';

export const settingsService = {
  getCompanyProfile: async (companyId: string) => {
    const { data, error } = await companyApi.getCompany(companyId);
    if (error) throw error;
    return data;
  },

  updateProfile: async (companyId: string, data: CompanyFormData) => {
    const { error } = await companyApi.updateCompany(companyId, data);
    if (error) throw error;
  },

  getCompanySettings: async (companyId: string) => {
    const { data, error } = await companySettingsApi.getSettings(companyId);
    if (error) throw error;
    return data;
  },

  updateCompanySettings: async (companyId: string, data: Partial<CompanySettings>) => {
    const { data: updatedData, error } = await companySettingsApi.updateSettings(companyId, data);
    if (error) throw error;
    return updatedData;
  },

  exportDataAsJSON: (data: any, fileName: string) => {
    const jsonString = `data:text/json;chatset=utf-8,${encodeURIComponent(
      JSON.stringify(data)
    )}`;
    const link = document.createElement("a");
    link.href = jsonString;
    link.download = `${fileName}.json`;
    link.click();
  }
};
