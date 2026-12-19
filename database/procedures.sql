USE inventory_sales_db;
-- Add a New Product
DELIMITER $$

CREATE PROCEDURE AddProduct(
    IN p_name VARCHAR(100),
    IN p_category INT,
    IN p_supplier INT,
    IN p_sku VARCHAR(50),
    IN p_price DECIMAL(10,2),
    IN p_stock INT,
    IN p_reorder INT
)
BEGIN
    INSERT INTO products
    (product_name, category_id, supplier_id, sku, unit_price, stock_quantity, reorder_level)
    VALUES
    (p_name, p_category, p_supplier, p_sku, p_price, p_stock, p_reorder);
END $$

DELIMITER ;