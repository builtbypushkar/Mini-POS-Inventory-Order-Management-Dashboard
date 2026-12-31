CREATE DATABASE IF NOT EXISTS `mini_pos`;
USE `mini_pos`;

CREATE TABLE IF NOT EXISTS customers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  phone VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sku VARCHAR(30) UNIQUE NOT NULL,
  name VARCHAR(120) NOT NULL,
  category VARCHAR(60) NOT NULL,
  price DECIMAL(10, 2) NOT NULL CHECK (price >= 0),
  stock_qty INT NOT NULL DEFAULT 0 CHECK (stock_qty >= 0),
  reorder_level INT NOT NULL DEFAULT 5
);

CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_id INT NOT NULL,
  total_amount DECIMAL(10, 2) NOT NULL,
  status ENUM('COMPLETED', 'CANCELLED') DEFAULT 'COMPLETED',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers(id)
);

CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT NOT NULL CHECK (quantity > 0),
  unit_price DECIMAL(10, 2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id)
);

-- Default walk-in customer (id = 1)
INSERT IGNORE INTO customers (id, name, phone)
VALUES (1, 'Walk-in Customer', '0000000000');

-- 120 e-commerce inventory records across 8 categories
INSERT INTO products (sku, name, category, price, stock_qty, reorder_level) VALUES
-- Electronics (18)
('ELEC-101', 'Mechanical Keyboard RGB', 'Electronics', 3499.00, 18, 5),
('ELEC-102', 'Wireless Ergonomic Mouse', 'Electronics', 1299.00, 4, 5),
('ELEC-103', 'USB-C Hub (7-in-1)', 'Electronics', 1899.00, 12, 4),
('ELEC-104', '4K Ultra HD Webcam Pro', 'Electronics', 5499.00, 9, 4),
('ELEC-105', '27-inch IPS QHD Monitor', 'Electronics', 21999.00, 6, 3),
('ELEC-106', '24-inch FHD Frameless Monitor', 'Electronics', 10999.00, 14, 4),
('ELEC-107', '65W GaN Fast Charger', 'Electronics', 2199.00, 28, 8),
('ELEC-108', '100W Dual USB-C Power Adapter', 'Electronics', 3299.00, 3, 5),
('ELEC-109', '20000mAh Power Bank PD', 'Electronics', 2499.00, 22, 6),
('ELEC-110', '10000mAh MagSafe Power Bank', 'Electronics', 1799.00, 0, 5),
('ELEC-111', 'Smart Surge Protector (6-Outlet)', 'Electronics', 1499.00, 16, 5),
('ELEC-112', 'Thunderbolt 4 Docking Station', 'Electronics', 12499.00, 5, 3),
('ELEC-113', 'Portable LED Projector Mini', 'Electronics', 8999.00, 4, 3),
('ELEC-114', 'Digital Drawing Tablet 10"', 'Electronics', 4299.00, 11, 4),
('ELEC-115', 'HDMI 2.1 Capture Card 4K', 'Electronics', 3899.00, 7, 3),
('ELEC-116', 'Smart Plug Wi-Fi 16A (Pack of 2)', 'Electronics', 1199.00, 30, 8),
('ELEC-117', 'Portable Monitor 15.6" USB-C', 'Electronics', 13499.00, 2, 3),
('ELEC-118', 'UPS Backup 600VA Line Interactive', 'Electronics', 3699.00, 10, 4),

-- Accessories (18)
('ACCS-201', 'Desk Mat XL Waterproof', 'Accessories', 799.00, 3, 5),
('ACCS-202', 'Aluminum Laptop Stand Adjustable', 'Accessories', 1499.00, 19, 5),
('ACCS-203', 'Braided USB-C Cable 2m (100W)', 'Accessories', 499.00, 48, 12),
('ACCS-204', 'HDMI 2.1 Braided Cable 1.8m', 'Accessories', 599.00, 35, 10),
('ACCS-205', 'DisplayPort 1.4 Cable 2m', 'Accessories', 699.00, 21, 6),
('ACCS-206', 'Laptop Sleeve 15.6" Neoprene', 'Accessories', 899.00, 24, 6),
('ACCS-207', 'Hard Shell Tech Organizer Pouch', 'Accessories', 1199.00, 15, 5),
('ACCS-208', 'Monitor Light Bar LED Touch', 'Accessories', 2499.00, 8, 4),
('ACCS-209', 'Magnetic Phone Mount MagSafe', 'Accessories', 1099.00, 27, 8),
('ACCS-210', 'Screen Cleaning Kit Microfiber', 'Accessories', 299.00, 60, 15),
('ACCS-211', 'Webcam Privacy Cover (3-Pack)', 'Accessories', 199.00, 52, 15),
('ACCS-212', 'Memory Foam Wrist Rest Keyboard', 'Accessories', 649.00, 14, 5),
('ACCS-213', 'Under-Desk Cable Management Tray', 'Accessories', 1299.00, 11, 4),
('ACCS-214', 'USB-C to Ethernet Adapter 2.5G', 'Accessories', 1399.00, 0, 4),
('ACCS-215', 'Dual Monitor Gas Spring Arm', 'Accessories', 3999.00, 6, 3),
('ACCS-216', 'Laptop Cooling Pad (5 Fans)', 'Accessories', 1599.00, 17, 5),
('ACCS-217', 'Silicone Cable Clips (12-Pack)', 'Accessories', 249.00, 44, 12),
('ACCS-218', 'Vertical Laptop Dock Dual Slot', 'Accessories', 1699.00, 9, 4),

