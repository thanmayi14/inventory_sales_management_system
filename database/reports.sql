USE inventory_sales_db;
-- Total Products
SELECT COUNT(*) AS Total_Products
FROM products;
-- Total Customers
SELECT COUNT(*) AS Total_Customers
FROM customers;
-- Total Sales Revenue
SELECT SUM(total_amount) AS Total_Revenue
FROM sales;
-- Monthly Sales Report
SELECT
    YEAR(sale_date) AS Year,
    MONTH(sale_date) AS Month,
    SUM(total_amount) AS Revenue
FROM sales
GROUP BY YEAR(sale_date), MONTH(sale_date)
ORDER BY Year, Month;
-- Monthly Purchase Report
SELECT
    YEAR(purchase_date) AS Year,
    MONTH(purchase_date) AS Month,
    SUM(total_amount) AS Purchase_Amount
FROM purchases
GROUP BY YEAR(purchase_date), MONTH(purchase_date)
ORDER BY Year, Month;
-- Top 10 Selling Products
SELECT
    p.product_name,
    SUM(si.quantity) AS Total_Sold
FROM sale_items si
JOIN products p
ON si.product_id = p.product_id
GROUP BY p.product_name
ORDER BY Total_Sold DESC
LIMIT 10;
-- Top 10 Customers
SELECT
    c.customer_name,
    SUM(s.total_amount) AS Total_Spent
FROM customers c
JOIN sales s
ON c.customer_id = s.customer_id
GROUP BY c.customer_name
ORDER BY Total_Spent DESC
LIMIT 10;
-- Supplier-wise Purchases
SELECT
    sp.supplier_name,
    SUM(p.total_amount) AS Total_Purchases
FROM purchases p
JOIN suppliers sp
ON p.supplier_id = sp.supplier_id
GROUP BY sp.supplier_name
ORDER BY Total_Purchases DESC;
-- Category-wise Product Count
SELECT
    c.category_name,
    COUNT(p.product_id) AS Products
FROM categories c
JOIN products p
ON c.category_id = p.category_id
GROUP BY c.category_name;
-- Low Stock Products
SELECT
    product_name,
    stock_quantity,
    reorder_level
FROM products
WHERE stock_quantity <= reorder_level;
-- Inventory Value
SELECT
    SUM(unit_price * stock_quantity) AS Inventory_Value
FROM products;
-- Average Sale Amount
SELECT
    AVG(total_amount) AS Average_Sale
FROM sales;
-- Highest Sale
SELECT *
FROM sales
ORDER BY total_amount DESC
LIMIT 1;
-- Highest Purchase
SELECT *
FROM purchases
ORDER BY total_amount DESC
LIMIT 1;
-- Products Never Sold
SELECT
    p.product_name
FROM products p
LEFT JOIN sale_items si
ON p.product_id = si.product_id
WHERE si.product_id IS NULL;