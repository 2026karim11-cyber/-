
import React from 'react';
import { Edit, Trash2, Eye, AlertTriangle } from 'lucide-react';
import { Product } from '../types';
import Button from '../../../ui/base/Button';
import { cn } from '../../../core/utils';

interface Props {
    data: Product[];
    isLoading: boolean;
    onEdit: (product: Product) => void;
    onDelete: (id: string) => void;
    onViewMovement: (id: string) => void;
}

const ProductTable: React.FC<Props> = ({ data, isLoading, onEdit, onDelete, onViewMovement }) => {
    if (isLoading) {
        return <div className="p-8 text-center text-gray-500">جاري تحميل المنتجات...</div>;
    }

    if (!data || data.length === 0) {
        return <div className="p-8 text-center text-gray-500">لا توجد منتجات مسجلة</div>;
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full">
                <thead className="bg-gray-50 dark:bg-slate-800 text-gray-600 dark:text-gray-300 text-xs font-bold uppercase tracking-wider">
                    <tr>
                        <th className="px-4 py-3 text-right">كود الصنف</th>
                        <th className="px-4 py-3 text-right">اسم المنتج</th>
                        <th className="px-4 py-3 text-right">التصنيف</th>
                        <th className="px-4 py-3 text-right">الكمية</th>
                        <th className="px-4 py-3 text-right">سعر البيع</th>
                        <th className="px-4 py-3 text-center">الإجراءات</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                    {data.map((product) => (
                        <tr key={`${product.id}-${product.warehouse_id}`} className="hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors group">
                            <td className="px-4 py-3 text-sm font-mono text-gray-500">{product.product_code || (product as any).code}</td>
                            <td className="px-4 py-3">
                                <div className="flex items-center gap-2">
                                    <span className="font-bold text-gray-800 dark:text-slate-200">{product.product_name_ar || product.name}</span>
                                    {product.isLowStock && (
                                        <span className="text-amber-500" title="مخزون منخفض">
                                            <AlertTriangle size={14} />
                                        </span>
                                    )}
                                </div>
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-500">{product.category_name_ar || product.category_name}</td>
                            <td className={cn(
                                "px-4 py-3 text-sm font-bold",
                                product.isLowStock ? "text-amber-600" : "text-emerald-600"
                            )}>
                                {(Number(product.quantity || product.stock_quantity) || 0)} {product.unit_name}
                            </td>
                            <td className="px-4 py-3 text-sm font-bold text-gray-700 dark:text-slate-300">
                                {(Number(product.sale_price) || 0).toLocaleString()} ر.س
                            </td>
                            <td className="px-4 py-3">
                                <div className="flex items-center justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Button size="sm" variant="ghost" onClick={() => onViewMovement(product.id)} title="حركة الصنف">
                                        <Eye size={14} className="text-blue-500" />
                                    </Button>
                                    <Button size="sm" variant="ghost" onClick={() => onEdit(product)} title="تعديل">
                                        <Edit size={14} className="text-gray-500" />
                                    </Button>
                                    <Button size="sm" variant="ghost" onClick={() => onDelete(product.id)} title="حذف">
                                        <Trash2 size={14} className="text-rose-500" />
                                    </Button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default ProductTable;
