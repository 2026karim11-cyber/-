
import React, { useState } from 'react';
import { useProducts, useProductMutations, useInventoryView } from './hooks';
import ProductExcelGrid from './components/ProductExcelGrid';
import ProductMicroCard from './components/ProductMicroCard';
import ProductDetailModal from './components/ProductDetailModal';
import AddProductModal from './components/AddProductModal';
import ImportProductsModal from './components/ImportProductsModal';
import MicroHeader from '../../ui/base/MicroHeader';
import InventoryAnalysisView from './components/InventoryAnalysisView';
import TransfersView from './components/TransfersView';
import StockAuditView from './components/StockAuditView';
import WarehousesView from './components/WarehousesView';
import AuditLogView from './components/AuditLogView';
import CategoriesManagementView from './components/CategoriesManagementView';
import SmartImportView from '../smart-import/components/SmartImportView';
import { Plus, Box, LayoutGrid, List, Database, Zap, ArrowLeftRight, History, Warehouse, FileSearch, Layers, Upload, Sparkles } from 'lucide-react';
import { useBreakpoint } from '../../lib/hooks/useBreakpoint';
import ProductDetailPane from './components/ProductDetailPane';
import { useTranslation } from '../../lib/hooks/useTranslation';
import { useFeedbackStore } from '../feedback/store';

