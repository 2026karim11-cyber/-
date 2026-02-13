
import React, { useEffect, useState } from 'react';
import { useWarehouses } from '../../hooks';
import { useCompanySettings } from '../../hooks/useCompanySettings';
import { Package, Save, Info, AlertTriangle, Warehouse as WarehouseIcon } from 'lucide-react';
import Button from '../../../../ui/base/Button';
import Input from '../../../../ui/base/Input';

const InventoryDefaultsManager: React.FC = () => {
    const { data: warehouses } = useWarehouses();
    const { settings, updateSettings, isUpdating } = useCompanySettings();

    const [defaults, setDefaults] = useState({
        track_inventory: true,
        prevent_negative_stock: true,
        default_warehouse_id: '',
        low_stock_threshold: 10
    });

    useEffect(() => {
        if (settings?.inventory_settings) {
            setDefaults({
                track_inventory: settings.inventory_settings.track_inventory ?? true,
                prevent_negative_stock: settings.inventory_settings.prevent_negative_stock ?? true,
                default_warehouse_id: settings.inventory_settings.default_warehouse_id || '',
                low_stock_threshold: settings.inventory_settings.low_stock_threshold ?? 10
            });
        }
    }, [settings]);

    const handleSave = () => {
        updateSettings({
            inventory_settings: {
                ...defaults
            }
        });
    };

    return (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-gray-100 dark:border-slate-800 shadow-xl overflow-hidden mb-20">
            <div className="p-6 border-b dark:border-slate-800 flex justify-between items-center bg-gradient-to-r from-emerald-50 to-white dark:from-emerald-900/20 dark:to-slate-900/50">
                <div>
                    <h3 className="text-lg font-black text-gray-800 dark:text-gray-100 flex items-center gap-2">
                        <Package className="text-emerald-500" size={20} />
                        قواعد إدارة المخزون
                    </h3>
                    <p className="text-xs font-medium text-gray-500 mt-1">
                        تكوين سلوك نظام المستودعات والتنبيهات والقيود على الكميات
                    </p>
                </div>
                <Button
                    onClick={handleSave}
                    isLoading={isUpdating}
                    leftIcon={<Save size={16} />}
                    size="sm"
                    className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-500/20"
                >
                    حفظ التغييرات
                </Button>
            </div>

            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                    <div className="flex items-start gap-4 p-4 bg-gray-50 dark:bg-slate-950 rounded-2xl border dark:border-slate-800 transition-all hover:border-emerald-200 group">
                        <input
                            type="checkbox"
                            id="track_inventory"
                            checked={defaults.track_inventory}
                            onChange={(e) => setDefaults(p => ({ ...p, track_inventory: e.target.checked }))}
                            className="w-5 h-5 mt-1 accent-emerald-600 cursor-pointer"
                        />
                        <label htmlFor="track_inventory" className="cursor-pointer">
                            <span className="block text-sm font-black text-gray-800 dark:text-gray-200">تتبع المخزون آلياً</span>
                            <span className="text-[10px] text-gray-400 font-bold block mt-0.5">تحديث الكميات في المستودعات فور إصدار فواتير البيع أو الشراء</span>
                        </label>
                    </div>

                    <div className={`flex items-start gap-4 p-4 rounded-2xl border transition-all group ${defaults.prevent_negative_stock ? 'bg-orange-50/50 border-orange-100' : 'bg-gray-50 dark:bg-slate-950 dark:border-slate-800'}`}>
                        <input
                            type="checkbox"
                            id="prevent_neg"
                            checked={defaults.prevent_negative_stock}
                            onChange={(e) => setDefaults(p => ({ ...p, prevent_negative_stock: e.target.checked }))}
                            className="w-5 h-5 mt-1 accent-orange-600 cursor-pointer"
                        />
                        <label htmlFor="prevent_neg" className="cursor-pointer">
                            <span className="block text-sm font-black text-gray-800 dark:text-gray-200">منع البيع تحت الصفر</span>
                            <span className="text-[10px] text-gray-400 font-bold block mt-0.5">منع إصدار فواتير مبيعات للمنتجات غير المتوفرة في المخزن</span>
                        </label>
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="space-y-2">
                        <label className="block text-sm font-black text-gray-700 dark:text-gray-300 flex items-center gap-2">
                            <WarehouseIcon size={14} className="text-emerald-500" />
                            المستودع الافتراضي للفواتير
                        </label>
                        <select
                            value={defaults.default_warehouse_id}
                            onChange={(e) => setDefaults(p => ({ ...p, default_warehouse_id: e.target.value }))}
                            className="w-full px-4 py-3 bg-gray-50 dark:bg-slate-950 border border-gray-100 dark:border-slate-800 rounded-2xl text-xs font-black dark:text-slate-200 outline-none focus:ring-4 focus:ring-emerald-500/10 transition-all appearance-none"
                        >
                            <option value="">-- اختر مستودعاً افتراضياً --</option>
                            {warehouses?.map((wh: any) => (
                                <option key={wh.id} value={wh.id}>
                                    {wh.name_ar} {wh.is_primary ? '(رئيسي)' : ''}
                                </option>
                            ))}
                        </select>
                        <p className="text-[10px] text-gray-400 font-bold leading-relaxed">المستودع الذي سيتم اختياره تلقائياً في شاشة المبيعات الجديدة.</p>
                    </div>

                    <div className="space-y-2">
                        <Input
                            label="عتبة التنبيه بانخفاض المخزون"
                            type="number"
                            value={defaults.low_stock_threshold}
                            onChange={(e) => setDefaults(p => ({ ...p, low_stock_threshold: Number(e.target.value) }))}
                            placeholder="10"
                        />
                        <p className="text-[10px] text-gray-400 font-bold">ظهور علامة تحذيرية في لوحة التحكم عند وصول الكمية لهذه العتبة.</p>
                    </div>
                </div>
            </div>

            {defaults.prevent_negative_stock && (
                <div className="p-4 mx-6 mb-6 rounded-2xl border bg-orange-50 border-orange-100 flex items-center gap-4">
                    <div className="p-2 rounded-xl bg-orange-500 text-white shadow-lg shadow-orange-500/20">
                        <AlertTriangle size={16} />
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-orange-800 leading-relaxed uppercase tracking-widest mb-0.5">Accounting Control Active</p>
                        <p className="text-[10px] font-bold text-orange-600">لن يسمح النظام بترحيل أي فاتورة مبيعات إذا كانت الكمية المتوفرة أقل من الكمية المطلوبة.</p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default InventoryDefaultsManager;
