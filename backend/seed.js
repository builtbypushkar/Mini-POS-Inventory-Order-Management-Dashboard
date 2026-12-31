require('dotenv').config();
const pool = require('./db');

// 120 realistic e-commerce products across 8 categories
const PRODUCTS = [
  // Electronics (18)
  { sku: 'ELEC-101', name: 'Mechanical Keyboard RGB', category: 'Electronics', price: 3499.00, stock_qty: 18, reorder_level: 5 },
  { sku: 'ELEC-102', name: 'Wireless Ergonomic Mouse', category: 'Electronics', price: 1299.00, stock_qty: 4, reorder_level: 5 },
  { sku: 'ELEC-103', name: 'USB-C Hub (7-in-1)', category: 'Electronics', price: 1899.00, stock_qty: 12, reorder_level: 4 },
  { sku: 'ELEC-104', name: '4K Ultra HD Webcam Pro', category: 'Electronics', price: 5499.00, stock_qty: 9, reorder_level: 4 },
  { sku: 'ELEC-105', name: '27-inch IPS QHD Monitor', category: 'Electronics', price: 21999.00, stock_qty: 6, reorder_level: 3 },
  { sku: 'ELEC-106', name: '24-inch FHD Frameless Monitor', category: 'Electronics', price: 10999.00, stock_qty: 14, reorder_level: 4 },
  { sku: 'ELEC-107', name: '65W GaN Fast Charger', category: 'Electronics', price: 2199.00, stock_qty: 28, reorder_level: 8 },
  { sku: 'ELEC-108', name: '100W Dual USB-C Power Adapter', category: 'Electronics', price: 3299.00, stock_qty: 3, reorder_level: 5 },
  { sku: 'ELEC-109', name: '20000mAh Power Bank PD', category: 'Electronics', price: 2499.00, stock_qty: 22, reorder_level: 6 },
  { sku: 'ELEC-110', name: '10000mAh MagSafe Power Bank', category: 'Electronics', price: 1799.00, stock_qty: 0, reorder_level: 5 },
  { sku: 'ELEC-111', name: 'Smart Surge Protector (6-Outlet)', category: 'Electronics', price: 1499.00, stock_qty: 16, reorder_level: 5 },
  { sku: 'ELEC-112', name: 'Thunderbolt 4 Docking Station', category: 'Electronics', price: 12499.00, stock_qty: 5, reorder_level: 3 },
  { sku: 'ELEC-113', name: 'Portable LED Projector Mini', category: 'Electronics', price: 8999.00, stock_qty: 4, reorder_level: 3 },
  { sku: 'ELEC-114', name: 'Digital Drawing Tablet 10"', category: 'Electronics', price: 4299.00, stock_qty: 11, reorder_level: 4 },
  { sku: 'ELEC-115', name: 'HDMI 2.1 Capture Card 4K', category: 'Electronics', price: 3899.00, stock_qty: 7, reorder_level: 3 },
  { sku: 'ELEC-116', name: 'Smart Plug Wi-Fi 16A (Pack of 2)', category: 'Electronics', price: 1199.00, stock_qty: 30, reorder_level: 8 },
  { sku: 'ELEC-117', name: 'Portable Monitor 15.6" USB-C', category: 'Electronics', price: 13499.00, stock_qty: 2, reorder_level: 3 },
  { sku: 'ELEC-118', name: 'UPS Backup 600VA Line Interactive', category: 'Electronics', price: 3699.00, stock_qty: 10, reorder_level: 4 },

  // Accessories (18)
  { sku: 'ACCS-201', name: 'Desk Mat XL Waterproof', category: 'Accessories', price: 799.00, stock_qty: 3, reorder_level: 5 },
  { sku: 'ACCS-202', name: 'Aluminum Laptop Stand Adjustable', category: 'Accessories', price: 1499.00, stock_qty: 19, reorder_level: 5 },
  { sku: 'ACCS-203', name: 'Braided USB-C Cable 2m (100W)', category: 'Accessories', price: 499.00, stock_qty: 48, reorder_level: 12 },
  { sku: 'ACCS-204', name: 'HDMI 2.1 Braided Cable 1.8m', category: 'Accessories', price: 599.00, stock_qty: 35, reorder_level: 10 },
  { sku: 'ACCS-205', name: 'DisplayPort 1.4 Cable 2m', category: 'Accessories', price: 699.00, stock_qty: 21, reorder_level: 6 },
  { sku: 'ACCS-206', name: 'Laptop Sleeve 15.6" Neoprene', category: 'Accessories', price: 899.00, stock_qty: 24, reorder_level: 6 },
  { sku: 'ACCS-207', name: 'Hard Shell Tech Organizer Pouch', category: 'Accessories', price: 1199.00, stock_qty: 15, reorder_level: 5 },
  { sku: 'ACCS-208', name: 'Monitor Light Bar LED Touch', category: 'Accessories', price: 2499.00, stock_qty: 8, reorder_level: 4 },
  { sku: 'ACCS-209', name: 'Magnetic Phone Mount MagSafe', category: 'Accessories', price: 1099.00, stock_qty: 27, reorder_level: 8 },
  { sku: 'ACCS-210', name: 'Screen Cleaning Kit Microfiber', category: 'Accessories', price: 299.00, stock_qty: 60, reorder_level: 15 },
  { sku: 'ACCS-211', name: 'Webcam Privacy Cover (3-Pack)', category: 'Accessories', price: 199.00, stock_qty: 52, reorder_level: 15 },
  { sku: 'ACCS-212', name: 'Memory Foam Wrist Rest Keyboard', category: 'Accessories', price: 649.00, stock_qty: 14, reorder_level: 5 },
  { sku: 'ACCS-213', name: 'Under-Desk Cable Management Tray', category: 'Accessories', price: 1299.00, stock_qty: 11, reorder_level: 4 },
  { sku: 'ACCS-214', name: 'USB-C to Ethernet Adapter 2.5G', category: 'Accessories', price: 1399.00, stock_qty: 0, reorder_level: 4 },
  { sku: 'ACCS-215', name: 'Dual Monitor Gas Spring Arm', category: 'Accessories', price: 3999.00, stock_qty: 6, reorder_level: 3 },
  { sku: 'ACCS-216', name: 'Laptop Cooling Pad (5 Fans)', category: 'Accessories', price: 1599.00, stock_qty: 17, reorder_level: 5 },
  { sku: 'ACCS-217', name: 'Silicone Cable Clips (12-Pack)', category: 'Accessories', price: 249.00, stock_qty: 44, reorder_level: 12 },
  { sku: 'ACCS-218', name: 'Vertical Laptop Dock Dual Slot', category: 'Accessories', price: 1699.00, stock_qty: 9, reorder_level: 4 },

  // Audio (15)
  { sku: 'AUDI-301', name: 'Studio Monitor Headphones Closed', category: 'Audio', price: 4999.00, stock_qty: 2, reorder_level: 3 },
  { sku: 'AUDI-302', name: 'ANC Wireless Over-Ear Headphones', category: 'Audio', price: 8999.00, stock_qty: 10, reorder_level: 4 },
  { sku: 'AUDI-303', name: 'True Wireless Earbuds Pro', category: 'Audio', price: 3499.00, stock_qty: 26, reorder_level: 8 },
  { sku: 'AUDI-304', name: 'USB Condenser Microphone Kit', category: 'Audio', price: 3999.00, stock_qty: 13, reorder_level: 4 },
  { sku: 'AUDI-305', name: 'Lavalier Wireless Mic Dual', category: 'Audio', price: 2799.00, stock_qty: 9, reorder_level: 4 },
  { sku: 'AUDI-306', name: 'Portable Bluetooth Speaker 20W', category: 'Audio', price: 2999.00, stock_qty: 20, reorder_level: 6 },
  { sku: 'AUDI-307', name: 'Compact Desktop Soundbar USB', category: 'Audio', price: 1799.00, stock_qty: 15, reorder_level: 5 },
  { sku: 'AUDI-308', name: 'USB Audio Interface 2-Channel', category: 'Audio', price: 6499.00, stock_qty: 4, reorder_level: 3 },
  { sku: 'AUDI-309', name: 'Headphone Stand Aluminum Matte', category: 'Audio', price: 999.00, stock_qty: 18, reorder_level: 5 },
  { sku: 'AUDI-310', name: 'Gaming Headset 7.1 Surround', category: 'Audio', price: 3199.00, stock_qty: 12, reorder_level: 5 },
  { sku: 'AUDI-311', name: 'Hi-Res Wired IEM Earphones', category: 'Audio', price: 1999.00, stock_qty: 19, reorder_level: 6 },
  { sku: 'AUDI-312', name: 'Boom Arm Mic Stand Scissor', category: 'Audio', price: 1299.00, stock_qty: 11, reorder_level: 4 },
  { sku: 'AUDI-313', name: 'Acoustic Foam Panels (12-Pack)', category: 'Audio', price: 1499.00, stock_qty: 3, reorder_level: 4 },
  { sku: 'AUDI-314', name: 'Bluetooth 5.3 Audio Transmitter', category: 'Audio', price: 1199.00, stock_qty: 14, reorder_level: 5 },
  { sku: 'AUDI-315', name: 'Conference Speakerphone 360°', category: 'Audio', price: 5299.00, stock_qty: 6, reorder_level: 3 },

  // Peripherals (15)
  { sku: 'PERI-401', name: 'Low-Profile Mechanical Keyboard', category: 'Peripherals', price: 4799.00, stock_qty: 11, reorder_level: 4 },
  { sku: 'PERI-402', name: 'Compact 60% Wireless Keyboard', category: 'Peripherals', price: 2999.00, stock_qty: 15, reorder_level: 5 },
  { sku: 'PERI-403', name: 'Vertical Ergonomic Mouse Wireless', category: 'Peripherals', price: 1599.00, stock_qty: 8, reorder_level: 4 },
  { sku: 'PERI-404', name: 'Ultralight Gaming Mouse 58g', category: 'Peripherals', price: 2499.00, stock_qty: 16, reorder_level: 5 },
  { sku: 'PERI-405', name: 'Bluetooth Number Pad Slim', category: 'Peripherals', price: 899.00, stock_qty: 20, reorder_level: 6 },
  { sku: 'PERI-406', name: 'Programmable Macro Pad (9-Key)', category: 'Peripherals', price: 2199.00, stock_qty: 5, reorder_level: 3 },
  { sku: 'PERI-407', name: 'Multi-Device Wireless Combo', category: 'Peripherals', price: 2299.00, stock_qty: 13, reorder_level: 4 },
  { sku: 'PERI-408', name: 'Wireless Presentation Clicker', category: 'Peripherals', price: 1099.00, stock_qty: 18, reorder_level: 5 },
  { sku: 'PERI-409', name: 'KVM Switch 2-Port HDMI USB', category: 'Peripherals', price: 2899.00, stock_qty: 7, reorder_level: 3 },
  { sku: 'PERI-410', name: 'Barcode Scanner Handheld USB', category: 'Peripherals', price: 1999.00, stock_qty: 14, reorder_level: 4 },
  { sku: 'PERI-411', name: 'Thermal Receipt Printer 58mm', category: 'Peripherals', price: 3299.00, stock_qty: 9, reorder_level: 3 },
  { sku: 'PERI-412', name: 'Shipping Label Printer 4x6 USB', category: 'Peripherals', price: 6499.00, stock_qty: 0, reorder_level: 3 },
  { sku: 'PERI-413', name: 'PBT Double-Shot Keycap Set', category: 'Peripherals', price: 1699.00, stock_qty: 10, reorder_level: 4 },
  { sku: 'PERI-414', name: 'Fingerprint USB Security Key', category: 'Peripherals', price: 2499.00, stock_qty: 8, reorder_level: 4 },
  { sku: 'PERI-415', name: 'Trackball Wireless Mouse Pro', category: 'Peripherals', price: 3599.00, stock_qty: 4, reorder_level: 4 },

  // Storage (14)
  { sku: 'STRG-501', name: '1TB NVMe M.2 PCIe 4.0 SSD', category: 'Storage', price: 5499.00, stock_qty: 17, reorder_level: 5 },
  { sku: 'STRG-502', name: '2TB NVMe M.2 PCIe 4.0 SSD', category: 'Storage', price: 9999.00, stock_qty: 8, reorder_level: 4 },
  { sku: 'STRG-503', name: '1TB Portable External SSD USB-C', category: 'Storage', price: 6999.00, stock_qty: 14, reorder_level: 5 },
  { sku: 'STRG-504', name: '2TB Rugged External Hard Drive', category: 'Storage', price: 5799.00, stock_qty: 11, reorder_level: 4 },
  { sku: 'STRG-505', name: '4TB Desktop Backup HDD USB 3.2', category: 'Storage', price: 8499.00, stock_qty: 6, reorder_level: 3 },
  { sku: 'STRG-506', name: '512GB SATA III 2.5" SSD', category: 'Storage', price: 2799.00, stock_qty: 23, reorder_level: 6 },
  { sku: 'STRG-507', name: '256GB microSDXC U3 A2 Card', category: 'Storage', price: 1599.00, stock_qty: 31, reorder_level: 10 },
  { sku: 'STRG-508', name: '128GB SDXC UHS-II Pro Card', category: 'Storage', price: 2199.00, stock_qty: 15, reorder_level: 5 },
  { sku: 'STRG-509', name: '128GB Dual USB-C/A Flash Drive', category: 'Storage', price: 899.00, stock_qty: 42, reorder_level: 12 },
  { sku: 'STRG-510', name: '256GB Encrypted USB Flash Drive', category: 'Storage', price: 1899.00, stock_qty: 9, reorder_level: 4 },
  { sku: 'STRG-511', name: 'NVMe M.2 Tool-Free Enclosure', category: 'Storage', price: 1399.00, stock_qty: 19, reorder_level: 5 },
  { sku: 'STRG-512', name: 'USB 3.2 SD/microSD Card Reader', category: 'Storage', price: 699.00, stock_qty: 28, reorder_level: 8 },
  { sku: 'STRG-513', name: '2-Bay NAS Diskless Enclosure', category: 'Storage', price: 16999.00, stock_qty: 2, reorder_level: 2 },
  { sku: 'STRG-514', name: '64GB USB 3.0 Metal Flash Drive', category: 'Storage', price: 449.00, stock_qty: 55, reorder_level: 15 },

  // Networking (14)
  { sku: 'NETW-601', name: 'Wi-Fi 6 Dual-Band AX3000 Router', category: 'Networking', price: 4999.00, stock_qty: 10, reorder_level: 4 },
  { sku: 'NETW-602', name: 'Wi-Fi 6 Mesh System (2-Pack)', category: 'Networking', price: 9499.00, stock_qty: 5, reorder_level: 3 },
  { sku: 'NETW-603', name: '8-Port Gigabit Ethernet Switch', category: 'Networking', price: 1899.00, stock_qty: 16, reorder_level: 5 },
  { sku: 'NETW-604', name: '5-Port PoE+ Unmanaged Switch', category: 'Networking', price: 3199.00, stock_qty: 7, reorder_level: 3 },
  { sku: 'NETW-605', name: 'Cat6A Patch Cable 3m (Flat)', category: 'Networking', price: 349.00, stock_qty: 65, reorder_level: 15 },
  { sku: 'NETW-606', name: 'Cat6 Ethernet Cable 10m', category: 'Networking', price: 699.00, stock_qty: 34, reorder_level: 10 },
  { sku: 'NETW-607', name: 'USB Wi-Fi 6 Adapter AX1800', category: 'Networking', price: 1499.00, stock_qty: 18, reorder_level: 5 },
  { sku: 'NETW-608', name: 'Wi-Fi Range Extender Dual-Band', category: 'Networking', price: 1699.00, stock_qty: 12, reorder_level: 4 },
  { sku: 'NETW-609', name: '4G LTE Portable Hotspot Router', category: 'Networking', price: 3299.00, stock_qty: 3, reorder_level: 4 },
  { sku: 'NETW-610', name: 'Powerline Ethernet Adapter Kit', category: 'Networking', price: 3999.00, stock_qty: 6, reorder_level: 3 },
  { sku: 'NETW-611', name: 'RJ45 Crimping Tool & Tester Kit', category: 'Networking', price: 1299.00, stock_qty: 9, reorder_level: 3 },
  { sku: 'NETW-612', name: 'Bluetooth 5.3 USB Nano Dongle', category: 'Networking', price: 499.00, stock_qty: 40, reorder_level: 10 },
  { sku: 'NETW-613', name: '16-Port Rackmount Switch Gigabit', category: 'Networking', price: 5499.00, stock_qty: 4, reorder_level: 2 },
  { sku: 'NETW-614', name: 'Cat6 Shielded Cable Roll 50m', category: 'Networking', price: 2499.00, stock_qty: 8, reorder_level: 3 },

  // Wearables (12)
  { sku: 'WEAR-701', name: 'AMOLED Smart Watch GPS Series 5', category: 'Wearables', price: 5999.00, stock_qty: 14, reorder_level: 5 },
  { sku: 'WEAR-702', name: 'Fitness Tracker Band Waterproof', category: 'Wearables', price: 1999.00, stock_qty: 29, reorder_level: 8 },
  { sku: 'WEAR-703', name: 'Smart Ring Health Monitor', category: 'Wearables', price: 7999.00, stock_qty: 5, reorder_level: 3 },
  { sku: 'WEAR-704', name: 'Rugged Outdoor GPS Watch', category: 'Wearables', price: 11499.00, stock_qty: 4, reorder_level: 3 },
  { sku: 'WEAR-705', name: 'Fluoroelastomer Watch Strap 22mm', category: 'Wearables', price: 499.00, stock_qty: 38, reorder_level: 10 },
  { sku: 'WEAR-706', name: 'Milanese Magnetic Strap 20mm', category: 'Wearables', price: 799.00, stock_qty: 24, reorder_level: 8 },
  { sku: 'WEAR-707', name: 'Magnetic Watch Charging Stand', category: 'Wearables', price: 1299.00, stock_qty: 16, reorder_level: 5 },
  { sku: 'WEAR-708', name: 'Blue Light Blocking Glasses', category: 'Wearables', price: 999.00, stock_qty: 22, reorder_level: 6 },
  { sku: 'WEAR-709', name: 'Open-Ear Bone Conduction Headset', category: 'Wearables', price: 4499.00, stock_qty: 7, reorder_level: 3 },
  { sku: 'WEAR-710', name: 'Heart Rate Chest Strap ANT+', category: 'Wearables', price: 3199.00, stock_qty: 6, reorder_level: 3 },
  { sku: 'WEAR-711', name: 'Tempered Glass Watch Guard (2pk)', category: 'Wearables', price: 349.00, stock_qty: 50, reorder_level: 12 },
  { sku: 'WEAR-712', name: '3-in-1 Foldable Wireless Charger', category: 'Wearables', price: 2799.00, stock_qty: 2, reorder_level: 4 },

  // Office (14)
  { sku: 'OFFC-801', name: 'LED Architect Desk Lamp Dimmable', category: 'Office', price: 1899.00, stock_qty: 15, reorder_level: 5 },
  { sku: 'OFFC-802', name: 'Ergonomic Lumbar Support Cushion', category: 'Office', price: 1299.00, stock_qty: 20, reorder_level: 6 },
  { sku: 'OFFC-803', name: 'Adjustable Under-Desk Footrest', category: 'Office', price: 1499.00, stock_qty: 11, reorder_level: 4 },
  { sku: 'OFFC-804', name: 'Aluminum Tablet Holder 360°', category: 'Office', price: 999.00, stock_qty: 23, reorder_level: 6 },
  { sku: 'OFFC-805', name: 'Smart Digital Desk Clock LCD', category: 'Office', price: 799.00, stock_qty: 27, reorder_level: 8 },
  { sku: 'OFFC-806', name: 'Desktop Paper Shredder Compact', category: 'Office', price: 3499.00, stock_qty: 5, reorder_level: 3 },
  { sku: 'OFFC-807', name: 'A4 Thermal Laminator Machine', category: 'Office', price: 2199.00, stock_qty: 8, reorder_level: 3 },
  { sku: 'OFFC-808', name: 'Acrylic Monitor Riser Clear', category: 'Office', price: 1599.00, stock_qty: 13, reorder_level: 4 },
  { sku: 'OFFC-809', name: 'Mini Desk Air Purifier HEPA', category: 'Office', price: 2999.00, stock_qty: 6, reorder_level: 3 },
  { sku: 'OFFC-810', name: 'USB Rechargeable Desk Fan Quiet', category: 'Office', price: 899.00, stock_qty: 19, reorder_level: 5 },
  { sku: 'OFFC-811', name: 'Magnetic Glass Whiteboard A3', category: 'Office', price: 1799.00, stock_qty: 10, reorder_level: 4 },
  { sku: 'OFFC-812', name: 'Bamboo Desk Drawer Organizer', category: 'Office', price: 1199.00, stock_qty: 16, reorder_level: 5 },
  { sku: 'OFFC-813', name: 'Noise Machine White Sound Pro', category: 'Office', price: 1699.00, stock_qty: 9, reorder_level: 4 },
  { sku: 'OFFC-814', name: 'USB Coffee Mug Warmer Smart', category: 'Office', price: 949.00, stock_qty: 0, reorder_level: 4 },
];

