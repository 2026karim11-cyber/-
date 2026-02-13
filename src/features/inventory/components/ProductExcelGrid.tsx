import React from 'react';
import { Edit, Trash2 } from 'lucide-react';
import { Product, ProductFormData } from '../types';
import { formatCurrency, formatNumberDisplay } from '../../../core/utils';
import { cn } from '../../../core/utils';
import ExcelTable, { Column } from '../../../ui/common/ExcelTable';
import TableSkeleton from '../../../ui/base/TableSkeleton';
import { useProductMutations } from '../hooks';

interface Props {
  products: Product[];
  isLoading: boolean;
  onDelete: (id: string) => void;
  onViewDetails: (product: Product) => void;
  onEdit: (product: Product) => void;
}

const ProductExcelGrid: React.FC<Props> = ({ products, isLoading, onDelete, onViewDetails, onEdit }) => {
  const { saveProduct } = useProductMutations();

  const handleOrderChange = (reorderedProducts: Product[]) => {
    console.log("New product order:", reorderedProducts.map(p => p.code));
  };

  const handleCellUpdate = async (rowIndex: number, accessorKey: string, value: any) => {
    const productToUpdate = products[rowIndex];
    if (productToUpdate) {
      const updatedData = { ...productToUpdate, [accessorKey]: Number(value) || 0 };
      await saveProduct({ data: updatedData as unknown as ProductFormData, id: productToUpdate.id });
    }
  };

  if (isLoading) return <TableSkeleton rows={10} cols={6} />;

  const columns: Column<Product>[] = [
    {
      header: 'اسم القطعة',
      accessor: (p) => <span className="font-bold text-gray-800 dark:text-slate-100">{p.name_ar}</span>,
      sortKey: 'name_ar'
    },
    { header: 'رمز القطعة', accessor: (p) => <span className="font-mono text-gray-500">{p.code || 'N/A'}</span>, width: 'w-24', sortKey: 'code' },
    { header: 'رقم القطعة', accessor: (p) => <span className="font-mono text-indigo-600 dark:text-indigo-400">{p.part_number || 'N/A'}</span>, width: 'w-32', sortKey: 'part_number' },
    { header: 'الشركة', accessor: (p) => p.brand, width: 'w-24', sortKey: 'brand' },
    {
      header: 'المخزون',
      accessor: (p) => (
        <span className={cn(p.isLowStock ? 'text-rose-500' : 'text-emerald-600')}>
          {formatNumberDisplay(p.stock_quantity || 0)}
        </span>
      ),
      className: 'text-center font-black',
      width: 'w-20',
      sortKey: 'stock_quantity'
    },
    {
      header: 'التكلفة',
      accessor: (p) => <span dir="ltr">{formatCurrency(p.cost_price || 0).replace('SAR', '')}</span>,
      className: 'text-left font-mono',
      width: 'w-24',
      sortKey: 'cost_price',
      accessorKey: 'cost_price',
      isEditable: true,
    },
    {
      header: 'البيع',
      accessor: (p) => <span dir="ltr">{formatCurrency(p.sale_price || 0).replace('SAR', '')}</span>,
      className: 'text-left font-mono font-black text-blue-600',
      width: 'w-24',
      sortKey: 'sale_price',
      accessorKey: 'sale_price',
      isEditable: true,
    },
    {
      header: 'إجراءات',
      accessor: (p) => (
        <div className="flex justify-center items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={(e) => { e.stopPropagation(); onEdit(p); }} className="p-1 text-blue-600 bg-blue-50 dark:bg-blue-900/30 rounded hover:bg-blue-100 transition-colors">
            <Edit size={12} />
          </button>
          <button onClick={(e) => { e.stopPropagation(); if (window.confirm('هل أنت متأكد من حذف هذا الصنف نهائياً؟')) onDelete(p.id); }} className="p-1 text-rose-600 bg-rose-50 dark:bg-rose-900/30 rounded hover:bg-rose-100 transition-colors">
            <Trash2 size={12} />
          </button>
        </div>
      ),
      width: 'w-20',
      className: 'text-center'
    },
  ];

  return (
    <ExcelTable
      columns={columns}
      data={products}
      colorTheme="indigo"
      onRowDoubleClick={onViewDetails}
      onOrderChange={handleOrderChange}
      onCellUpdate={handleCellUpdate}
    />
  );
};

export default ProductExcelGrid;