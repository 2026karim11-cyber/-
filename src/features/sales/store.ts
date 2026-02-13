
import { create } from 'zustand';
import { Product } from '../inventory/types';

export interface InvoiceItem {
  id: string;
  productId: string;
  sku: string;
  name: string;
  quantity: number;
  price: number;
  discount: number;
  tax: number;
}

export interface SalesSummary {
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
}

interface SalesState {
  items: InvoiceItem[];
  selectedCustomer: { id: string, name: string, phone?: string } | null;
  summary: SalesSummary;
  invoiceType: 'cash' | 'credit';
  currency: 'SAR' | 'YER' | 'OMR' | 'USD';
  warehouseId: string;
  cashboxId: string;

  showTax: boolean;
  showDiscount: boolean;

  // Actions
  initializeItems: (count: number) => void;
  updateItem: (index: number, field: keyof InvoiceItem, value: any) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  setProductForRow: (index: number, product: Product) => void;
  addItem: () => void;
  addProductToCart: (product: Product) => void;
  removeItem: (idOrIndex: number | string) => void;
  calculateTotals: () => void;
  setCustomer: (customer: { id: string, name: string, phone?: string } | null) => void;
  setMetadata: (field: string, value: any) => void;
  toggleColumn: (field: 'showTax' | 'showDiscount') => void;
  resetCart: () => void;
}

const createNewItem = (): InvoiceItem => ({
  id: crypto.randomUUID(),
  productId: '',
  sku: '',
  name: '',
  quantity: 0,
  price: 0,
  discount: 0,
  tax: 0,
});

export const useSalesStore = create<SalesState>((set, get) => ({
  items: [],
  selectedCustomer: null,
  summary: { subtotal: 0, taxAmount: 0, discountAmount: 0, totalAmount: 0 },
  invoiceType: 'cash',
  currency: 'SAR',
  warehouseId: 'wh_main',
  cashboxId: 'box_1',
  showTax: false,
  showDiscount: false,

  initializeItems: (count) => set({ items: Array.from({ length: count }, createNewItem) }),

  updateItem: (index, field, value) => {
    set(state => {
      const newItems = [...state.items];
      if (newItems[index]) (newItems[index] as any)[field] = value;
      return { items: newItems };
    });
    get().calculateTotals();
  },

  updateQuantity: (productId, quantity) => {
    set(state => ({
      items: state.items.map(item =>
        item.productId === productId ? { ...item, quantity: Math.max(0, quantity) } : item
      )
    }));
    get().calculateTotals();
  },

  setProductForRow: (index, product) => {
    set(state => {
      const newItems = [...state.items];
      if (newItems[index]) {
        newItems[index] = {
          ...newItems[index],
          productId: product.id,
          name: product.name_ar, // Updated from product.name
          sku: product.code, // Updated from product.sku
          price: product.sale_price || 0, // Updated from product.selling_price
          quantity: 1,
          tax: product.tax_rate || 15
        };
      }
      return { items: newItems };
    });
    get().calculateTotals();
  },

  addItem: () => set(state => ({ items: [...state.items, createNewItem()] })),

  addProductToCart: (product) => {
    set(state => {
      const existing = state.items.find(i => i.productId === product.id);
      if (existing) {
        return {
          items: state.items.map(i =>
            i.productId === product.id ? { ...i, quantity: i.quantity + 1 } : i
          ),
        };
      }

      const newItem: InvoiceItem = {
        id: crypto.randomUUID(),
        productId: product.id,
        sku: product.code, // Updated from product.sku
        name: product.name_ar, // Updated from product.name
        quantity: 1,
        price: product.sale_price || 0, // Updated from product.selling_price
        discount: 0,
        tax: product.tax_rate || 15
      };

      return { items: [newItem, ...state.items] };
    });
    get().calculateTotals();
  },

  removeItem: (idOrIndex) => {
    set(state => {
      const newItems = typeof idOrIndex === 'string'
        ? state.items.filter(i => i.productId !== idOrIndex)
        : state.items.filter((_, i) => i !== idOrIndex);
      return { items: newItems };
    });
    get().calculateTotals();
  },

  calculateTotals: () => {
    set(state => {
      let subtotal = 0;
      let taxAmount = 0;
      let discountAmount = 0;

      state.items.forEach(item => {
        const qty = Number(item.quantity) || 0;
        const price = Number(item.price) || 0;
        const lineSub = qty * price;
        subtotal += lineSub;

        const lineDiscount = state.showDiscount ? (Number(item.discount) || 0) : 0;
        discountAmount += lineDiscount;

        const afterDiscount = lineSub - lineDiscount;
        const lineTax = (afterDiscount * (item.tax / 100)); // Use product tax rate
        taxAmount += lineTax;
      });

      const totalAmount = subtotal - discountAmount + taxAmount;

      return {
        summary: { subtotal, taxAmount, discountAmount, totalAmount }
      };
    });
  },

  setCustomer: (selectedCustomer) => set({ selectedCustomer }),
  setMetadata: (field, value) => set((state) => ({ ...state, [field]: value })),
  toggleColumn: (field) => {
    set(state => ({ [field]: !state[field] }));
    get().calculateTotals();
  },

  resetCart: () => set({
    items: [],
    selectedCustomer: null,
    summary: { subtotal: 0, taxAmount: 0, discountAmount: 0, totalAmount: 0 },
    invoiceType: 'cash',
    currency: 'SAR'
  })
}));
