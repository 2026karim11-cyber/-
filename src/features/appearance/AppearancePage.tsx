
import React, { useState, useMemo } from 'react';
import { Palette, Crown, Droplets, Type, Wand2, Save, RotateCcw, CheckCircle2 } from 'lucide-react';
import { useThemeStore } from '../../lib/themeStore';
import { THEME_PRESETS } from './constants';
import ThemePresetCard from './components/ThemePresetCard';
import ModeSelector from './components/ModeSelector';
import { AppearanceTab, ThemeMode } from './types';
import { useFeedbackStore } from '../feedback/store';
import MicroHeader from '../../ui/base/MicroHeader';
import ColorCustomizer from './components/ColorCustomizer';
import FontSelector from './components/FontSelector';
import EffectsCustomizer from './components/EffectsCustomizer';
import { cn } from '../../core/utils';

const AppearancePage: React.FC = () => {
  const { 
    mode, setMode, activePresetId, setPreset,
    draftSettings, accentColor, font, radius, fontSize, shadowStrength,
    saveAppearanceSettings, revertAppearanceSettings 
  } = useThemeStore();

  const [activeTab, setActiveTab] = useState<AppearanceTab>('premium');
  const { showToast } = useFeedbackStore();
  
  const hasUnsavedChanges = useMemo(() => 
    draftSettings.accentColor !== accentColor ||
    draftSettings.font !== font ||
    draftSettings.radius !== radius ||
    draftSettings.fontSize !== fontSize ||
    draftSettings.shadowStrength !== shadowStrength,
    [draftSettings, accentColor, font, radius, fontSize, shadowStrength]
  );

  const handleSave = () => {
    saveAppearanceSettings();
    showToast("تم حفظ إعدادات المظهر بنجاح!", 'success');
  };
  
  const handleRevert = () => {
    revertAppearanceSettings();
    showToast("تم التراجع عن التغييرات غير المحفوظة", 'info');
  };

  const handlePresetSelect = (id: string) => {
    setPreset(id);
    showToast("تم تطبيق النمط المختار", 'success');
  };

  const handleModeChange = (newMode: ThemeMode) => {
    setMode(newMode);
    const modeName = newMode === 'light' ? 'النهاري' : newMode === 'dark' ? 'الليلي' : 'التلقائي';
    showToast(`تم التبديل إلى الوضع ${modeName}`, 'info');
  };

  // فلترة الثيمات بناءً على الوضع الحالي
  const filteredPresets = useMemo(() => {
    if (mode === 'system') return THEME_PRESETS;
    return THEME_PRESETS.filter(p => p.isDark === (mode === 'dark'));
  }, [mode]);

  const TABS = [
    { id: 'premium', label: 'الأنماط الرسمية', icon: Crown },
    { id: 'colors', label: 'الألوان المخصصة', icon: Droplets },
    { id: 'fonts', label: 'الخطوط', icon: Type },
    { id: 'effects', label: 'التأثيرات', icon: Wand2 },
  ];
  
  const renderContent = () => {
    switch (activeTab) {
      case 'premium':
        return (
          <div className="space-y-4 animate-in fade-in duration-500">
             <div className="flex items-center gap-2 px-2">
                <CheckCircle2 size={14} className="text-blue-500" />
                <h3 className="text-[11px] font-black text-gray-400 uppercase tracking-widest">
                   الأنماط المعتمدة لهذا الوضع
                </h3>
             </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4">
              {filteredPresets.map((preset) => (
                <ThemePresetCard 
                  key={preset.id}
                  preset={preset}
                  isActive={activePresetId === preset.id}
                  onSelect={handlePresetSelect}
                />
              ))}
            </div>
            <div className="p-5 bg-blue-50 dark:bg-blue-900/10 rounded-[2rem] border border-blue-100 dark:border-blue-900/20">
                <p className="text-[10px] font-bold text-blue-800 dark:text-blue-300 leading-relaxed text-center">
                    تم تصميم هذه الأنماط خصيصاً لتوفير أفضل تجربة مستخدم لنظام "الزهراء". يمكنك التعديل يدوياً على الألوان والخطوط من التبويبات الأخرى.
                </p>
            </div>
          </div>
        );
      case 'colors':
        return <ColorCustomizer />;
      case 'fonts':
        return <FontSelector />;
      case 'effects':
        return <EffectsCustomizer />;
      default:
        return null;
    }
  };


  return (
    <div className="flex flex-col h-full bg-gray-50 dark:bg-slate-950">
      <MicroHeader
        title="تخصيص هوية النظام"
        icon={Palette}
        iconColor="text-blue-500"
        tabs={TABS}
        activeTab={activeTab}
        onTabChange={(id) => setActiveTab(id as AppearanceTab)}
      />

      <div className="flex-1 overflow-y-auto p-4 custom-scrollbar pb-24">
        <div className="max-w-4xl mx-auto space-y-8">
          
          <div className="bg-white dark:bg-slate-900 p-6 rounded-[2.5rem] border-2 border-gray-100 dark:border-slate-800 shadow-sm">
             <div className="flex items-center gap-2 mb-4 px-1">
                <span className="w-1.5 h-4 bg-blue-600 rounded-full"></span>
                <h3 className="text-[11px] font-black text-gray-400 uppercase tracking-widest">نمط العرض الافتراضي</h3>
             </div>
             <ModeSelector activeMode={mode} onChange={handleModeChange} />
          </div>

          {renderContent()}
        </div>
      </div>
      
      {/* Unsaved Changes Bar */}
      <div className={cn(
        "fixed bottom-0 left-0 right-0 z-50 transition-transform duration-500 px-4",
        hasUnsavedChanges ? "translate-y-[-1.5rem]" : "translate-y-full"
      )}>
        <div className="max-w-3xl mx-auto">
            <div className="bg-slate-950/95 backdrop-blur-2xl rounded-[2.5rem] shadow-2xl p-4 flex justify-between items-center border border-white/10 ring-1 ring-blue-500/20">
                <div className="flex items-center gap-3 pr-2">
                    <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></div>
                    <p className="text-white font-black text-xs uppercase tracking-widest">تعديلات غير محفوظة</p>
                </div>
                <div className="flex gap-2">
                    <button onClick={handleRevert} className="flex items-center gap-2 px-5 py-2.5 bg-white/5 hover:bg-white/10 text-white rounded-2xl font-black text-[10px] uppercase tracking-tighter transition-all">
                        <RotateCcw size={14} /> تراجع
                    </button>
                    <button onClick={handleSave} className="flex items-center gap-2 px-8 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-black text-[10px] uppercase tracking-tighter shadow-lg shadow-blue-500/20 transition-all">
                        <Save size={14} /> حفظ الإعدادات
                    </button>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default AppearancePage;