const InventoryPage: React.FC = () => {
    const {
        searchTerm,
        setSearchTerm,
        activeView,
        setActiveView,
        displayMode,
        setDisplayMode,
        selectedProduct,
        setSelectedProduct,
        editingProduct,
        isModalOpen,
        setIsModalOpen,
        handleEdit,
        handleAdd,
        handleCloseModal
    } = useInventoryView();

    const [isImportModalOpen, setIsImportModalOpen] = useState(false);
    const { t } = useTranslation();
    const { products, isLoading, stats } = useProducts(searchTerm);
    const { deleteProduct, saveProduct, saveProductAsync, isSaving } = useProductMutations();
    const isDesktop = useBreakpoint('lg');
    const { showToast } = useFeedbackStore();

    const handleSmartImportConfirm = async (data: { items: any[] }) => {
        const { items } = data;
        try {
            let successCount = 0;
            for (const item of items) {
                // Map AI result to Product Form structure
                await saveProduct({
                    data: {
                        name_ar: item.name,
                        code: item.partNumber || item.part_number || `AZ-${Math.random().toString(36).substring(2, 7).toUpperCase()}`,
                        cost_price: Number(item.cost_price || item.unitPrice) || 0,
                        sale_price: (Number(item.cost_price || item.unitPrice) || 0) * 1.3,
                        category_id: null,
                        unit_id: null,
                        min_stock: 5,
                        reorder_level: 10,
                        track_inventory: true,
                        tax_rate: 15
                    } as any
                });
                successCount++;
            }
            showToast(`تم استيراد ${successCount} صنف بنجاح إلى المخزن`, 'success');
            setActiveView('products');
        } catch (e) {
            showToast('حدث خطأ أثناء حفظ بعض الأصناف المستوردة', 'error');
        }
    };

    const renderActiveView = () => {
        switch (activeView) {
            case 'smart_import': return <SmartImportView mode="inventory" onConfirm={handleSmartImportConfirm} />;
            case 'analysis': return <InventoryAnalysisView stats={stats} products={products} isLoading={isLoading} />;
            case 'transfers': return <TransfersView />;
            case 'audit': return <StockAuditView />;
            case 'warehouses': return <WarehousesView />;
            case 'history': return <AuditLogView />;
            case 'categories': return <CategoriesManagementView onFilterProduct={(catName) => {
                setActiveView('products');
                setSearchTerm(catName);
            }} />;
            default: // Products View
                if (isDesktop) {
                    return (
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 h-full">
                            <div className="lg:col-span-7 h-full overflow-hidden flex flex-col">
                                <ProductExcelGrid
                                    products={products}
                                    isLoading={isLoading}
                                    onDelete={deleteProduct}
                                    onViewDetails={setSelectedProduct}
                                    onEdit={handleEdit}
                                />
                            </div>
                            <div className="lg:col-span-5 h-full overflow-y-auto custom-scrollbar">
                                <ProductDetailPane
                                    product={selectedProduct}
                                    onEdit={handleEdit}
                                    onDelete={deleteProduct}
                                />
                            </div>
                        </div>
                    );
                }
                // Mobile View
                return displayMode === 'table' ? (
                    <ProductExcelGrid
                        products={products}
                        isLoading={isLoading}
                        onDelete={deleteProduct}
                        onViewDetails={setSelectedProduct}
                        onEdit={handleEdit}
                    />
                ) : (
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2">
                        {products.map(p => (
                            <ProductMicroCard key={p.id} product={p} onClick={setSelectedProduct} />
                        ))}
                    </div>
                );
        }
    };

    return (
        <div className="flex flex-col h-full bg-[#f8fafc] dark:bg-slate-950 font-cairo">
            <MicroHeader
                title={t('inventory_management')}
                icon={Database}
                actions={
                    <div className="flex gap-2">
                        <button
                            onClick={() => setIsImportModalOpen(true)}
                            className="flex items-center gap-1 bg-emerald-600 text-white px-3 py-1.5 rounded-lg text-[10px] font-black active:scale-95 shadow-md shadow-emerald-500/20"
                            title="استيراد من Excel"
                        >
                            <Upload size={14} />
                            <span className="hidden sm:inline">Excel</span>
                        </button>
                        <button
                            onClick={handleAdd}
                            className="flex items-center gap-1 bg-blue-600 text-white px-3 py-1.5 rounded-lg text-[10px] font-black active:scale-95 shadow-md shadow-blue-500/20"
                        >
                            <Plus size={14} />
                            <span>{t('add_new_entity', { entity: t('product') })}</span>
                        </button>
                        {!isDesktop && activeView === 'products' && (
                            <div className="flex bg-gray-100 dark:bg-slate-800 p-1 rounded-xl">
                                <button onClick={() => setDisplayMode('table')} className={`p-1.5 rounded-lg ${displayMode === 'table' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-400'}`}><List size={14} /></button>
                                <button onClick={() => setDisplayMode('grid')} className={`p-1.5 rounded-lg ${displayMode === 'grid' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-400'}`}><LayoutGrid size={14} /></button>
                            </div>
                        )}
                    </div>
                }
                searchValue={searchTerm}
                onSearchChange={setSearchTerm}
                tabs={[
                    { id: 'products', label: t('products'), icon: Box },
                    { id: 'smart_import', label: 'إدخال ذكي (AI)', icon: Sparkles },
                    { id: 'categories', label: t('categories'), icon: Layers },
                    { id: 'history', label: t('history'), icon: FileSearch },
                    { id: 'warehouses', label: t('warehouses'), icon: Warehouse },
                    { id: 'transfers', label: t('transfers'), icon: ArrowLeftRight },
                    { id: 'analysis', label: t('intelligence'), icon: Zap },
                    { id: 'audit', label: t('audit'), icon: History },
                ]}
                activeTab={activeView}
                onTabChange={setActiveView}
            />

            <div className="flex-1 overflow-y-auto p-2 pb-16 custom-scrollbar">
                <div className="lg:max-w-none mx-auto h-full">
                    {renderActiveView()}
                </div>
            </div>

            {!isDesktop && <ProductDetailModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />}

            <AddProductModal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                onSubmit={async (data) => {
                    await saveProductAsync({ data, id: editingProduct?.id });
                    handleCloseModal();
                }}
                isSubmitting={isSaving}
                initialData={editingProduct}
            />

            <ImportProductsModal
                isOpen={isImportModalOpen}
                onClose={() => setIsImportModalOpen(false)}
            />
        </div>
    );
};

export default InventoryPage;