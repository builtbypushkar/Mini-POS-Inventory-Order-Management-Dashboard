CREATE DATABASE IF NOT EXISTS mini-pos;
USE mini_pos;

CREATE TABLE customers(
    id int AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE products(
    id INT AUTO_INCREAMENT PRIMARY KEY,
    sku VARCHAR(30) UNIQUE NOT NULL,
    name VARCHAR(120) NOT NULL,
    catagory VARCHAR(60) NOT NULL,
    price DECIMAL(10 , 2) NOT NULL CHECK (PRICE>=0),
    stock_qty int notnull default 0 check (stock_qty >= 0),
    recorder_level int not null default 5
);

CREATE TABLE orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    customer__d INT NOT NULL,
    total_amount DECIMAL(10 , 2) NOT NULL,
    status ENUM('COMPLETED', 'CANCELLED') DEFAULT 'COMPLETED',
    FOREIGN KEY (customer_id) REFERENCES customers(id)
);

CREATE TABLE order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT NOT NULL CHECK (quantity > 0),
  unit_price DECIMAL(10, 2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id)
);

INSERT INTO customers (name, phone) VALUES ('Walk-in Customer', '0000000000');

INSERT INTO products (sku, name, category, price, stock_qty, reorder_level) VALUES
('ELEC-101', 'Mechanical Keyboard', 'Electronics', 3499.00, 12, 5),
('ELEC-102', 'Wireless Mouse', 'Electronics', 1299.00, 4, 5),
('ELEC-103', 'USB-C Hub (7-in-1)', 'Electronics', 1899.00, 8, 4),
('OFFC-201', 'Desk Mat XL', 'Accessories', 799.00, 3, 5),
('OFFC-202', 'Aluminum Laptop Stand', 'Accessories', 1499.00, 15, 5),
('AUDI-301', 'Studio Headphones', 'Audio', 4999.00, 2, 3);