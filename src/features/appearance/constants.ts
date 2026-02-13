
import { ThemePreset } from './types';

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'clean-white',
    name: 'النظام الناصع (الافتراضي)',
    description: 'تصميم رسمي نظيف يركز على سهولة القراءة والوضوح التام.',
    colors: ['#3b82f6', '#60a5fa', '#f8fafc'],
    previewColor: '#ffffff',
    isDark: false
  },
  {
    id: 'midnight-ocean',
    name: 'عمق المحيط (الليلي)',
    description: 'تباين مريح للعين في ظروف الإضاءة المنخفضة مع لمسات زرقاء احترافية.',
    colors: ['#0ea5e9', '#3b82f6', '#1e293b'],
    previewColor: '#0f172a',
    isDark: true
  }
];
