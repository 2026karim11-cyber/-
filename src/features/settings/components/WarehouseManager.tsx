import React, { useState } from 'react';
import { Package, Plus, Trash2, CheckCircle, MapPin, Loader2 } from 'lucide-react';
import { useWarehouses, useWarehouseMutations } from '../hooks';

const WarehouseManager: React.FC = () => {
  const { data: warehouses, isLoading } = useWarehouses();
  const { addWarehouse, deleteWarehouse, setPrimary, isAdding } = useWarehouseMutations();
  
  const [newWarehouse, setNewWarehouse] = useState({ name: '', location: '' });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWarehouse.name) return;
    
    addWarehouse({ ...newWarehouse, is_primary: false }, {
      onSuccess: () => setNewWarehouse({ name: '', location: '' })
    });
  };

  const handleDelete = (id: string, isPrimary: boolean) => {
    if (isPrimary) {
      alert('لا يمكن حذف المستودع الرئيسي. يرجى تعيين مستودع آخر كرئيسي أولاً.');
      return;
    }
    if (window.confirm('هل أنت متأكد من حذف هذا المستودع؟')) {
      deleteWarehouse(id);
    }
  };

  if (isLoading) return <div className="p-8 text-center text-gray-500">جاري تحميل المستودعات...</div>;

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-3">
      <div className="p-6 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-amber-100 text-amber-600 rounded-lg">
            <Package size={20} />
          </div>
          <div>
            <h3 className="font-bold text-gray-800">المستودعات والفروع</h3>
            <p className="text-xs text-gray-500">إدارة أماكن تخزين المنتجات</p>
          </div>
        </div>
      </div>

      <div className="p-6">
        {/* Add Form */}
        <form onSubmit={handleAdd} className="flex flex-col md:flex-row gap-3 mb-8 bg-gray-50 p-4 rounded-xl border border-gray-100">
          <input 
            type="text" 
            placeholder="اسم المستودع (مثال: الفرع الرئيسي)" 
            value={newWarehouse.name}
            onChange={(e) => setNewWarehouse({ ...newWarehouse, name: e.target.value })}
            className="flex-1 p-2.5 border border-gray-200 rounded-lg focus:border-amber-500 outline-none"
            required
          />
          <input 
            type="text" 
            placeholder="الموقع / العنوان" 
            value={newWarehouse.location}
            onChange={(e) => setNewWarehouse({ ...newWarehouse, location: e.target.value })}
            className="flex-1 p-2.5 border border-gray-200 rounded-lg focus:border-amber-500 outline-none"
          />
          <button 
            type="submit" 
            disabled={isAdding}
            className="bg-amber-500 hover:bg-amber-600 text-white px-6 py-2.5 rounded-lg font-bold transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
          >
            {isAdding ? <Loader2 className="animate-spin" size={18} /> : <Plus size={18} />}
            إضافة
          </button>
        </form>

        {/* List */}
        <div className="grid gap-3">
          {warehouses?.map((wh: any) => (
            <div key={wh.id} className={`p-4 rounded-xl border flex items-center justify-between transition-all ${wh.is_primary ? 'bg-amber-50 border-amber-200 shadow-sm' : 'bg-white border-gray-200 hover:border-gray-300'}`}>
              <div className="flex items-center gap-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${wh.is_primary ? 'bg-amber-100 text-amber-600' : 'bg-gray-100 text-gray-400'}`}>
                  <Package size={20} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-gray-800">{wh.name}</h4>
                    {wh.is_primary && (
                      <span className="text-[10px] bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-bold border border-amber-200">
                        رئيسي
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1 text-xs text-gray-500 mt-1">
                    <MapPin size={12} />
                    <span>{wh.location || 'غير محدد'}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {!wh.is_primary && (
                  <>
                    <button 
                      onClick={() => setPrimary(wh.id)}
                      className="text-xs text-gray-500 hover:text-amber-600 px-3 py-1.5 rounded-lg hover:bg-amber-50 transition-colors"
                    >
                      تعيين كرئيسي
                    </button>
                    <button 
                      onClick={() => handleDelete(wh.id, wh.is_primary)}
                      className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  </>
                )}
                {wh.is_primary && <CheckCircle className="text-amber-500" size={20} />}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default WarehouseManager;