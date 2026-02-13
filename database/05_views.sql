-- 1. View: Product Balance (Helper)
CREATE OR REPLACE VIEW v_inventory_balance AS
SELECT 
    ps.id,
    ps.company_id,
    ps.product_id,
    ps.warehouse_id,
    p.name_ar as product_name_ar,
    p.code as product_code,
    p.barcode,
    w.name_ar as warehouse_name_ar,
    ps.quantity,
    ps.available_quantity,
    pc.name_ar as category_name_ar,
    p.reorder_level,
    p.min_stock,
    CASE 
        WHEN ps.available_quantity <= 0 THEN 'out_of_stock'
        WHEN ps.available_quantity <= p.min_stock THEN 'low_stock'
        ELSE 'in_stock'
    END as stock_status
FROM product_stock ps
JOIN products p ON ps.product_id = p.id
JOIN warehouses w ON ps.warehouse_id = w.id
LEFT JOIN product_categories pc ON p.category_id = pc.id;

-- 2. View: Account Trial Balance
CREATE OR REPLACE VIEW v_trial_balance AS
SELECT
    a.company_id,
    a.code,
    a.name_ar,
    a.account_type_id,
    at.name_ar as type_name,
    SUM(jel.debit_amount) as total_debit,
    SUM(jel.credit_amount) as total_credit,
    (SUM(jel.debit_amount) - SUM(jel.credit_amount)) as net_balance
FROM accounts a
JOIN account_types at ON a.account_type_id = at.id
JOIN journal_entry_lines jel ON jel.account_id = a.id
JOIN journal_entries je ON jel.journal_entry_id = je.id
WHERE je.status = 'posted'
GROUP BY a.company_id, a.id, a.code, a.name_ar, a.account_type_id, at.name_ar;
