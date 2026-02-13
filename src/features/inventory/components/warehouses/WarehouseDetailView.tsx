import React from 'react';
import { Warehouse, Edit, Trash2, Wallet, Layers, Box, AlertTriangle } from 'lucide-react';
import { formatCurrency, formatNumberDisplay } from '../../../../core/utils';
import EmptyState from '../../../../ui/base/EmptyState';
import WarehouseProductList from './WarehouseProductList';
import Button from '../../../../ui/base/Button';
import { useWarehouseProducts } from '../../hooks/useInventoryManagement';
import StatCard from '../../../../ui/common/StatCard';

interface Props {
    warehouseId: string | null;
    warehouses: any[];
    onEdit: (warehouse: any) => void;
    onDelete: (id: string, isPrimary: boolean) => void;
}

const WarehouseDetailView: React.FC<Props> = ({ warehouseId, warehouses, onEdit, onDelete }) => {

    const warehouse = warehouses.find(w => w.id === warehouseId);
    const { data: products, isLoading: isLoadingProducts } = useWarehouseProducts(warehouseId);

    const lowStockCount = React.useMemo(() => {
        if (!products) return 0;
        return products.filter(p => p.stock_quantity <= (p.min_stock_level || 0)).length;
    }, [products]);

    if (!warehouse) {
        return (
            <div className="h-full flex items-center justify-center bg-white dark:bg-slate-900 border dark:border-slate-800 rounded-none">
                <EmptyState icon={Warehouse} title="لم يتم اختيار مستودع" description="الرجاء اختيار مستودع من القائمة لعرض بياناته التفصيلية." />
            </div>
        );
    }

    return (
        <div className="space-y-3">
            <div className="bg-white dark:bg-slate-900 rounded-none border border-gray-100 dark:border-slate-800 shadow-sm overflow-hidden">
                {/* Header */}
                <div className="p-4 border-b dark:border-slate-800 flex justify-between items-center">
                    <div>
                        <h2 className="text-lg font-black text-gray-800 dark:text-slate-100">{warehouse.name}</h2>
                        <p className="text-xs font-bold text-gray-400">{warehouse.location || '---'}</p>
                    </div>
                    <div className="flex gap-2">
                        <Button onClick={() => onEdit(warehouse)} variant="outline" size="sm" leftIcon={<Edit size={12} />}>تعديل</Button>
                        {!warehouse.is_primary &&
                            <Button onClick={() => onDelete(warehouse.id, warehouse.is_primary)} variant="danger" size="sm" leftIcon={<Trash2 size={12} />}>حذف</Button>
                        }
                    </div>
                </div>
            </div>

            {/* New Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
                <StatCard
                    title="قيمة المخزون"
                    value={formatCurrency(warehouse.stockValue)}
                    icon={Wallet}
                    colorClass="text-emerald-500"
                    iconBgClass="bg-emerald-500"
                />
                <StatCard
                    title="الأصناف الفريدة"
                    value={formatNumberDisplay(warehouse.itemCount)}
                    icon={Layers}
                    colorClass="text-blue-500"
                    iconBgClass="bg-blue-500"
                />
                <StatCard
                    title="إجمالي القطع"
                    value={formatNumberDisplay(warehouse.totalStock)}
                    icon={Box}
                    colorClass="text-indigo-500"
                    iconBgClass="bg-indigo-500"
                />
                <StatCard
                    title="نواقص المخزون"
                    value={formatNumberDisplay(lowStockCount)}
                    icon={AlertTriangle}
                    colorClass="text-rose-500"
                    iconBgClass="bg-rose-500"
                />
            </div>

            <WarehouseProductList
                products={products || []}
                isLoading={isLoadingProducts}
            />
        </div>
    );
};

export default WarehouseDetailView;