USE inventory_sales_db;
-- Inventory View
CREATE OR REPLACE VIEW vw_inventory AS
SELECT
    p.product_id,
    p.product_name,
    c.category_name,
    s.supplier_name,
    p.unit_price,
    p.stock_quantity,
    p.reorder_level
FROM products p
JOIN categories c
    ON p.category_id = c.category_id
JOIN suppliers s
    ON p.supplier_id = s.supplier_id;

SELECT * FROM vw_inventory;
-- Sales Summary View
CREATE OR REPLACE VIEW vw_sales_summary AS
SELECT
    sa.sale_id,
    c.customer_name,
    sa.sale_date,
    sa.total_amount
FROM sales sa
JOIN customers c
    ON sa.customer_id = c.customer_id;

SELECT * FROM vw_sales_summary;
-- Purchase Summary View
CREATE OR REPLACE VIEW vw_purchase_summary AS
SELECT
    pu.purchase_id,
    s.supplier_name,
    pu.purchase_date,
    pu.total_amount
FROM purchases pu
JOIN suppliers s
    ON pu.supplier_id = s.supplier_id;

SELECT * FROM vw_purchase_summary;
-- Low Stock View
CREATE OR REPLACE VIEW vw_low_stock AS
SELECT
    product_id,
    product_name,
    stock_quantity,
    reorder_level
FROM products
WHERE stock_quantity <= reorder_level;

SELECT * FROM vw_low_stock;
--  Customer Sales View
CREATE OR REPLACE VIEW vw_customer_sales AS
SELECT
    c.customer_name,
    COUNT(sa.sale_id) AS total_orders,
    SUM(sa.total_amount) AS total_spent
FROM customers c
JOIN sales sa
    ON c.customer_id = sa.customer_id
GROUP BY c.customer_id, c.customer_name;

SELECT * FROM vw_customer_sales;
-- Supplier Products View
CREATE OR REPLACE VIEW vw_supplier_products AS
SELECT
    s.supplier_name,
    p.product_name,
    p.unit_price,
    p.stock_quantity
FROM suppliers s
JOIN products p
    ON s.supplier_id = p.supplier_id;

SELECT * FROM vw_supplier_products;