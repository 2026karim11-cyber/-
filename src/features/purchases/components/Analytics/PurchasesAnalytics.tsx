
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { usePurchasesAnalytics } from '../../hooks';
import { Loader2, TrendingDown, Users } from 'lucide-react';
import { formatCurrency } from '../../../../core/utils';

const PurchasesAnalytics: React.FC = () => {
    const { data: analytics, isLoading } = usePurchasesAnalytics();

    if (isLoading || !analytics) {
        return (
            <div className="flex flex-col items-center justify-center h-96 gap-4">
                <Loader2 className="animate-spin text-blue-500" size={40} />
                <p className="text-gray-500 font-bold">جاري تحليل بيانات المشتريات...</p>
            </div>
        );
    }

    return (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Top Suppliers Chart */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border">
                    <h3 className="font-bold text-gray-800 flex items-center gap-2 mb-4">
                        <Users size={20} className="text-blue-500" />
                        أفضل الموردين (حسب القيمة)
                    </h3>
                    <div className="h-64 w-full" style={{ minHeight: '250px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={analytics.topSuppliers} layout="vertical" margin={{ left: 10 }}>
                                <XAxis type="number" hide />
                                <YAxis
                                    dataKey="name"
                                    type="category"
                                    width={100}
                                    tick={{ fontSize: 11, fill: '#64748b' }}
                                    axisLine={false}
                                    tickLine={false}
                                />
                                <Tooltip
                                    formatter={((value: number) => [formatCurrency(value), 'إجمالي المشتريات']) as any}
                                    cursor={{ fill: 'rgba(59, 130, 246, 0.05)' }}
                                    contentStyle={{ borderRadius: '12px', border: 'none' }}
                                />
                                <Bar dataKey="value" fill="#3b82f6" radius={[0, 8, 8, 0]} barSize={20} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Purchase Trend Chart */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border">
                    <h3 className="font-bold text-gray-800 flex items-center gap-2 mb-4">
                        <TrendingDown size={20} className="text-emerald-500" />
                        حجم التوريد اليومي
                    </h3>
                    <div className="h-64 w-full" style={{ minHeight: '250px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={analytics.chartData}>
                                <XAxis dataKey="date" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                                <Tooltip
                                    formatter={((value: number) => formatCurrency(value)) as any}
                                    contentStyle={{ borderRadius: '12px' }}
                                />
                                <Bar dataKey="amount" fill="#10b981" radius={[8, 8, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PurchasesAnalytics;
