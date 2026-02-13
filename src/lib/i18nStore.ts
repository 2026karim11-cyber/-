import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ar } from '../locales/ar';
import { en } from '../locales/en';

type Lang = 'en' | 'ar';

interface I18nState {
  lang: Lang;
  dir: 'ltr' | 'rtl';
  dictionary: Record<string, Record<string, string>>;
  setLang: (lang: Lang) => void;
  initializeLang: () => void;
}

const dictionary = {
  ar,
  en
};

export const useI18nStore = create<I18nState>()(
  persist(
    (set, get) => ({
      lang: 'ar',
      dir: 'rtl',
      dictionary: dictionary as unknown as Record<string, Record<string, string>>, // Force type match for now
      setLang: (lang) => {
        const dir = lang === 'ar' ? 'rtl' : 'ltr';
        document.documentElement.lang = lang;
        document.documentElement.dir = dir;
        set({ lang, dir });
      },
      initializeLang: () => {
        const { lang } = get();
        const dir = lang === 'ar' ? 'rtl' : 'ltr';
        document.documentElement.lang = lang;
        document.documentElement.dir = dir;
      },
    }),
    {
      name: 'al-zahra-i18n-storage',
      partialize: (state) => ({ lang: state.lang }),
    }
  )
);
