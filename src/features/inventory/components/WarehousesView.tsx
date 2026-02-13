import React, { useState, useEffect } from 'react';
import { useWarehouses, useWarehouseMutations } from '../hooks/useInventoryManagement';
import WarehouseListSidebar from './warehouses/WarehouseListSidebar';
import WarehouseDetailView from './warehouses/WarehouseDetailView';
import WarehouseModal from './WarehouseModal';
import { Loader2 } from 'lucide-react';

const WarehousesView: React.FC = () => {
    const { data: warehouses, isLoading } = useWarehouses();
    const [selectedWarehouseId, setSelectedWarehouseId] = useState<string | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingWarehouse, setEditingWarehouse] = useState<any | null>(null);
    const { saveWarehouse, deleteWarehouse, isSaving } = useWarehouseMutations();

    useEffect(() => {
        if (warehouses && !selectedWarehouseId) {
            const primary = warehouses.find(w => w.is_primary);
            setSelectedWarehouseId(primary?.id || warehouses[0]?.id || null);
        }
    }, [warehouses, selectedWarehouseId]);

    const handleSave = (data: any) => {
        const payload = editingWarehouse ? { ...data, id: editingWarehouse.id } : data;
        saveWarehouse(payload, { onSuccess: () => setIsModalOpen(false) });
    };

    const handleEdit = (wh: any) => {
      setEditingWarehouse(wh);
      setIsModalOpen(true);
    };

    const handleDelete = (id: string, isPrimary: boolean) => {
        if (window.confirm("هل أنت متأكد من حذف هذا المستودع؟")) {
            deleteWarehouse({ id, isPrimary }, {
                onSuccess: () => {
                    if (selectedWarehouseId === id) {
                        const newSelection = warehouses?.find(w => w.id !== id);
                        setSelectedWarehouseId(newSelection?.id || null);
                    }
                }
            });
        }
    };

    if (isLoading) return <div className="p-20 text-center"><Loader2 className="animate-spin text-blue-500" size={32} /></div>;

    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start animate-in fade-in duration-500">
            <div className="lg:col-span-4 xl:col-span-3">
                <WarehouseListSidebar
                    warehouses={warehouses || []}
                    selectedId={selectedWarehouseId}
                    onSelect={setSelectedWarehouseId}
                    onAdd={() => { setEditingWarehouse(null); setIsModalOpen(true); }}
                />
            </div>
            <div className="lg:col-span-8 xl:col-span-9">
                <WarehouseDetailView
                    warehouseId={selectedWarehouseId}
                    warehouses={warehouses || []}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                />
            </div>
            <WarehouseModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={handleSave}
                isSaving={isSaving}
                initialData={editingWarehouse}
            />
        </div>
    );
};

export default WarehousesView;