async function seed() {
  console.log(`Seeding ${PRODUCTS.length} products into inventory...`);

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // Ensure Walk-in Customer (id=1) exists
    await conn.execute(
      `INSERT IGNORE INTO customers (id, name, phone) VALUES (1, 'Walk-in Customer', '0000000000')`
    );

    const sql = `
      INSERT INTO products (sku, name, category, price, stock_qty, reorder_level)
      VALUES (?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        name = VALUES(name),
        category = VALUES(category),
        price = VALUES(price),
        reorder_level = VALUES(reorder_level)
    `;

    for (const p of PRODUCTS) {
      await conn.execute(sql, [
        p.sku,
        p.name,
        p.category,
        p.price.toFixed(2),
        p.stock_qty,
        p.reorder_level,
      ]);
    }

    await conn.commit();

    const [[countRow]] = await conn.execute('SELECT COUNT(*) AS total FROM products');
    const [catRows] = await conn.execute(
      'SELECT category, COUNT(*) AS cnt FROM products GROUP BY category ORDER BY category'
    );

    console.log(`Done! Total products in database: ${countRow.total}`);
    for (const row of catRows) {
      console.log(`  - ${row.category}: ${row.cnt} SKUs`);
    }
  } catch (err) {
    await conn.rollback();
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    conn.release();
    await pool.end();
  }
}

seed();
