
import { describe, it, expect, beforeEach } from 'vitest';
import { useSalesStore } from './store';

describe('Sales Store Logic', () => {
  beforeEach(() => {
    useSalesStore.getState().resetCart();
  });

  it('should initialize with empty items', () => {
    const { items, summary } = useSalesStore.getState();
    // Default initializes with 6 empty rows
    expect(items).toHaveLength(6);
    expect(summary.totalAmount).toBe(0);
  });

  it('should calculate totals correctly when adding a product', () => {
    const product = {
      id: 'p1',
      name: 'Test Product',
      sku: 'TP-001',
      sale_price: 100,
      cost_price: 80,
      stock_quantity: 10,
      min_stock: 5,
      // other required fields mock
      company_id: '1', part_number: '', brand: '', category: '', size: '', specifications: '', unit: 'piece', created_at: '', alternatives: [], compatibility: [], warehouse_distribution: [], total_purchases_qty: 0, total_sales_qty: 0, last_invoice_date: '', total_profit: 0, total_loss: 0, isLowStock: false
    } as any;

    useSalesStore.getState().addProductToCart(product);

    const { items, summary } = useSalesStore.getState();
    const activeItem = items.find(i => i.productId === 'p1');

    expect(activeItem).toBeDefined();
    expect(activeItem?.price).toBe(100);
    expect(activeItem?.quantity).toBe(1);

    // Default tax is false in store
    expect(summary.subtotal).toBe(100);
    expect(summary.totalAmount).toBe(100);
  });

  it('should calculate tax correctly when toggled', () => {
    const product = {
      id: 'p1', name: 'Product', sku: '123', sale_price: 200,
      cost_price: 100, stock_quantity: 10, min_stock: 1,
      company_id: '1', part_number: '', brand: '', category: '', size: '', specifications: '', unit: 'piece', created_at: '', alternatives: [], compatibility: [], warehouse_distribution: [], total_purchases_qty: 0, total_sales_qty: 0, last_invoice_date: '', total_profit: 0, total_loss: 0, isLowStock: false
    } as any;

    useSalesStore.getState().addProductToCart(product); // Price 200
    useSalesStore.getState().toggleColumn('showTax'); // Enable Tax (15%)

    const { summary } = useSalesStore.getState();

    expect(summary.subtotal).toBe(200);
    expect(summary.taxAmount).toBe(30); // 200 * 0.15 = 30
    expect(summary.totalAmount).toBe(230);
  });

  it('should apply discount correctly', () => {
    const product = {
      id: 'p1', name: 'Product', code: '123', sale_price: 100,
      cost_price: 50, stock_quantity: 10, min_stock: 1,
      company_id: '1', part_number: '', brand: '', category: '', size: '', specifications: '', unit: 'piece', created_at: '', alternatives: [], compatibility: [], warehouse_distribution: [], total_purchases_qty: 0, total_sales_qty: 0, last_invoice_date: '', total_profit: 0, total_loss: 0, isLowStock: false
    } as any;

    useSalesStore.getState().addProductToCart(product);
    useSalesStore.getState().toggleColumn('showDiscount');

    // Find the item index
    const index = useSalesStore.getState().items.findIndex(i => i.productId === 'p1');

    // Apply discount of 10
    useSalesStore.getState().updateItem(index, 'discount', 10);

    const { summary } = useSalesStore.getState();

    expect(summary.subtotal).toBe(100);
    expect(summary.discountAmount).toBe(10);
    expect(summary.totalAmount).toBe(90);
  });
});
