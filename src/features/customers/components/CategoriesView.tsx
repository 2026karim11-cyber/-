import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { useCustomerCategories, useCustomerCategoryMutations } from '../hooks';
import Button from '../../../ui/base/Button';
import CategoryCard from '../../parties/components/CategoryCard';
import CategoryModal from '../../parties/components/CategoryModal';

const CategoriesView: React.FC<{ type: 'customer' }> = ({ type }) => {
  const { data: categories, isLoading } = useCustomerCategories();
  const { save, remove, isSaving } = useCustomerCategoryMutations();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<any>(null);

  const handleAddNew = () => {
    setEditingCategory(null);
    setIsModalOpen(true);
  };

  const handleEdit = (category: any) => {
    setEditingCategory(category);
    setIsModalOpen(true);
  };

  const handleSave = (data: { name: string }) => {
    save({ name: data.name, id: editingCategory?.id }, {
      onSuccess: () => setIsModalOpen(false)
    });
  };

  if (isLoading) return <div className="p-8 text-center text-gray-500">جاري تحميل الفئات...</div>;

  return (
    <div className="p-4 space-y-4 animate-in fade-in slide-in-from-bottom-2">
      <div className="flex justify-between items-center bg-white dark:bg-slate-900 p-4 border border-gray-100 dark:border-slate-800">
        <div>
          <h3 className="text-lg font-bold text-gray-800 dark:text-white">إدارة فئات العملاء</h3>
          <p className="text-xs text-gray-500">قم بتنظيم عملائك في مجموعات كالجملة والقطاعي</p>
        </div>
        <Button onClick={handleAddNew} leftIcon={<Plus size={16} />}>إضافة فئة</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {categories?.map((cat: any) => (
          <CategoryCard
            key={cat.id || cat.name}
            category={cat}
            onEdit={() => handleEdit(cat)}
            onDelete={() => {
              if (window.confirm("هل أنت متأكد من حذف هذه الفئة؟")) remove(cat.id);
            }}
          />
        ))}
        {(!categories || categories.length === 0) && (
          <div className="col-span-full py-20 text-center border-2 border-dashed border-gray-100 dark:border-slate-800 text-gray-400">
            لا توجد فئات حالياً. اضغط على أضف فئة للبدء.
          </div>
        )}
      </div>

      <CategoryModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        isSaving={isSaving}
        initialData={editingCategory}
      />
    </div>
  );
};

export default CategoriesView;
