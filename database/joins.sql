USE inventory_sales_db;

SELECT
    p.product_id,
    p.product_name,
    c.category_name,
    p.unit_price,
    p.stock_quantity
FROM products p
INNER JOIN categories c
ON p.category_id = c.category_id;

SELECT
    p.product_name,
    s.supplier_name,
    p.unit_price,
    p.stock_quantity
FROM products p
INNER JOIN suppliers s
ON p.supplier_id = s.supplier_id;

SELECT
    p.product_name,
    c.category_name,
    s.supplier_name,
    p.unit_price,
    p.stock_quantity
FROM products p
INNER JOIN categories c
ON p.category_id = c.category_id
INNER JOIN suppliers s
ON p.supplier_id = s.supplier_id;

SELECT
    sa.sale_id,
    c.customer_name,
    sa.sale_date,
    sa.total_amount
FROM sales sa
INNER JOIN customers c
ON sa.customer_id = c.customer_id;

SELECT
    si.sale_item_id,
    p.product_name,
    si.quantity,
    si.selling_price
FROM sale_items si
INNER JOIN products p
ON si.product_id = p.product_id;

SELECT
    sa.sale_id,
    c.customer_name,
    p.product_name,
    si.quantity,
    si.selling_price,
    sa.sale_date
FROM sales sa
INNER JOIN customers c
ON sa.customer_id = c.customer_id
INNER JOIN sale_items si
ON sa.sale_id = si.sale_id
INNER JOIN products p
ON si.product_id = p.product_id;

SELECT
    pu.purchase_id,
    s.supplier_name,
    pu.purchase_date,
    pu.total_amount
FROM purchases pu
INNER JOIN suppliers s
ON pu.supplier_id = s.supplier_id;

SELECT
    pi.purchase_item_id,
    p.product_name,
    pi.quantity,
    pi.cost_price
FROM purchase_items pi
INNER JOIN products p
ON pi.product_id = p.product_id;

SELECT
    pu.purchase_id,
    s.supplier_name,
    p.product_name,
    pi.quantity,
    pi.cost_price,
    pu.purchase_date
FROM purchases pu
INNER JOIN suppliers s
ON pu.supplier_id = s.supplier_id
INNER JOIN purchase_items pi
ON pu.purchase_id = pi.purchase_id
INNER JOIN products p
ON pi.product_id = p.product_id;

SELECT
    c.customer_name,
    sa.sale_id,
    sa.sale_date,
    sa.total_amount
FROM customers c
INNER JOIN sales sa
ON c.customer_id = sa.customer_id
ORDER BY sa.sale_date DESC;

SELECT
    s.supplier_name,
    p.product_name,
    p.unit_price
FROM suppliers s
INNER JOIN products p
ON s.supplier_id = p.supplier_id;

SELECT
    c.category_name,
    p.product_name,
    p.stock_quantity
FROM categories c
INNER JOIN products p
ON c.category_id = p.category_id;

SELECT
    c.customer_name,
    SUM(sa.total_amount) AS total_sales
FROM customers c
INNER JOIN sales sa
ON c.customer_id = sa.customer_id
GROUP BY c.customer_name
ORDER BY total_sales DESC;

SELECT
    s.supplier_name,
    SUM(pu.total_amount) AS total_purchases
FROM suppliers s
INNER JOIN purchases pu
ON s.supplier_id = pu.supplier_id
GROUP BY s.supplier_name
ORDER BY total_purchases DESC;

SELECT
    p.product_name,
    c.category_name,
    p.stock_quantity,
    p.reorder_level
FROM products p
INNER JOIN categories c
ON p.category_id = c.category_id
WHERE p.stock_quantity <= p.reorder_level;