-- Active: 1794755547425@@127.0.0.1@3306@report_db
CREATE DATABASE IF NOT EXISTS report_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE report_db;

-- 1. Bảng báo cáo đơn hàng (orders_reports)
CREATE TABLE IF NOT EXISTS orders_reports (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    total_revenue DECIMAL(10, 2) DEFAULT 0.00,
    total_cost DECIMAL(10, 2) DEFAULT 0.00,
    total_profit DECIMAL(10, 2) DEFAULT 0.00
);

-- 2. Bảng báo cáo sản phẩm (product_reports)
CREATE TABLE IF NOT EXISTS product_reports (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_report_id INT NULL,
    product_id INT NOT NULL,
    stock INT DEFAULT 0,
    total_sold INT DEFAULT 0,
    revenue DECIMAL(10, 2) DEFAULT 0.00,
    cost DECIMAL(10, 2) DEFAULT 0.00,
    profit DECIMAL(10, 2) DEFAULT 0.00,
    CONSTRAINT fk_product_reports_order_report
        FOREIGN KEY (order_report_id) REFERENCES orders_reports(id) ON DELETE SET NULL
);

-- 3. Dữ liệu mẫu cho bảng orders_reports (Khớp total_amount với order_db)
INSERT INTO orders_reports (id, order_id, total_revenue, total_cost, total_profit) VALUES
(1, 1, 26850000.00, 21200000.00, 5650000.00),
(2, 2, 5900000.00, 3900000.00, 2000000.00);

-- 4. Dữ liệu mẫu cho bảng product_reports (Khớp quantity tồn kho ở product_db & số bán ở order_db)
INSERT INTO product_reports (id, order_report_id, product_id, stock, total_sold, revenue, cost, profit) VALUES
(1, 1, 1, 10, 1, 25000000.00, 20000000.00, 5000000.00),
(2, 1, 2, 25, 1, 1850000.00, 1200000.00, 650000.00),
(3, 2, 3, 15, 1, 2200000.00, 1500000.00, 700000.00);

SELECT * FROM orders_reports;
SELECT * FROM product_reports;