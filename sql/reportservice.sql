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