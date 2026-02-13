
import React from 'react';
import { Edit, Trash2, Eye, Box, AlertTriangle } from 'lucide-react';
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

const ProductCardView: React.FC<Props> = ({ data, isLoading, onEdit, onDelete, onViewMovement }) => {
    if (isLoading) {
        return <div className="p-8 text-center text-gray-500">جاري تحميل المنتجات...</div>;
    }

    if (!data || data.length === 0) {
        return <div className="p-8 text-center text-gray-500">لا توجد منتجات مسجلة</div>;
    }

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 p-4">
            {data.map((product) => (
                <div key={product.id} className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 p-4 hover:shadow-lg transition-all group relative overflow-hidden">
                    {product.isLowStock && (
                        <div className="absolute top-0 right-0 bg-amber-500 text-white text-[10px] font-bold px-2 py-1 rounded-bl-xl z-10">
                            مخزون منخفض
                        </div>
                    )}

                    <div className="flex items-start justify-between mb-4">
                        <div className="p-3 bg-blue-50 dark:bg-blue-900/20 text-blue-600 rounded-xl">
                            <Box size={24} />
                        </div>
                        <div className="text-right">
                            <span className="text-[10px] font-mono text-gray-400 block">{product.code}</span>
                            <span className="text-lg font-black text-gray-800 dark:text-slate-100 block">
                                {product.sale_price?.toLocaleString()}
                                <span className="text-[10px] font-normal mr-1">ر.س</span>
                            </span>
                        </div>
                    </div>

                    <h3 className="font-bold text-gray-800 dark:text-slate-200 mb-1 truncate" title={product.name}>
                        {product.name}
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-slate-400 mb-4">{product.category_name}</p>

                    <div className="flex items-center justify-between pt-4 border-t dark:border-slate-800">
                        <div className="flex items-center gap-1">
                            <span className={cn(
                                "text-sm font-black",
                                product.isLowStock ? "text-amber-600" : "text-emerald-600"
                            )}>
                                {product.stock_quantity}
                            </span>
                            <span className="text-[10px] text-gray-400">{product.unit_name}</span>
                        </div>

                        <div className="flex gap-1">
                            <button
                                onClick={() => onViewMovement(product.id)}
                                className="p-1.5 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                            >
                                <Eye size={16} />
                            </button>
                            <button
                                onClick={() => onEdit(product)}
                                className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                            >
                                <Edit size={16} />
                            </button>
                            <button
                                onClick={() => onDelete(product.id)}
                                className="p-1.5 text-rose-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-lg transition-colors"
                            >
                                <Trash2 size={16} />
                            </button>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default ProductCardView;