-- Audio (15)
('AUDI-301', 'Studio Monitor Headphones Closed', 'Audio', 4999.00, 2, 3),
('AUDI-302', 'ANC Wireless Over-Ear Headphones', 'Audio', 8999.00, 10, 4),
('AUDI-303', 'True Wireless Earbuds Pro', 'Audio', 3499.00, 26, 8),
('AUDI-304', 'USB Condenser Microphone Kit', 'Audio', 3999.00, 13, 4),
('AUDI-305', 'Lavalier Wireless Mic Dual', 'Audio', 2799.00, 9, 4),
('AUDI-306', 'Portable Bluetooth Speaker 20W', 'Audio', 2999.00, 20, 6),
('AUDI-307', 'Compact Desktop Soundbar USB', 'Audio', 1799.00, 15, 5),
('AUDI-308', 'USB Audio Interface 2-Channel', 'Audio', 6499.00, 4, 3),
('AUDI-309', 'Headphone Stand Aluminum Matte', 'Audio', 999.00, 18, 5),
('AUDI-310', 'Gaming Headset 7.1 Surround', 'Audio', 3199.00, 12, 5),
('AUDI-311', 'Hi-Res Wired IEM Earphones', 'Audio', 1999.00, 19, 6),
('AUDI-312', 'Boom Arm Mic Stand Scissor', 'Audio', 1299.00, 11, 4),
('AUDI-313', 'Acoustic Foam Panels (12-Pack)', 'Audio', 1499.00, 3, 4),
('AUDI-314', 'Bluetooth 5.3 Audio Transmitter', 'Audio', 1199.00, 14, 5),
('AUDI-315', 'Conference Speakerphone 360°', 'Audio', 5299.00, 6, 3),

-- Peripherals (15)
('PERI-401', 'Low-Profile Mechanical Keyboard', 'Peripherals', 4799.00, 11, 4),
('PERI-402', 'Compact 60% Wireless Keyboard', 'Peripherals', 2999.00, 15, 5),
('PERI-403', 'Vertical Ergonomic Mouse Wireless', 'Peripherals', 1599.00, 8, 4),
('PERI-404', 'Ultralight Gaming Mouse 58g', 'Peripherals', 2499.00, 16, 5),
('PERI-405', 'Bluetooth Number Pad Slim', 'Peripherals', 899.00, 20, 6),
('PERI-406', 'Programmable Macro Pad (9-Key)', 'Peripherals', 2199.00, 5, 3),
('PERI-407', 'Multi-Device Wireless Combo', 'Peripherals', 2299.00, 13, 4),
('PERI-408', 'Wireless Presentation Clicker', 'Peripherals', 1099.00, 18, 5),
('PERI-409', 'KVM Switch 2-Port HDMI USB', 'Peripherals', 2899.00, 7, 3),
('PERI-410', 'Barcode Scanner Handheld USB', 'Peripherals', 1999.00, 14, 4),
('PERI-411', 'Thermal Receipt Printer 58mm', 'Peripherals', 3299.00, 9, 3),
('PERI-412', 'Shipping Label Printer 4x6 USB', 'Peripherals', 6499.00, 0, 3),
('PERI-413', 'PBT Double-Shot Keycap Set', 'Peripherals', 1699.00, 10, 4),
('PERI-414', 'Fingerprint USB Security Key', 'Peripherals', 2499.00, 8, 4),
('PERI-415', 'Trackball Wireless Mouse Pro', 'Peripherals', 3599.00, 4, 4),

-- Storage (14)
('STRG-501', '1TB NVMe M.2 PCIe 4.0 SSD', 'Storage', 5499.00, 17, 5),
('STRG-502', '2TB NVMe M.2 PCIe 4.0 SSD', 'Storage', 9999.00, 8, 4),
('STRG-503', '1TB Portable External SSD USB-C', 'Storage', 6999.00, 14, 5),
('STRG-504', '2TB Rugged External Hard Drive', 'Storage', 5799.00, 11, 4),
('STRG-505', '4TB Desktop Backup HDD USB 3.2', 'Storage', 8499.00, 6, 3),
('STRG-506', '512GB SATA III 2.5" SSD', 'Storage', 2799.00, 23, 6),
('STRG-507', '256GB microSDXC U3 A2 Card', 'Storage', 1599.00, 31, 10),
('STRG-508', '128GB SDXC UHS-II Pro Card', 'Storage', 2199.00, 15, 5),
('STRG-509', '128GB Dual USB-C/A Flash Drive', 'Storage', 899.00, 42, 12),
('STRG-510', '256GB Encrypted USB Flash Drive', 'Storage', 1899.00, 9, 4),
('STRG-511', 'NVMe M.2 Tool-Free Enclosure', 'Storage', 1399.00, 19, 5),
('STRG-512', 'USB 3.2 SD/microSD Card Reader', 'Storage', 699.00, 28, 8),
('STRG-513', '2-Bay NAS Diskless Enclosure', 'Storage', 16999.00, 2, 2),
('STRG-514', '64GB USB 3.0 Metal Flash Drive', 'Storage', 449.00, 55, 15),

