
import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { inventoryService } from './service';
import { useAuthStore } from '../auth/store';
import { useFeedbackStore } from '../feedback/store';
import { Product, ProductFormData } from './types';

export const useInventoryView = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [activeView, setActiveView] = useState('products');
    const [displayMode, setDisplayMode] = useState<'table' | 'grid'>('table');
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const handleEdit = (product: Product) => {
        setEditingProduct(product);
        setIsModalOpen(true);
    };

    const handleAdd = () => {
        setEditingProduct(null);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
    };

    return {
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
    };
};

export const useInventoryCategories = () => {
    const { user } = useAuthStore();
    return useQuery({
        queryKey: ['inventory_categories', user?.company_id],
        queryFn: () => user?.company_id ? inventoryService.getInventoryCategories(user.company_id) : Promise.resolve([]),
        enabled: !!user?.company_id
    });
};

export const useInventoryCategoryMutations = () => {
    const queryClient = useQueryClient();
    const { user } = useAuthStore();
    const { showToast } = useFeedbackStore();

    const create = useMutation({
        mutationFn: (name: string) => inventoryService.createCategory(user!.company_id!, name),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['inventory_categories'] });
            showToast("تمت إضافة تصنيف الصنف بنجاح", 'success');
        }
    });

    const remove = useMutation({
        mutationFn: (id: string) => inventoryService.deleteCategory(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['inventory_categories'] });
            showToast("تم حذف التصنيف", 'info');
        }
    });

    return { createCategory: create.mutate, deleteCategory: remove.mutate, isCreating: create.isPending };
};

export const useProducts = (searchTerm: string = '') => {
    const { user } = useAuthStore();
    const companyId = user?.company_id;

    const query = useQuery({
        queryKey: ['products', companyId],
        queryFn: () => companyId ? inventoryService.getProducts(companyId) : Promise.resolve([]),
        enabled: !!companyId,
    });

    const filteredProducts = useMemo(() => {
        const data = query.data || [];
        if (!searchTerm) return data;
        const lowerTerm = searchTerm.toLowerCase();
        return data.filter(p =>
            p.name.toLowerCase().includes(lowerTerm) ||
            p.sku.toLowerCase().includes(lowerTerm) ||
            p.brand?.toLowerCase().includes(lowerTerm)
        );
    }, [query.data, searchTerm]);

    const stats = useMemo(() => ({
        count: filteredProducts.length,
        totalValue: filteredProducts.reduce((acc, p) => acc + (Number(p.cost_price || 0) * Number(p.stock_quantity || 0)), 0),
        lowStockCount: filteredProducts.filter(p => Number(p.stock_quantity || 0) <= Number(p.min_stock || 5)).length
    }), [filteredProducts]);

    return { ...query, products: filteredProducts, stats };
};

export const useMinimalProducts = () => {
    const { user } = useAuthStore();
    return useQuery({
        queryKey: ['products_minimal', user?.company_id],
        queryFn: () => user?.company_id ? inventoryService.getMinimalProducts(user.company_id) : Promise.resolve([]),
        enabled: !!user?.company_id
    });
};

export const useItemMovement = (productId: string | null) => {
    return useQuery({
        queryKey: ['item_movement', productId],
        queryFn: () => productId ? inventoryService.getItemMovement(productId) : Promise.resolve([]),
        enabled: !!productId
    });
};

export const useProductMutations = () => {
    const queryClient = useQueryClient();
    const { user } = useAuthStore();
    const { showToast } = useFeedbackStore();

    const saveProduct = useMutation({
        mutationFn: async ({ data, id }: { data: ProductFormData, id?: string }) => {
            if (!user?.company_id || !user.id) throw new Error("جلسة العمل منتهية");
            if (id) {
                return inventoryService.updateProduct(id, data, user.company_id);
            }
            return inventoryService.createProduct(data, user.company_id, user.id);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['products'] });
            showToast("تم حفظ بيانات المنتج بنجاح", 'success');
        },
        onError: (error: any) => showToast("فشل الحفظ: " + error.message, 'error')
    });

    const deleteProduct = useMutation({
        mutationFn: (id: string) => inventoryService.deleteProduct(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['products'] });
            showToast("تم حذف المنتج من المستودع", 'info');
        }
    });

    return {
        saveProduct: saveProduct.mutate,
        saveProductAsync: saveProduct.mutateAsync,
        deleteProduct: deleteProduct.mutate,
        isSaving: saveProduct.isPending,
        isDeleting: deleteProduct.isPending
    };
};

export const useWarehouses = () => {
    const { user } = useAuthStore();
    return useQuery({
        queryKey: ['warehouses', user?.company_id],
        queryFn: () => user?.company_id ? inventoryService.getWarehouses(user.company_id) : Promise.resolve([]),
        enabled: !!user?.company_id
    });
};

export const useInventoryMutations = () => {
    const queryClient = useQueryClient();
    const { user } = useAuthStore();
    const { showToast } = useFeedbackStore();

    // Fix: Updated createTransfer to handle user and company context correctly
    const transfer = useMutation({
        mutationFn: (data: any) => {
            if (!user?.company_id || !user.id) throw new Error("Auth error");
            return inventoryService.createTransfer({ ...data, company_id: user.company_id, user_id: user.id });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['products'] });
            showToast("تمت المناقلة بنجاح", 'success');
        }
    });

    const audit = useMutation({
        mutationFn: (data: any) => {
            if (!user?.company_id) throw new Error("Auth error");
            return inventoryService.startAudit(data, user.company_id);
        },
        onSuccess: () => {
            showToast("تم بدء جلسة الجرد", 'success');
        }
    });

    return {
        createTransfer: transfer.mutate,
        isTransferring: transfer.isPending,
        startAudit: audit.mutate,
        isStartingAudit: audit.isPending
    };
};
