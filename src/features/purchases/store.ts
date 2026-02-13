
import { create } from 'zustand';
import { Product } from '../inventory/types';

export interface PurchaseInvoiceItem {
  id: string;
  productId: string;
  sku: string;
  partNumber: string;
  brand: string;
  name: string;
  quantity: number;
  costPrice: number;
  discount: number;
  tax: number;
}

interface PurchaseState {
  items: PurchaseInvoiceItem[];
  supplier: { id: string, name: string } | null;
  totals: { grandTotal: number };
  invoiceNumber: string;
  issueDate: string;
  currency: 'SAR' | 'YER' | 'USD' | 'CNY';
  warehouseId: string;
  invoiceType: 'cash' | 'credit';
  cashboxId: string;

  // UI Settings
  showTax: boolean;
  showDiscount: boolean;

  // Actions
  initializeItems: (count: number) => void;
  bulkLoadItems: (newItems: any[]) => void; // New Action
  updateItem: (index: number, field: keyof PurchaseInvoiceItem, value: any) => void;
  setProductForRow: (index: number, product: Product) => void;
  addItem: () => void;
  removeItem: (index: number) => void;
  calculateTotals: () => void;
  setSupplier: (supplier: { id: string, name: string } | null) => void;
  setMetadata: (field: string, value: any) => void;
  toggleColumn: (field: 'showTax' | 'showDiscount') => void;
  resetCart: () => void;
}

const createNewItem = (): PurchaseInvoiceItem => ({
  id: crypto.randomUUID(),
  productId: '',
  sku: '',
  partNumber: '',
  brand: '',
  name: '',
  quantity: 0,
  costPrice: 0,
  discount: 0,
  tax: 0,
});

export const usePurchaseStore = create<PurchaseState>((set, get) => ({
  items: [],
  supplier: null,
  totals: { grandTotal: 0 },
  invoiceNumber: '',
  issueDate: new Date().toISOString().split('T')[0],
  currency: 'SAR',
  warehouseId: 'wh_main',
  invoiceType: 'cash',
  cashboxId: 'acc_1',
  showTax: false,
  showDiscount: false,

  initializeItems: (count) => {
    // Only initialize if empty
    if (get().items.length === 0) {
      set({ items: Array.from({ length: count }, createNewItem) });
    }
  },

  bulkLoadItems: (incomingItems) => {
    const formattedItems = incomingItems.map(item => ({
      id: crypto.randomUUID(),
      productId: item.productId || 'imported', // Placeholder if not matched yet
      sku: item.sku || '',
      partNumber: item.partNumber || '',
      brand: item.brand || '',
      name: item.name || '',
      quantity: Number(item.quantity) || 1,
      costPrice: Number(item.unitPrice || item.costPrice) || 0,
      discount: 0,
      tax: 0
    }));

    // Ensure we have at least 6 rows for UI consistency
    const paddedItems = [...formattedItems];
    while (paddedItems.length < 6) {
      paddedItems.push(createNewItem() as any);
    }

    set({ items: paddedItems });
    get().calculateTotals();
  },

  updateItem: (index, field, value) => {
    set(state => {
      const newItems = [...state.items];
      if (newItems[index]) (newItems[index] as any)[field] = value;
      return { items: newItems };
    });
    get().calculateTotals();
  },

  setProductForRow: (index, product) => {
    set(state => {
      const newItems = [...state.items];
      if (newItems[index]) {
        newItems[index] = {
          ...newItems[index],
          productId: product.id,
          name: product.name_ar || (product as any).name || '',
          sku: product.sku,
          partNumber: product.part_number || '',
          brand: product.brand || '',
          costPrice: product.cost_price || 0,
          quantity: 1
        };
      }
      return { items: newItems };
    });
    get().calculateTotals();
  },

  addItem: () => set(state => ({ items: [...state.items, createNewItem()] })),
  removeItem: (index) => {
    set(state => {
      const newItems = state.items.filter((_, i) => i !== index);
      return { items: newItems.length > 0 ? newItems : [createNewItem()] };
    });
    get().calculateTotals();
  },

  calculateTotals: () => {
    set(state => {
      const grandTotal = state.items.reduce((acc, item) => {
        const sub = (Number(item.quantity) * Number(item.costPrice));
        const discount = state.showDiscount ? (Number(item.discount) || 0) : 0;
        const afterDiscount = sub - discount;
        const tax = state.showTax ? (afterDiscount * ((Number(item.tax) || 0) / 100)) : 0;
        return acc + afterDiscount + tax;
      }, 0);
      return { totals: { grandTotal } };
    });
  },

  setSupplier: (supplier) => set({ supplier }),
  setMetadata: (field, value) => set((state) => ({ ...state, [field]: value })),
  toggleColumn: (field) => {
    set(state => ({ [field]: !state[field] }));
    get().calculateTotals();
  },

  resetCart: () => set({
    items: Array.from({ length: 6 }, createNewItem),
    supplier: null,
    totals: { grandTotal: 0 },
    currency: 'SAR',
    invoiceType: 'cash',
    cashboxId: 'acc_1',
    invoiceNumber: '',
    issueDate: new Date().toISOString().split('T')[0]
  })
}));
