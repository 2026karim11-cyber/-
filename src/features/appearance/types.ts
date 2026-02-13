
export type ThemeMode = 'light' | 'dark' | 'system';

export interface ThemePreset {
  id: string;
  name: string;
  description: string;
  colors: string[]; // مصفوفة الألوان التي تظهر في الجانب الأيسر للبطاقة
  previewColor: string; // اللون الرئيسي للمعاينة
  isDark: boolean; // هل الثيم مخصص للوضع الليلي؟
}

export type AppearanceTab = 'premium' | 'ready' | 'colors' | 'fonts' | 'effects';