-- Networking (14)
('NETW-601', 'Wi-Fi 6 Dual-Band AX3000 Router', 'Networking', 4999.00, 10, 4),
('NETW-602', 'Wi-Fi 6 Mesh System (2-Pack)', 'Networking', 9499.00, 5, 3),
('NETW-603', '8-Port Gigabit Ethernet Switch', 'Networking', 1899.00, 16, 5),
('NETW-604', '5-Port PoE+ Unmanaged Switch', 'Networking', 3199.00, 7, 3),
('NETW-605', 'Cat6A Patch Cable 3m (Flat)', 'Networking', 349.00, 65, 15),
('NETW-606', 'Cat6 Ethernet Cable 10m', 'Networking', 699.00, 34, 10),
('NETW-607', 'USB Wi-Fi 6 Adapter AX1800', 'Networking', 1499.00, 18, 5),
('NETW-608', 'Wi-Fi Range Extender Dual-Band', 'Networking', 1699.00, 12, 4),
('NETW-609', '4G LTE Portable Hotspot Router', 'Networking', 3299.00, 3, 4),
('NETW-610', 'Powerline Ethernet Adapter Kit', 'Networking', 3999.00, 6, 3),
('NETW-611', 'RJ45 Crimping Tool & Tester Kit', 'Networking', 1299.00, 9, 3),
('NETW-612', 'Bluetooth 5.3 USB Nano Dongle', 'Networking', 499.00, 40, 10),
('NETW-613', '16-Port Rackmount Switch Gigabit', 'Networking', 5499.00, 4, 2),
('NETW-614', 'Cat6 Shielded Cable Roll 50m', 'Networking', 2499.00, 8, 3),

-- Wearables (12)
('WEAR-701', 'AMOLED Smart Watch GPS Series 5', 'Wearables', 5999.00, 14, 5),
('WEAR-702', 'Fitness Tracker Band Waterproof', 'Wearables', 1999.00, 29, 8),
('WEAR-703', 'Smart Ring Health Monitor', 'Wearables', 7999.00, 5, 3),
('WEAR-704', 'Rugged Outdoor GPS Watch', 'Wearables', 11499.00, 4, 3),
('WEAR-705', 'Fluoroelastomer Watch Strap 22mm', 'Wearables', 499.00, 38, 10),
('WEAR-706', 'Milanese Magnetic Strap 20mm', 'Wearables', 799.00, 24, 8),
('WEAR-707', 'Magnetic Watch Charging Stand', 'Wearables', 1299.00, 16, 5),
('WEAR-708', 'Blue Light Blocking Glasses', 'Wearables', 999.00, 22, 6),
('WEAR-709', 'Open-Ear Bone Conduction Headset', 'Wearables', 4499.00, 7, 3),
('WEAR-710', 'Heart Rate Chest Strap ANT+', 'Wearables', 3199.00, 6, 3),
('WEAR-711', 'Tempered Glass Watch Guard (2pk)', 'Wearables', 349.00, 50, 12),
('WEAR-712', '3-in-1 Foldable Wireless Charger', 'Wearables', 2799.00, 2, 4),

-- Office (14)
('OFFC-801', 'LED Architect Desk Lamp Dimmable', 'Office', 1899.00, 15, 5),
('OFFC-802', 'Ergonomic Lumbar Support Cushion', 'Office', 1299.00, 20, 6),
('OFFC-803', 'Adjustable Under-Desk Footrest', 'Office', 1499.00, 11, 4),
('OFFC-804', 'Aluminum Tablet Holder 360°', 'Office', 999.00, 23, 6),
('OFFC-805', 'Smart Digital Desk Clock LCD', 'Office', 799.00, 27, 8),
('OFFC-806', 'Desktop Paper Shredder Compact', 'Office', 3499.00, 5, 3),
('OFFC-807', 'A4 Thermal Laminator Machine', 'Office', 2199.00, 8, 3),
('OFFC-808', 'Acrylic Monitor Riser Clear', 'Office', 1599.00, 13, 4),
('OFFC-809', 'Mini Desk Air Purifier HEPA', 'Office', 2999.00, 6, 3),
('OFFC-810', 'USB Rechargeable Desk Fan Quiet', 'Office', 899.00, 19, 5),
('OFFC-811', 'Magnetic Glass Whiteboard A3', 'Office', 1799.00, 10, 4),
('OFFC-812', 'Bamboo Desk Drawer Organizer', 'Office', 1199.00, 16, 5),
('OFFC-813', 'Noise Machine White Sound Pro', 'Office', 1699.00, 9, 4),
('OFFC-814', 'USB Coffee Mug Warmer Smart', 'Office', 949.00, 0, 4)
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  category = VALUES(category),
  price = VALUES(price),
  reorder_level = VALUES(reorder_level);
