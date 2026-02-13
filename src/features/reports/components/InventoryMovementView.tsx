
import React, { useState, useMemo } from 'react';
import { useItemMovement, useMinimalProducts } from '../../inventory/hooks';
import ExcelTable from '../../../ui/common/ExcelTable';
import { formatNumberDisplay } from '../../../core/utils';
import { Search, Package, History, Loader2, ArrowUpRight, ArrowDownRight, TrendingUp } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import Card from '../../../ui/base/Card';
import EmptyState from '../../../ui/base/EmptyState';
import { cn } from '../../../core/utils';

const InventoryMovementView: React.FC = () => {
    const [selectedProductId, setSelectedProductId] = useState<string>('');
    const [searchQuery, setSearchQuery] = useState('');
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    const { data: allProducts } = useMinimalProducts();
    const { data: movement, isLoading } = useItemMovement(selectedProductId || null);

    const filteredProducts = useMemo(() => {
        if (!searchQuery) return [];
        return allProducts?.filter(p =>
            (p.name_ar || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
            (p.code || '').toLowerCase().includes(searchQuery.toLowerCase())
        ).slice(0, 10) || [];
    }, [allProducts, searchQuery]);

    const selectedProduct = useMemo(() => {
        return allProducts?.find(p => p.id === selectedProductId);
    }, [allProducts, selectedProductId]);

    const analysis = useMemo(() => {
        if (!movement || movement.length === 0) return null;
        const totalIn = movement.reduce((sum, m) => sum + (m.quantity > 0 ? m.quantity : 0), 0);
        const totalOut = movement.reduce((sum, m) => sum + (m.quantity < 0 ? Math.abs(m.quantity) : 0), 0);
        const startBalance = 0; // movement[0].balance_after - movement[0].quantity;
        const avgStock = 0; // (startBalance + movement[movement.length - 1].balance_after) / 2;

        return {
            currentStock: 0, // movement[movement.length - 1].balance_after,
            totalIn,
            totalOut,
            turnover: avgStock > 0 ? (totalOut / avgStock).toFixed(1) : 0,
            lastMovement: new Date((movement[movement.length - 1] as any).created_at || (movement[movement.length - 1] as any).transaction_date || Date.now()).toLocaleDateString('ar-SA')
        };
    }, [movement]);

    const chartData = useMemo(() => {
        return movement?.map(m => ({
            date: new Date(m.created_at || m.transaction_date || Date.now()).toLocaleDateString('ar-SA'),
            balance: 0 // TODO: Calculate balance or fetch from DB
        }));
    }, [movement]);

    const columns = [
        { header: 'التاريخ', accessor: (row: any) => <span dir="ltr" className="font-mono text-[10px]">{new Date(row.date).toLocaleString('ar-SA', { timeStyle: 'short' })}</span> },
        { header: 'العملية', accessor: (row: any) => <span className={`px-2 py-0.5 text-[8px] font-black rounded ${row.quantity > 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>{row.quantity > 0 ? 'وارد' : 'صادر'}</span>, className: 'text-center' },
        { header: 'الكمية', accessor: (row: any) => <span dir="ltr" className={`font-mono font-bold ${row.quantity > 0 ? 'text-emerald-700' : 'text-rose-700'}`}>{row.quantity > 0 ? '+' : ''}{row.quantity}</span>, className: 'text-center' },
        { header: 'الرصيد', accessor: (row: any) => <span dir="ltr" className="font-mono font-black text-blue-700">{0}</span>, className: 'text-left' },
    ];

    const handleSelectProduct = (product: any) => {
        setSelectedProductId(product.id);
        setSearchQuery(product.name_ar);
        setIsDropdownOpen(false);
    };

    return (
        <div className="space-y-2 animate-in fade-in slide-in-from-bottom-2 duration-500 pb-20">
            <div className="bg-white dark:bg-slate-900 p-2 rounded-lg border dark:border-slate-800 shadow-sm relative">
                <div className="relative">
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => { setSearchQuery(e.target.value); setIsDropdownOpen(true); }}
                        onFocus={() => setIsDropdownOpen(true)}
                        placeholder="ابحث باسم الصنف أو رقمه لتتبع حركته..."
                        className="w-full bg-gray-50 dark:bg-slate-800/50 border-2 border-transparent focus:border-blue-500 rounded-lg py-2.5 px-10 text-xs font-black outline-none transition-all dark:text-slate-100"
                    />
                    <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                </div>
                {isDropdownOpen && filteredProducts.length > 0 && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-slate-900 border dark:border-slate-700 rounded-lg shadow-2xl z-10 max-h-64 overflow-y-auto">
                        {filteredProducts.map(p => (
                            <div key={p.id} onClick={() => handleSelectProduct(p)} className="p-3 border-b dark:border-slate-800 hover:bg-blue-50 dark:hover:bg-slate-800 cursor-pointer">
                                <p className="font-bold text-xs">{p.name_ar}</p>
                                <p className="text-gray-400 text-[10px] font-mono">{p.code}</p>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {!selectedProductId ? (
                <EmptyState icon={History} title="تتبع حركة صنف" description="اختر قطعة لعرض سجل مفصل لجميع عمليات الدخول والخروج من المخزون." />
            ) : isLoading ? (
                <div className="p-20 text-center flex justify-center items-center gap-2"><Loader2 className="animate-spin text-blue-500" /><span className="text-xs font-bold text-gray-400">جاري جلب السجل...</span></div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-2">
                    <div className="lg:col-span-1 space-y-2">
                        <Card className="p-3">
                            <div className="grid grid-cols-2 gap-2">
                                <div className="bg-blue-50/50 dark:bg-slate-800/50 p-3 rounded-lg"><p className="text-[8px] font-black text-gray-400 uppercase">الرصيد الحالي</p><p className="font-black text-lg text-blue-600 font-mono">{analysis?.currentStock || 0}</p></div>
                                <div className="bg-gray-50/50 dark:bg-slate-800/50 p-3 rounded-lg"><p className="text-[8px] font-black text-gray-400 uppercase">آخر حركة</p><p className="font-black text-sm">{analysis?.lastMovement || '---'}</p></div>
                                <div className="bg-emerald-50/50 dark:bg-slate-800/50 p-3 rounded-lg flex items-center gap-2"><ArrowUpRight className="text-emerald-500" /><div><p className="text-[8px] font-black text-gray-400 uppercase">إجمالي الوارد</p><p className="font-black text-lg text-emerald-600 font-mono">{analysis?.totalIn || 0}</p></div></div>
                                <div className="bg-rose-50/50 dark:bg-slate-800/50 p-3 rounded-lg flex items-center gap-2"><ArrowDownRight className="text-rose-500" /><div><p className="text-[8px] font-black text-gray-400 uppercase">إجمالي الصادر</p><p className="font-black text-lg text-rose-600 font-mono">{analysis?.totalOut || 0}</p></div></div>
                            </div>
                            <div className="mt-2 bg-gray-50/50 dark:bg-slate-800/50 p-3 rounded-lg flex items-center justify-between"><div className="flex items-center gap-2"><TrendingUp className="text-indigo-500" /><p className="text-[8px] font-black text-gray-400 uppercase">معدل الدوران</p></div><p className="font-black text-lg text-indigo-600 font-mono">{analysis?.turnover || 0}x</p></div>
                        </Card>

                        <Card className="p-3 h-64">
                            <h4 className="text-[9px] font-black text-gray-400 uppercase mb-2">تطور الرصيد</h4>
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={chartData} margin={{ top: 5, right: 0, left: -20, bottom: -20 }}>
                                    <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '10px' }} />
                                    <Area type="monotone" dataKey="balance" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.1} strokeWidth={2} />
                                </AreaChart>
                            </ResponsiveContainer>
                        </Card>
                    </div>
                    <div className="lg:col-span-2">
                        <ExcelTable
                            columns={columns}
                            data={movement || []}
                            colorTheme="blue"
                            title={`سجل حركة: ${selectedProduct?.name_ar}`}
                        />
                    </div>
                </div>
            )}
        </div>
    );
};

export default InventoryMovementView;