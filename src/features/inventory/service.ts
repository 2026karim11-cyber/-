
import { Product, ProductFormData, InventoryTransaction, InventoryCategory } from './types';
import { inventoryApi } from './api';
import { auditService } from '../../core/services/auditService';
import { supabase } from '../../lib/supabaseClient';
import { safeRequest } from '../../core/api/apiInterceptor';
import * as XLSX from 'xlsx';

export const inventoryService = {
  getProducts: async (companyId: string): Promise<Product[]> => {
    const { data, error } = await inventoryApi.getProducts(companyId);
    if (error) {
      console.error('Service getProducts error:', error);
      throw error;
    }

    console.log('Service received raw data:', data);

    const mapped = ((data as any[]) || []).map((p: any) => ({
      ...p,
      name: p.product_name_ar || p.name_ar || p.name || 'منتج غير معرف', // Robust UI alias
      sku: p.product_code || p.code || '',      // Robust UI alias
      sale_price: p.sale_price || 0, // UI alias
      name_ar: p.product_name_ar || p.name_ar || '',
      code: p.product_code || p.code || '',
      part_number: p.barcode || p.product_barcode || '', // Map barcode to part_number for UI
      stock_quantity: p.quantity || 0,
      isLowStock: (p.quantity || 0) <= (p.min_stock || 0),
      total_sales_qty: 0, // TODO: Fetch from aggregations
      total_purchases_qty: 0,
      total_profit: 0,
      category_name: p.category_name_ar || p.category_name || 'عام',
      unit_name: 'قطعة', // Default or fetch from join if available in view
      location: p.location || (p.metadata as any)?.location || '',
    })) as unknown as Product[];

    console.log('Service mapped data:', mapped);
    return mapped;
  },

  /**
   * تنفيذ مناقلة بين المستودعات
   */
  createTransfer: async (transferData: any) => {
    // تسجيل حركتين في المخازن: TRANSACTION_TYPE: TRANSFER
    for (const item of transferData.items) {
      await inventoryApi.recordTransaction({
        company_id: transferData.company_id,
        product_id: item.product_id,
        warehouse_id: transferData.from_warehouse_id,
        transaction_type: 'TRANSFER',
        quantity: -item.quantity,
        reference_type: 'transfer',
        created_by: transferData.userId
      });

      await inventoryApi.recordTransaction({
        company_id: transferData.company_id,
        product_id: item.product_id,
        warehouse_id: transferData.to_warehouse_id,
        transaction_type: 'TRANSFER',
        quantity: item.quantity,
        reference_type: 'transfer',
        created_by: transferData.userId
      });
    }

    // Log the transfer action
    if (transferData.userId) {
      await auditService.logAction(transferData.company_id, transferData.userId, 'warehouse_transfer', {
        entity_type: 'warehouse',
        entity_id: transferData.from_warehouse_id,
        new_values: { to_warehouse: transferData.to_warehouse_id, items_count: transferData.items.length }
      });
    }

    return { success: true };
  },

  getInventoryCategories: async (companyId: string): Promise<InventoryCategory[]> => {
    const { data, error } = await inventoryApi.getCategories(companyId);
    if (error) throw error;
    return (data || []).map((c: any) => ({
      ...c,
      name: c.name_ar, // UI alias
      productsCount: 0, // Placeholder
      totalStock: 0,
      totalValue: 0,
      hasAlert: false
    })) as InventoryCategory[];
  },

  createCategory: async (companyId: string, name: string) => {
    // Wrapped in safeRequest to handle RLS/Network errors automatically
    const data = await safeRequest(inventoryApi.createCategory({
      company_id: companyId,
      name_ar: name,
      code: `CAT-${Math.random().toString(36).substring(2, 7).toUpperCase()}`
    }));
    return data;
  },

  getMinimalProducts: async (companyId: string) => {
    const { data, error } = await inventoryApi.getProducts(companyId);
    if (error) throw error;
    return ((data as any[]) || []).map((p: any) => ({
      id: p.id,
      name_ar: p.product_name_ar,
      code: p.product_code,
      sale_price: p.sale_price
    }));
  },

  getItemMovement: async (productId: string) => {
    const { data, error } = await inventoryApi.getProductMovements(productId);
    if (error) throw error;
    return data || [];
  },

  createProduct: async (data: any, companyId: string, userId: string) => {
    // Whitelist of valid database columns for 'products' table
    const VALID_PRODUCT_COLUMNS = [
      'id', 'company_id', 'code', 'barcode', 'name_ar', 'name_en',
      'description_ar', 'description_en', 'product_type', 'category_id',
      'unit_id', 'cost_price', 'sale_price', 'tax_rate', 'track_inventory',
      'reorder_level', 'min_stock', 'max_stock', 'brand', 'manufacturer',
      'weight', 'dimensions', 'color', 'size', 'image_url', 'images',
      'is_active', 'is_featured', 'notes', 'metadata'
    ];

    const {
      name, sku, part_number, alternative_numbers,
      min_stock_level, stock_quantity, category, unit,
      selling_price, specifications, location, ...rest
    } = data;

    const rawPayload = {
      ...rest,
      name_ar: name || data.name_ar,
      code: sku || data.code,
      barcode: part_number || data.barcode,
      sale_price: Number(selling_price) || Number(data.sale_price) || 0,
      company_id: companyId,
      is_active: true,
      min_stock: Number(min_stock_level) || 5,
      reorder_level: Number(min_stock_level) || 10,
      metadata: {
        category: category || 'عام',
        unit: unit || 'piece',
        alternative_numbers: alternative_numbers || '',
        initial_stock: stock_quantity || 0,
        specifications: specifications || '',
        location: location || ''
      }
    };

    // Filter payload to only include valid columns
    const payload: any = {};
    VALID_PRODUCT_COLUMNS.forEach((col: string) => {
      if ((rawPayload as any)[col] !== undefined) {
        payload[col] = (rawPayload as any)[col];
      }
    });

    const { data: product, error } = await inventoryApi.createProduct(payload);
    if (error) throw error;

    await auditService.logAction(companyId, userId, 'create_product', {
      entity_type: 'product',
      entity_id: (product as any).id,
      new_values: product
    });

    return product;
  },

  updateProduct: async (id: string, data: any, companyId: string) => {
    // Whitelist of valid database columns for 'products' table
    const VALID_PRODUCT_COLUMNS = [
      'id', 'company_id', 'code', 'barcode', 'name_ar', 'name_en',
      'description_ar', 'description_en', 'product_type', 'category_id',
      'unit_id', 'cost_price', 'sale_price', 'tax_rate', 'track_inventory',
      'reorder_level', 'min_stock', 'max_stock', 'brand', 'manufacturer',
      'weight', 'dimensions', 'color', 'size', 'image_url', 'images',
      'is_active', 'is_featured', 'notes', 'metadata'
    ];

    const {
      name, sku, part_number, alternative_numbers,
      min_stock_level, stock_quantity, category, unit,
      selling_price, specifications, location, ...rest
    } = data;

    const rawPayload = {
      ...rest,
      name_ar: name || data.name_ar,
      code: sku || data.code,
      barcode: part_number || data.barcode,
      sale_price: Number(selling_price) || Number(data.sale_price) || undefined,
      min_stock: Number(min_stock_level) || undefined,
      metadata: {
        ...(data.metadata || {}),
        category: category || data.metadata?.category,
        unit: unit || data.metadata?.unit,
        alternative_numbers: alternative_numbers || (data.metadata?.alternative_numbers),
        specifications: specifications || data.metadata?.specifications,
        location: location || data.metadata?.location
      }
    };

    // Filter payload to only include valid columns
    const payload: any = {};
    VALID_PRODUCT_COLUMNS.forEach((col: string) => {
      if ((rawPayload as any)[col] !== undefined) {
        payload[col] = (rawPayload as any)[col];
      }
    });

    const { data: product, error } = await inventoryApi.updateProduct(id, payload);
    if (error) throw error;

    // Log the action
    await auditService.logAction(companyId, 'system', 'update_product', {
      entity_type: 'product',
      entity_id: id,
      new_values: payload
    });

    return product;
  },

  deleteProduct: async (id: string) => {
    const { error } = await inventoryApi.deleteProduct(id);
    if (error) throw error;
  },

  getWarehouses: async (companyId: string) => {
    const { data, error } = await inventoryApi.getWarehouses(companyId);
    if (error) throw error;
    return data || [];
  },

  saveWarehouse: async (data: any, companyId: string) => {
    const VALID_WAREHOUSE_COLUMNS = [
      'id', 'company_id', 'code', 'name_ar', 'location', 'is_primary'
    ];

    const { id, ...formData } = data;
    const rawPayload = {
      ...formData,
      name_ar: formData.name_ar || formData.name, // Handle UI alias
      code: formData.code || `WH-${Math.random().toString(36).substring(2, 7).toUpperCase()}`, // Schema requires code
      company_id: companyId
    };

    // Filter payload
    const payload: any = {};
    VALID_WAREHOUSE_COLUMNS.forEach((col: string) => {
      if ((rawPayload as any)[col] !== undefined) {
        payload[col] = (rawPayload as any)[col];
      }
    });

    if (id) {
      const { data: updated, error } = await (supabase.from('warehouses').update(payload).eq('id', id).select('id, name_ar, location, is_primary').single() as any);
      if (error) throw error;
      return updated;
    } else {
      const { data: created, error } = await (supabase.from('warehouses').insert(payload).select('id, name_ar, location, is_primary').single() as any);
      if (error) throw error;
      return created;
    }
  },

  deleteWarehouse: async (id: string) => {
    // Soft delete if possible, otherwise hard delete
    const { error } = await supabase.from('warehouses').update({ deleted_at: new Date().toISOString() } as any).eq('id', id);
    if (error) throw error;
  },

  getProductsForWarehouse: async (companyId: string, warehouseId: string): Promise<Product[]> => {
    const { data, error } = await (supabase
      .from('v_inventory_balance')
      .select('id, product_name_ar, product_code, barcode, warehouse_name_ar, quantity, available_quantity, category_name_ar, reorder_level, min_stock, stock_status, location')
      .eq('company_id', companyId)
      .eq('warehouse_id', warehouseId) as any);
    if (error) throw error;

    return (data || []).map((p: any) => ({
      ...p,
      id: p.id,
      name: p.product_name_ar,
      name_ar: p.product_name_ar,
      sku: p.product_code,
      code: p.product_code,
      part_number: p.barcode,
      stock_quantity: p.quantity,
      min_stock_level: p.min_stock,
      category_name: p.category_name_ar,
      location: p.location || ''
    })) as unknown as Product[];
  },

  getTransfers: async (companyId: string) => {
    const { data, error } = await supabase
      .from('stock_movements')
      .select('*, products(name_ar, code)')
      .eq('company_id', companyId)
      .eq('transaction_type', 'TRANSFER')
      .is('deleted_at', null)
      .order('transaction_date', { ascending: false });
    if (error) throw error;
    return data || [];
  },

  getAuditSessions: async (companyId: string) => {
    const { data, error } = await (supabase
      .from('inventory_audits' as any)
      .select('*') as any)
      .eq('company_id', companyId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data || [];
  },

  getAuditSessionDetails: async (sessionId: string) => {
    const { data, error } = await (supabase
      .from('inventory_audits' as any)
      .select('*, inventory_audit_items(*, products(name_ar, code))') as any)
      .eq('id', sessionId)
      .single();
    if (error) throw error;
    return data;
  },

  saveAuditProgress: async (items: any[]) => {
    // Basic implementation for saving progress
    // In a real app, this might save to a temporary table or local storage
    console.log("Saving audit progress:", items.length, "items");
    return { success: true };
  },

  finalizeAudit: async (sessionId: string, items: any[], companyId: string, userId: string) => {
    // 1. Update audit status
    const { error: statusError } = await inventoryApi.finalizeAudit(sessionId);
    if (statusError) throw statusError;

    // 2. Record adjustment transactions for differences
    for (const item of items) {
      if (item.difference !== 0) {
        await inventoryApi.recordTransaction({
          company_id: companyId,
          product_id: item.product_id,
          warehouse_id: item.warehouse_id,
          transaction_type: 'ADJUSTMENT',
          quantity: item.difference,
          unit_cost: item.unit_cost,
          reference_type: 'audit',
          reference_id: sessionId,
          created_by: userId,
          notes: `تسوية جرد آلي - جلسة رقم ${sessionId}`
        } as any);
      }
    }

    return { success: true };
  },

  startAudit: async (data: any, companyId: string) => {
    const { data: session, error } = await inventoryApi.startAudit({
      ...data,
      company_id: companyId,
      status: 'pending'
    });
    if (error) throw error;
    return session;
  },

  deleteCategory: async (id: string) => {
    return await supabase.from('product_categories').update({ deleted_at: new Date().toISOString() } as any).eq('id', id);
  },

  setPrimaryWarehouse: async (companyId: string, warehouseId: string) => {
    // 1. Reset current primary
    await (supabase.from('warehouses' as any).update({ is_primary: false } as any).eq('company_id', companyId) as any);
    // 2. Set new primary
    return await (supabase.from('warehouses' as any).update({ is_primary: true } as any).eq('id', warehouseId) as any);
  },

  processImportFile: async (file: File, companyId: string, userId: string) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const data = new Uint8Array(e.target?.result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: 'array' });
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet) as any[];

          console.log("Importing items:", jsonData.length);

          for (const row of jsonData) {
            await inventoryService.createProduct({
              name: row['اسم المنتج'] || row['الاسم'],
              part_number: row['رقم القطعة (OEM)'] || row['رقم القطعة'] || row['OEM'],
              brand: row['الشركة'] || row['العلامة التجارية'],
              cost_price: Number(row['التكلفة'] || row['سعر التكلفة']) || 0,
              selling_price: Number(row['السعر'] || row['سعر البيع']) || 0,
              stock_quantity: Number(row['الكمية'] || row['الرصيد']) || 0,
              category: row['الفئة'] || 'عام',
              unit: 'piece'
            }, companyId, userId);
          }
          resolve({ success: true, count: jsonData.length });
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = reject;
      reader.readAsArrayBuffer(file);
    });
  }
};
