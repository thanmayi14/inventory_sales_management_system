USE inventory_sales_db;
-- =====================================
-- USERS TABLE
-- =====================================

-- CREATE
INSERT INTO users (full_name, email, password, role, phone)
VALUES
('John Smith', 'johnsmith@example.com', 'password123', 'Employee', '9876543210');

-- READ
SELECT * FROM users;

SELECT * FROM users
WHERE role = 'Admin';

-- UPDATE
UPDATE users
SET phone = '9999999999'
WHERE user_id = 1;
-- =====================================
-- CATEGORIES TABLE
-- =====================================

-- CREATE
INSERT INTO categories (category_name, description)
VALUES
('Gaming', 'Gaming Accessories');

-- READ
SELECT * FROM categories;

-- UPDATE
UPDATE categories
SET description = 'Gaming Products and Accessories'
WHERE category_id = 1;

-- DELETE
DELETE FROM categories
WHERE category_id = 16;
-- =====================================
-- SUPPLIERS TABLE
-- =====================================

-- CREATE
INSERT INTO suppliers
(supplier_name, contact_person, email, phone, address)
VALUES
('Tech World Pvt Ltd', 'Ramesh Kumar',
'techworld@gmail.com',
'9876543211',
'Hyderabad');

-- READ
SELECT * FROM suppliers;

-- UPDATE
UPDATE suppliers
SET phone='9000000000'
WHERE supplier_id=1;

-- DELETE
DELETE FROM suppliers
WHERE supplier_id=26;
-- =====================================
-- PRODUCTS TABLE
-- =====================================

-- CREATE
INSERT INTO products
(product_name, category_id, supplier_id, sku, unit_price, stock_quantity, reorder_level)
VALUES
('Gaming Mouse', 1, 1, 'SKU99999', 1499.99, 50, 10);

-- READ
SELECT * FROM products;

SELECT * FROM products
WHERE category_id = 1;

-- UPDATE
UPDATE products
SET unit_price = 1599.99,
    stock_quantity = 60
WHERE sku = 'SKU99999';

-- READ
SELECT * FROM products
WHERE sku = 'SKU99999';

-- DELETE
DELETE FROM products
WHERE sku = 'SKU99999';
-- =====================================
-- CUSTOMERS TABLE
-- =====================================

-- CREATE
INSERT INTO customers
(customer_name, email, phone, address)
VALUES
('Rahul Sharma', 'rahul@gmail.com', '9876543212', 'Hyderabad');

-- READ
SELECT * FROM customers;

-- UPDATE
UPDATE customers
SET phone = '9998887776'
WHERE email = 'rahul@gmail.com';

-- READ
SELECT * FROM customers
WHERE email = 'rahul@gmail.com';

-- DELETE
DELETE FROM customers
WHERE email = 'rahul@gmail.com';
-- =====================================
-- PURCHASES TABLE
-- =====================================

-- CREATE
INSERT INTO purchases
(supplier_id, purchase_date, total_amount)
VALUES
(1, CURDATE(), 25000.00);

-- READ
SELECT * FROM purchases;

-- UPDATE
UPDATE purchases
SET total_amount = 30000.00
WHERE purchase_id = LAST_INSERT_ID();

-- READ
SELECT * FROM purchases
WHERE purchase_id = LAST_INSERT_ID();

-- DELETE
DELETE FROM purchases
WHERE purchase_id = LAST_INSERT_ID();
-- =====================================
-- PURCHASE_ITEMS TABLE
-- =====================================

-- CREATE
INSERT INTO purchase_items
(purchase_id, product_id, quantity, cost_price)
VALUES
(1, 1, 20, 900.00);

-- READ
SELECT * FROM purchase_items;

-- UPDATE
UPDATE purchase_items
SET quantity = 25
WHERE purchase_item_id = LAST_INSERT_ID();

-- READ
SELECT * FROM purchase_items
WHERE purchase_item_id = LAST_INSERT_ID();

-- DELETE
DELETE FROM purchase_items
WHERE purchase_item_id = LAST_INSERT_ID();
-- =====================================
-- SALES TABLE
-- =====================================

-- CREATE
INSERT INTO sales
(customer_id, sale_date, total_amount)
VALUES
(1, CURDATE(), 5000.00);

-- READ
SELECT * FROM sales;

-- UPDATE
UPDATE sales
SET total_amount = 5500.00
WHERE sale_id = LAST_INSERT_ID();

-- READ
SELECT * FROM sales
WHERE sale_id = LAST_INSERT_ID();

-- DELETE
DELETE FROM sales
WHERE sale_id = LAST_INSERT_ID();
-- =====================================
-- SALE_ITEMS TABLE
-- =====================================

-- CREATE
INSERT INTO sale_items
(sale_id, product_id, quantity, selling_price)
VALUES
(1, 1, 2, 1200.00);

-- READ
SELECT * FROM sale_items;

-- UPDATE
UPDATE sale_items
SET quantity = 3
WHERE sale_item_id = LAST_INSERT_ID();

-- READ
SELECT * FROM sale_items
WHERE sale_item_id = LAST_INSERT_ID();

-- DELETE
DELETE FROM sale_items
WHERE sale_item_id = LAST_INSERT_ID();