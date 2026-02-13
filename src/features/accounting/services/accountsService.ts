
import { Account, AccountFormData } from '../types/index';
import { accountsApi } from '../api/accountsApi';
// Fix: Added missing supabase import
import { supabase } from '../../../lib/supabaseClient';

export const accountsService = {
  getAccounts: async (companyId: string): Promise<Account[]> => {
    const { data, error } = await accountsApi.getAccounts(companyId);
    if (error) throw error;

    // تحويل البيانات من السكيما (snake_case) إلى النموذج المطلوب في الواجهة
    return (data || []).map((acc: any) => ({
      id: acc.id,
      company_id: acc.company_id,
      code: acc.code,
      name: acc.name_ar, // استخدام الحقل العربي
      type: acc.main_type, // Updated from acc.type to acc.main_type
      balance: acc.current_balance,
      currency_code: acc.currency_code || 'SAR',
      is_system: acc.is_system || false,
      is_active: acc.is_active !== false,
      is_parent: acc.is_parent || false,
      parent_id: acc.parent_id
    }));
  },

  createAccount: async (data: AccountFormData, companyId: string): Promise<Account> => {
    const { data: account, error } = await accountsApi.createAccount({
      company_id: companyId,
      code: data.code,
      name_ar: data.name,
      type: data.type,
      parent_id: data.parent_id,
      currency_code: 'SAR',
      is_system: false
    } as any);

    if (error) throw error;
    return account as unknown as Account;
  },

  // Fix: Added missing deleteAccount method
  deleteAccount: async (id: string, isSystem: boolean) => {
    if (isSystem) throw new Error("لا يمكن حذف حساب نظام");
    const { error } = await accountsApi.deleteAccount(id);
    if (error) throw error;
  },

  seedDefaultAccounts: async (companyId: string) => {
    // 1. Define the Standard Arabic Chart of Accounts
    const defaultAccounts = [
      // ================= ASSETS (الأصول) =================
      { code: '1000', name: 'الأصول', type: 'asset', is_system: true, parent_code: null, normal_balance: 'debit' },
      // Current Assets
      { code: '1100', name: 'الأصول المتداولة', type: 'asset', is_system: true, parent_code: '1000', normal_balance: 'debit' },
      { code: '1110', name: 'النقدية وما في حكمها', type: 'asset', is_system: true, parent_code: '1100', normal_balance: 'debit' },
      { code: '1111', name: 'الصندوق الرئيسي', type: 'asset', is_system: false, parent_code: '1110', normal_balance: 'debit' },
      { code: '1112', name: 'البنك - حساب جاري', type: 'asset', is_system: false, parent_code: '1110', normal_balance: 'debit' },
      { code: '1113', name: 'عهدة نقدية', type: 'asset', is_system: false, parent_code: '1110', normal_balance: 'debit' },
      // Multi-Currency Funds
      { code: '1114', name: 'صندوق الريال اليمني', type: 'asset', is_system: false, parent_code: '1110', normal_balance: 'debit', currency_code: 'YER' },
      { code: '1115', name: 'صندوق الريال السعودي', type: 'asset', is_system: false, parent_code: '1110', normal_balance: 'debit', currency_code: 'SAR' },
      { code: '1116', name: 'صندوق الريال العماني', type: 'asset', is_system: false, parent_code: '1110', normal_balance: 'debit', currency_code: 'OMR' },
      { code: '1117', name: 'صندوق الدولار الأمريكي', type: 'asset', is_system: false, parent_code: '1110', normal_balance: 'debit', currency_code: 'USD' },
      { code: '1118', name: 'صندوق اليوان الصيني', type: 'asset', is_system: false, parent_code: '1110', normal_balance: 'debit', currency_code: 'CNY' },
      // Exchange Companies
      { code: '1119', name: 'شركات الصرافة', type: 'asset', is_system: true, parent_code: '1110', normal_balance: 'debit' },
      // Al-Kuraimi
      { code: '111901', name: 'الكريمي للصرافة', type: 'asset', is_system: false, parent_code: '1119', normal_balance: 'debit' },
      { code: '11190101', name: 'الكريمي - ريال سعودي', type: 'asset', is_system: false, parent_code: '111901', normal_balance: 'debit', currency_code: 'SAR' },
      { code: '11190102', name: 'الكريمي - ريال عماني', type: 'asset', is_system: false, parent_code: '111901', normal_balance: 'debit', currency_code: 'OMR' },
      { code: '11190103', name: 'الكريمي - ريال يمني', type: 'asset', is_system: false, parent_code: '111901', normal_balance: 'debit', currency_code: 'YER' },
      { code: '11190104', name: 'الكريمي - دولار أمريكي', type: 'asset', is_system: false, parent_code: '111901', normal_balance: 'debit', currency_code: 'USD' },
      // Al-Quds
      { code: '111902', name: 'القدس للصرافة', type: 'asset', is_system: false, parent_code: '1119', normal_balance: 'debit' },
      { code: '11190201', name: 'القدس - ريال سعودي', type: 'asset', is_system: false, parent_code: '111902', normal_balance: 'debit', currency_code: 'SAR' },
      { code: '11190202', name: 'القدس - ريال عماني', type: 'asset', is_system: false, parent_code: '111902', normal_balance: 'debit', currency_code: 'OMR' },
      { code: '11190203', name: 'القدس - ريال يمني', type: 'asset', is_system: false, parent_code: '111902', normal_balance: 'debit', currency_code: 'YER' },
      { code: '11190204', name: 'القدس - دولار أمريكي', type: 'asset', is_system: false, parent_code: '111902', normal_balance: 'debit', currency_code: 'USD' },
      // Al-Thawr
      { code: '111903', name: 'الثور للصرافة', type: 'asset', is_system: false, parent_code: '1119', normal_balance: 'debit' },
      { code: '11190301', name: 'الثور - ريال سعودي', type: 'asset', is_system: false, parent_code: '111903', normal_balance: 'debit', currency_code: 'SAR' },
      { code: '11190302', name: 'الثور - ريال عماني', type: 'asset', is_system: false, parent_code: '111903', normal_balance: 'debit', currency_code: 'OMR' },
      { code: '11190303', name: 'الثور - ريال يمني', type: 'asset', is_system: false, parent_code: '111903', normal_balance: 'debit', currency_code: 'YER' },
      { code: '11190304', name: 'الثور - دولار أمريكي', type: 'asset', is_system: false, parent_code: '111903', normal_balance: 'debit', currency_code: 'USD' },
      // Bin Ali
      { code: '111904', name: 'بن علي للصرافة', type: 'asset', is_system: false, parent_code: '1119', normal_balance: 'debit' },
      { code: '11190401', name: 'بن علي - ريال سعودي', type: 'asset', is_system: false, parent_code: '111904', normal_balance: 'debit', currency_code: 'SAR' },
      { code: '11190402', name: 'بن علي - ريال عماني', type: 'asset', is_system: false, parent_code: '111904', normal_balance: 'debit', currency_code: 'OMR' },
      { code: '11190403', name: 'بن علي - ريال يمني', type: 'asset', is_system: false, parent_code: '111904', normal_balance: 'debit', currency_code: 'YER' },
      { code: '11190404', name: 'بن علي - دولار أمريكي', type: 'asset', is_system: false, parent_code: '111904', normal_balance: 'debit', currency_code: 'USD' },
      // Al-Rashad
      { code: '111905', name: 'الرشاد للصرافة', type: 'asset', is_system: false, parent_code: '1119', normal_balance: 'debit' },
      { code: '11190501', name: 'الرشاد - ريال سعودي', type: 'asset', is_system: false, parent_code: '111905', normal_balance: 'debit', currency_code: 'SAR' },
      { code: '11190502', name: 'الرشاد - ريال عماني', type: 'asset', is_system: false, parent_code: '111905', normal_balance: 'debit', currency_code: 'OMR' },
      { code: '11190503', name: 'الرشاد - ريال يمني', type: 'asset', is_system: false, parent_code: '111905', normal_balance: 'debit', currency_code: 'YER' },
      { code: '11190504', name: 'الرشاد - دولار أمريكي', type: 'asset', is_system: false, parent_code: '111905', normal_balance: 'debit', currency_code: 'USD' },

      { code: '1120', name: 'العملاء والذمم المدينة', type: 'asset', is_system: true, parent_code: '1100', normal_balance: 'debit' },
      { code: '1121', name: 'العملاء', type: 'asset', is_system: true, parent_code: '1120', normal_balance: 'debit' },
      { code: '1122', name: 'أوراق القبض', type: 'asset', is_system: false, parent_code: '1120', normal_balance: 'debit' },
      { code: '1123', name: 'سلف الموظفين', type: 'asset', is_system: false, parent_code: '1120', normal_balance: 'debit' },
      { code: '1130', name: 'المخزون', type: 'asset', is_system: true, parent_code: '1100', normal_balance: 'debit' },
      { code: '1131', name: 'مخزون البضاعة', type: 'asset', is_system: true, parent_code: '1130', normal_balance: 'debit' },
      { code: '1132', name: 'مخزون مواد خام', type: 'asset', is_system: false, parent_code: '1130', normal_balance: 'debit' },
      // Non-Current Assets
      { code: '1200', name: 'الأصول غير المتداولة (الثابتة)', type: 'asset', is_system: true, parent_code: '1000', normal_balance: 'debit' },
      { code: '1210', name: 'الأراضي والمباني', type: 'asset', is_system: false, parent_code: '1200', normal_balance: 'debit' },
      { code: '1220', name: 'السيارات ووسائل النقل', type: 'asset', is_system: false, parent_code: '1200', normal_balance: 'debit' },
      { code: '1230', name: 'الآلات والمعدات', type: 'asset', is_system: false, parent_code: '1200', normal_balance: 'debit' },
      { code: '1240', name: 'الأثاث والتجهيزات المكتبية', type: 'asset', is_system: false, parent_code: '1200', normal_balance: 'debit' },
      { code: '1250', name: 'أجهزة الكمبيوتر والبرمجيات', type: 'asset', is_system: false, parent_code: '1200', normal_balance: 'debit' },

      // ================= LIABILITIES (الخصوم) =================
      { code: '2000', name: 'الخصوم', type: 'liability', is_system: true, parent_code: null, normal_balance: 'credit' },
      // Current Liabilities
      { code: '2100', name: 'الخصوم المتداولة', type: 'liability', is_system: true, parent_code: '2000', normal_balance: 'credit' },
      { code: '2110', name: 'الموردين والذمم الدائنة', type: 'liability', is_system: true, parent_code: '2100', normal_balance: 'credit' },
      { code: '2111', name: 'الموردين', type: 'liability', is_system: true, parent_code: '2110', normal_balance: 'credit' },
      { code: '2112', name: 'أوراق الدفع', type: 'liability', is_system: false, parent_code: '2110', normal_balance: 'credit' },
      { code: '2120', name: 'المصروفات المستحقة', type: 'liability', is_system: false, parent_code: '2100', normal_balance: 'credit' },
      { code: '2130', name: 'الضرائب المستحقة (ضريبة القيمة المضافة)', type: 'liability', is_system: true, parent_code: '2100', normal_balance: 'credit' },
      // Non-Current Liabilities
      { code: '2200', name: 'الخصوم غير المتداولة', type: 'liability', is_system: true, parent_code: '2000', normal_balance: 'credit' },
      { code: '2210', name: 'قروض طويلة الأجل', type: 'liability', is_system: false, parent_code: '2200', normal_balance: 'credit' },
      { code: '2220', name: 'مخصص مكافأة نهاية الخدمة', type: 'liability', is_system: false, parent_code: '2200', normal_balance: 'credit' },

      // ================= EQUITY (حقوق الملكية) =================
      { code: '3000', name: 'حقوق الملكية', type: 'equity', is_system: true, parent_code: null, normal_balance: 'credit' },
      { code: '3100', name: 'رأس المال', type: 'equity', is_system: true, parent_code: '3000', normal_balance: 'credit' },
      { code: '3200', name: 'جاري المالك / مسحوبات', type: 'equity', is_system: false, parent_code: '3000', normal_balance: 'credit' },
      { code: '3300', name: 'الأرباح المبقاة (مرحلة)', type: 'equity', is_system: true, parent_code: '3000', normal_balance: 'credit' },
      { code: '3400', name: 'أرباح/خسائر العام الحالي', type: 'equity', is_system: true, parent_code: '3000', normal_balance: 'credit' },

      // ================= REVENUE (الإيرادات) =================
      { code: '4000', name: 'الإيرادات', type: 'revenue', is_system: true, parent_code: null, normal_balance: 'credit' },
      { code: '4100', name: 'إيرادات المبيعات', type: 'revenue', is_system: true, parent_code: '4000', normal_balance: 'credit' },
      { code: '4110', name: 'مبيعات البضائع', type: 'revenue', is_system: true, parent_code: '4100', normal_balance: 'credit' },
      { code: '4120', name: 'مردودات ومسموحات المبيعات', type: 'revenue', is_system: true, parent_code: '4100', normal_balance: 'debit' },
      { code: '4200', name: 'إيرادات الخدمات', type: 'revenue', is_system: false, parent_code: '4000', normal_balance: 'credit' },
      { code: '4300', name: 'إيرادات أخرى', type: 'revenue', is_system: false, parent_code: '4000', normal_balance: 'credit' },

      // ================= EXPENSES (المصروفات) =================
      { code: '5000', name: 'المصروفات', type: 'expense', is_system: true, parent_code: null, normal_balance: 'debit' },
      // Cost of Sales
      { code: '5100', name: 'تكلفة المبيعات', type: 'expense', is_system: true, parent_code: '5000', normal_balance: 'debit' },
      { code: '5110', name: 'تكلفة البضاعة المباعة', type: 'expense', is_system: true, parent_code: '5100', normal_balance: 'debit' },
      // Operating Expenses
      { code: '5200', name: 'المصروفات التشغيلية والإدارية', type: 'expense', is_system: true, parent_code: '5000', normal_balance: 'debit' },
      { code: '5210', name: 'الرواتب والأجور', type: 'expense', is_system: false, parent_code: '5200', normal_balance: 'debit' },
      { code: '5220', name: 'الإيجار', type: 'expense', is_system: false, parent_code: '5200', normal_balance: 'debit' },
      { code: '5230', name: 'الكهرباء والمياه', type: 'expense', is_system: false, parent_code: '5200', normal_balance: 'debit' },
      { code: '5240', name: 'الهاتف والإنترنت', type: 'expense', is_system: false, parent_code: '5200', normal_balance: 'debit' },
      { code: '5250', name: 'صيانة وإصلاحات', type: 'expense', is_system: false, parent_code: '5200', normal_balance: 'debit' },
      { code: '5260', name: 'مصاريف تسويق ودعاية', type: 'expense', is_system: false, parent_code: '5200', normal_balance: 'debit' },
      { code: '5270', name: 'مصاريف حكومية ورخص', type: 'expense', is_system: false, parent_code: '5200', normal_balance: 'debit' },
      { code: '5280', name: 'قرطاسية ومطبوعات', type: 'expense', is_system: false, parent_code: '5200', normal_balance: 'debit' },
      { code: '5290', name: 'مصروفات متنوعة', type: 'expense', is_system: false, parent_code: '5200', normal_balance: 'debit' },
      // Depreciation
      { code: '5300', name: 'الإهلاك', type: 'expense', is_system: true, parent_code: '5000', normal_balance: 'debit' },
    ];

    console.log('Seeding default accounts for company:', companyId);

    // 2. Helper to fetch parent ID by code
    // Since we insert sequentially by hierarchy, parents should exist when children are inserted.
    const codeToIdMap: Record<string, string> = {};

    for (const acc of defaultAccounts) {
      // Check if account exists
      const { data: existing } = await supabase
        .from('accounts')
        .select('id')
        .eq('company_id', companyId)
        .eq('code', acc.code)
        .maybeSingle();

      if (existing) {
        codeToIdMap[acc.code] = existing.id;
        continue; // Skip if already exists
      }

      // Resolve parent ID
      let parentId = null;
      if (acc.parent_code && codeToIdMap[acc.parent_code]) {
        parentId = codeToIdMap[acc.parent_code];
      }

      // Insert new account
      const { data: newAccount, error } = await supabase
        .from('accounts')
        .insert({
          company_id: companyId,
          code: acc.code,
          name_ar: acc.name,
          name_en: acc.name, // Fallback english name
          main_type: acc.type,
          is_system: acc.is_system,
          parent_id: parentId,
          currency_code: (acc as any).currency_code || 'SAR', // Use specific currency if defined
          current_balance: 0,
          normal_balance: acc.normal_balance
        })
        .select()
        .single();

      if (error) {
        console.error(`Failed to seed account ${acc.code}:`, error);
      } else if (newAccount) {
        codeToIdMap[acc.code] = newAccount.id;
      }
    }

    return true;
  },

  seedYemeniExchanges: async (companyId: string) => {
    console.log("Seeding Yemeni exchange accounts for company:", companyId);

    // Define the structure of funds and exchange companies
    const accountsToSeed = [
      // === Default Cash Funds (Multi-Currency) ===
      { code: '1114', name: 'صندوق الريال اليمني', type: 'asset', parent_code: '1110', currency_code: 'YER' },
      { code: '1115', name: 'صندوق الريال السعودي', type: 'asset', parent_code: '1110', currency_code: 'SAR' },
      { code: '1116', name: 'صندوق الريال العماني', type: 'asset', parent_code: '1110', currency_code: 'OMR' },
      { code: '1117', name: 'صندوق الدولار الأمريكي', type: 'asset', parent_code: '1110', currency_code: 'USD' },
      { code: '1118', name: 'صندوق اليوان الصيني', type: 'asset', parent_code: '1110', currency_code: 'CNY' },

      // === Exchange Companies Root ===
      { code: '1119', name: 'شركات الصرافة', type: 'asset', parent_code: '1110', currency_code: 'SAR' },

      // 1. Al-Kuraimi
      { code: '111901', name: 'الكريمي للصرافة', type: 'asset', parent_code: '1119', currency_code: 'SAR' },
      { code: '11190101', name: 'الكريمي - ريال سعودي', type: 'asset', parent_code: '111901', currency_code: 'SAR' },
      { code: '11190102', name: 'الكريمي - ريال عماني', type: 'asset', parent_code: '111901', currency_code: 'OMR' },
      { code: '11190103', name: 'الكريمي - ريال يمني', type: 'asset', parent_code: '111901', currency_code: 'YER' },
      { code: '11190104', name: 'الكريمي - دولار أمريكي', type: 'asset', parent_code: '111901', currency_code: 'USD' },

      // 2. Al-Quds
      { code: '111902', name: 'القدس للصرافة', type: 'asset', parent_code: '1119', currency_code: 'SAR' },
      { code: '11190201', name: 'القدس - ريال سعودي', type: 'asset', parent_code: '111902', currency_code: 'SAR' },
      { code: '11190202', name: 'القدس - ريال عماني', type: 'asset', parent_code: '111902', currency_code: 'OMR' },
      { code: '11190203', name: 'القدس - ريال يمني', type: 'asset', parent_code: '111902', currency_code: 'YER' },
      { code: '11190204', name: 'القدس - دولار أمريكي', type: 'asset', parent_code: '111902', currency_code: 'USD' },

      // 3. Al-Thawr
      { code: '111903', name: 'الثور للصرافة', type: 'asset', parent_code: '1119', currency_code: 'SAR' },
      { code: '11190301', name: 'الثور - ريال سعودي', type: 'asset', parent_code: '111903', currency_code: 'SAR' },
      { code: '11190302', name: 'الثور - ريال عماني', type: 'asset', parent_code: '111903', currency_code: 'OMR' },
      { code: '11190303', name: 'الثور - ريال يمني', type: 'asset', parent_code: '111903', currency_code: 'YER' },
      { code: '11190304', name: 'الثور - دولار أمريكي', type: 'asset', parent_code: '111903', currency_code: 'USD' },

      // 4. Bin Ali
      { code: '111904', name: 'بن علي للصرافة', type: 'asset', parent_code: '1119', currency_code: 'SAR' },
      { code: '11190401', name: 'بن علي - ريال سعودي', type: 'asset', parent_code: '111904', currency_code: 'SAR' },
      { code: '11190402', name: 'بن علي - ريال عماني', type: 'asset', parent_code: '111904', currency_code: 'OMR' },
      { code: '11190403', name: 'بن علي - ريال يمني', type: 'asset', parent_code: '111904', currency_code: 'YER' },
      { code: '11190404', name: 'بن علي - دولار أمريكي', type: 'asset', parent_code: '111904', currency_code: 'USD' },

      // 5. Al-Rashad
      { code: '111905', name: 'الرشاد للصرافة', type: 'asset', parent_code: '1119', currency_code: 'SAR' },
      { code: '11190501', name: 'الرشاد - ريال سعودي', type: 'asset', parent_code: '111905', currency_code: 'SAR' },
      { code: '11190502', name: 'الرشاد - ريال عماني', type: 'asset', parent_code: '111905', currency_code: 'OMR' },
      { code: '11190503', name: 'الرشاد - ريال يمني', type: 'asset', parent_code: '111905', currency_code: 'YER' },
      { code: '11190504', name: 'الرشاد - دولار أمريكي', type: 'asset', parent_code: '111905', currency_code: 'USD' },
    ];

    // Helper map to store existing IDs
    const codeToIdMap: Record<string, string> = {};

    // 1. Fetch ALL existing accounts to avoid redundant queries
    const { data: existingAccounts } = await supabase
      .from('accounts')
      .select('id, code')
      .eq('company_id', companyId);

    if (existingAccounts) {
      existingAccounts.forEach(a => codeToIdMap[a.code] = a.id);
    }

    // Ensure YER currency exists
    const { data: yerCurrency } = await supabase
      .from('currencies')
      .select('code')
      .eq('code', 'YER')
      .maybeSingle();

    if (!yerCurrency) {
      await supabase.from('currencies').insert({
        code: 'YER',
        name_ar: 'ريال يمني',
        name_en: 'Yemeni Rial',
        symbol: 'ر.ي',
        decimal_places: 2,
        is_active: true
      });
    }

    // Ensure OMR currency exists
    const { data: omrCurrency } = await supabase
      .from('currencies')
      .select('code')
      .eq('code', 'OMR')
      .maybeSingle();

    if (!omrCurrency) {
      await supabase.from('currencies').insert({
        code: 'OMR',
        name_ar: 'ريال عماني',
        name_en: 'Omani Rial',
        symbol: 'ر.ع',
        decimal_places: 3,
        is_active: true
      });
    }

    // Ensure parent 1110 exists
    if (!codeToIdMap['1110']) {
      const { data: parent1110 } = await supabase
        .from('accounts')
        .insert({
          company_id: companyId,
          code: '1110',
          name_ar: 'النقدية وما في حكمها',
          name_en: 'Cash and Cash Equivalents',
          main_type: 'asset',
          is_system: true,
          parent_id: codeToIdMap['1100'] || null, // Best effort for 1100
          currency_code: 'SAR',
          current_balance: 0,
          normal_balance: 'debit'
        })
        .select()
        .single();

      if (parent1110) {
        codeToIdMap['1110'] = parent1110.id;
      }
    }

    // 2. Iterate and Insert safely
    for (const acc of accountsToSeed) {
      if (codeToIdMap[acc.code]) {
        // Already exists
        continue;
      }

      let parentId = null;
      if (acc.parent_code) {
        parentId = codeToIdMap[acc.parent_code];
      }

      // If parent is not in our map (e.g., 1110 was not fetched or doesn't exist?), try to handle
      if (acc.parent_code && !parentId) {
        console.warn(`Parent ${acc.parent_code} not found for ${acc.code}. Skipping.`);
        continue;
      }

      const { data: newAcc, error } = await supabase
        .from('accounts')
        .insert({
          company_id: companyId,
          code: acc.code,
          name_ar: acc.name,
          name_en: acc.name, // Fallback
          main_type: acc.type,
          is_system: false,
          parent_id: parentId,
          currency_code: acc.currency_code,
          current_balance: 0,
          normal_balance: 'debit'
        })
        .select()
        .single();

      if (error) {
        console.error(`Failed to insert ${acc.code}:`, error);
      } else if (newAcc) {
        codeToIdMap[acc.code] = newAcc.id;
      }
    }

    return true;
  },

  cleanupSeededAccounts: async (companyId: string) => {
    console.log("Cleaning up seeded accounts for company:", companyId);

    // 1. Delete Exchange Companies (Hierarchy 1119...)
    // We delete in descending order of code length to remove children first
    const { data: exchangeAccounts } = await supabase
      .from('accounts')
      .select('id, code')
      .eq('company_id', companyId)
      .like('code', '1119%')
      .order('code', { ascending: false }); // Children (longer codes) first

    if (exchangeAccounts && exchangeAccounts.length > 0) {
      for (const acc of exchangeAccounts) {
        await supabase.from('accounts').delete().eq('id', acc.id);
      }
    }

    // 2. Delete Currency Funds (1114 - 1118)
    const fundsToDelete = ['1114', '1115', '1116', '1117', '1118'];
    const { error } = await supabase
      .from('accounts')
      .delete()
      .eq('company_id', companyId)
      .in('code', fundsToDelete);

    if (error) throw error;

    return true;
  },

  findAccountByCode: async (companyId: string, code: string) => {
    // Fix: supabase is now imported
    const { data } = await supabase
      .from('accounts')
      .select('*')
      .eq('company_id', companyId)
      .eq('code', code)
      .single();
    return data;
  }
};
