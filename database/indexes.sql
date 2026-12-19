USE inventory_sales_db;

-- Index on product name
CREATE INDEX idx_product_name
ON products(product_name);

-- Index on category
CREATE INDEX idx_category
ON products(category_id);

-- Index on supplier
CREATE INDEX idx_supplier
ON products(supplier_id);

-- Index on customer email
CREATE INDEX idx_customer_email
ON customers(email);

-- Index on sale date
CREATE INDEX idx_sale_date
ON sales(sale_date);

-- Index on purchase date
CREATE INDEX idx_purchase_date
ON purchases(purchase_date);

SHOW INDEX FROM products;
SHOW INDEX FROM customers;
SHOW INDEX FROM sales;
SHOW INDEX FROM purchases;