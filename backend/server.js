const express = require('express');
const cors = require('cors');
require('dotenv').config();
const pool = require('./db');

const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:4173',
  'https://mini-pos-rust.vercel.app',
  ...(process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',').map((s) => s.trim()) : []),
];

const app = express();
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, true);
    },
  })
);
app.use(express.json()); // Parses incoming JSON request bodies

// 0. Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 0b. Dynamic Categories
app.get('/api/categories', async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT DISTINCT category FROM products ORDER BY category ASC'
    );
    res.json(rows.map((r) => r.category));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 0c. Live Dashboard Summary KPIs
app.get('/api/summary', async (req, res) => {
  try {
    const [[productStats]] = await pool.execute(`
      SELECT
        COUNT(*) AS totalProducts,
        COALESCE(SUM(stock_qty), 0) AS totalUnits,
        COALESCE(SUM(price * stock_qty), 0) AS inventoryValue,
        COALESCE(SUM(CASE WHEN stock_qty = 0 THEN 1 ELSE 0 END), 0) AS outOfStockCount,
        COALESCE(SUM(CASE WHEN stock_qty > 0 AND stock_qty <= reorder_level THEN 1 ELSE 0 END), 0) AS lowStockCount
      FROM products
    `);
    const [[orderStats]] = await pool.execute(`
      SELECT
        COUNT(*) AS totalOrders,
        COALESCE(SUM(CASE WHEN status = 'COMPLETED' THEN 1 ELSE 0 END), 0) AS completedOrders,
        COALESCE(SUM(CASE WHEN status = 'CANCELLED' THEN 1 ELSE 0 END), 0) AS cancelledOrders,
        COALESCE(SUM(CASE WHEN status = 'COMPLETED' THEN total_amount ELSE 0 END), 0) AS revenue
      FROM orders
    `);
    res.json({
      totalProducts: Number(productStats.totalProducts),
      totalUnits: Number(productStats.totalUnits),
      inventoryValue: Number(productStats.inventoryValue),
      outOfStockCount: Number(productStats.outOfStockCount),
      lowStockCount: Number(productStats.lowStockCount),
      totalOrders: Number(orderStats.totalOrders),
      completedOrders: Number(orderStats.completedOrders),
      cancelledOrders: Number(orderStats.cancelledOrders),
      revenue: Number(orderStats.revenue),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 0d. Inventory Analytics by Category & Stock Health
app.get('/api/analytics', async (req, res) => {
  try {
    const [categories] = await pool.execute(`
      SELECT
        category,
        COUNT(*) AS skuCount,
        COALESCE(SUM(stock_qty), 0) AS totalUnits,
        COALESCE(SUM(price * stock_qty), 0) AS inventoryValue,
        COALESCE(SUM(CASE WHEN stock_qty <= reorder_level THEN 1 ELSE 0 END), 0) AS lowStockCount
      FROM products
      GROUP BY category
      ORDER BY inventoryValue DESC
    `);

    const [[health]] = await pool.execute(`
      SELECT
        COALESCE(SUM(CASE WHEN stock_qty > reorder_level THEN 1 ELSE 0 END), 0) AS inStock,
        COALESCE(SUM(CASE WHEN stock_qty > 0 AND stock_qty <= reorder_level THEN 1 ELSE 0 END), 0) AS lowStock,
        COALESCE(SUM(CASE WHEN stock_qty = 0 THEN 1 ELSE 0 END), 0) AS outOfStock
      FROM products
    `);

    const [topSellers] = await pool.execute(`
      SELECT
        p.id,
        p.sku,
        p.name,
        p.category,
        COALESCE(SUM(oi.quantity), 0) AS unitsSold,
        COALESCE(SUM(oi.quantity * oi.unit_price), 0) AS grossSales
      FROM order_items oi
      INNER JOIN orders o ON oi.order_id = o.id AND o.status = 'COMPLETED'
      INNER JOIN products p ON oi.product_id = p.id
      GROUP BY p.id, p.sku, p.name, p.category
      ORDER BY grossSales DESC
      LIMIT 5
    `);

    res.json({
      categories: categories.map((c) => ({
        category: c.category,
        skuCount: Number(c.skuCount),
        totalUnits: Number(c.totalUnits),
        inventoryValue: Number(c.inventoryValue),
        lowStockCount: Number(c.lowStockCount),
      })),
      health: {
        inStock: Number(health.inStock),
        lowStock: Number(health.lowStock),
        outOfStock: Number(health.outOfStock),
      },
      topSellers: topSellers.map((t) => ({
        id: t.id,
        sku: t.sku,
        name: t.name,
        category: t.category,
        unitsSold: Number(t.unitsSold),
        grossSales: Number(t.grossSales),
      })),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PRODUCT_SORT_MAP = {
  name_asc: 'name ASC',
  price_asc: 'price ASC, name ASC',
  price_desc: 'price DESC, name ASC',
  stock_asc: 'stock_qty ASC, name ASC',
};

// 1. Live Product Search, Category Filter, Low-Stock Filter & Sort
app.get('/api/products', async (req, res) => {
  try {
    const { search = '', category = '', sort = 'name_asc', lowStock = '' } = req.query;

    let sql = 'SELECT * FROM products WHERE (name LIKE ? OR sku LIKE ?)';
    const params = [`%${search}%`, `%${search}%`];

    if (category) {
      sql += ' AND category = ?';
      params.push(category);
    }

    if (lowStock === 'true' || lowStock === '1') {
      sql += ' AND stock_qty <= reorder_level';
    }

    const orderBy = PRODUCT_SORT_MAP[sort] || PRODUCT_SORT_MAP.name_asc;
    sql += ` ORDER BY ${orderBy}`;

    const [rows] = await pool.execute(sql, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 1b. Create Product
app.post('/api/products', async (req, res) => {
  try {
    const sku = String(req.body.sku || '').trim().toUpperCase();
    const name = String(req.body.name || '').trim();
    const category = String(req.body.category || '').trim();
    const price = Number(req.body.price);
    const stockQty = parseInt(req.body.stock_qty, 10);
    const reorderLevel = parseInt(req.body.reorder_level ?? 5, 10);

    if (!sku || !name || !category) {
      return res.status(400).json({ error: 'SKU, product name, and category are required.' });
    }
    if (!Number.isFinite(price) || price < 0) {
      return res.status(400).json({ error: 'Price must be a non-negative number.' });
    }
    if (!Number.isInteger(stockQty) || stockQty < 0) {
      return res.status(400).json({ error: 'Stock quantity must be a non-negative integer.' });
    }
    if (!Number.isInteger(reorderLevel) || reorderLevel < 0) {
      return res.status(400).json({ error: 'Reorder level must be a non-negative integer.' });
    }

    const [result] = await pool.execute(
      `INSERT INTO products (sku, name, category, price, stock_qty, reorder_level)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [sku, name, category, price.toFixed(2), stockQty, reorderLevel]
    );

    const [[created]] = await pool.execute('SELECT * FROM products WHERE id = ?', [
      result.insertId,
    ]);
    res.status(201).json(created);
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'A product with that SKU already exists.' });
    }
    res.status(500).json({ error: err.message });
  }
});

// 1c. Update Product
app.put('/api/products/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (!id) return res.status(400).json({ error: 'Invalid product ID.' });

    const sku = String(req.body.sku || '').trim().toUpperCase();
    const name = String(req.body.name || '').trim();
    const category = String(req.body.category || '').trim();
    const price = Number(req.body.price);
    const stockQty = parseInt(req.body.stock_qty, 10);
    const reorderLevel = parseInt(req.body.reorder_level ?? 5, 10);

    if (!sku || !name || !category) {
      return res.status(400).json({ error: 'SKU, product name, and category are required.' });
    }
    if (!Number.isFinite(price) || price < 0) {
      return res.status(400).json({ error: 'Price must be a non-negative number.' });
    }
    if (!Number.isInteger(stockQty) || stockQty < 0) {
      return res.status(400).json({ error: 'Stock quantity must be a non-negative integer.' });
    }
    if (!Number.isInteger(reorderLevel) || reorderLevel < 0) {
      return res.status(400).json({ error: 'Reorder level must be a non-negative integer.' });
    }

    const [result] = await pool.execute(
      `UPDATE products
       SET sku = ?, name = ?, category = ?, price = ?, stock_qty = ?, reorder_level = ?
       WHERE id = ?`,
      [sku, name, category, price.toFixed(2), stockQty, reorderLevel, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    const [[updated]] = await pool.execute('SELECT * FROM products WHERE id = ?', [id]);
    res.json(updated);
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Another product already uses that SKU.' });
    }
    res.status(500).json({ error: err.message });
  }
});

// 1d. Quick Restock / Stock Adjustment
app.patch('/api/products/:id/stock', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!id) return res.status(400).json({ error: 'Invalid product ID.' });

  const hasDelta = req.body.delta !== undefined;
  const delta = parseInt(req.body.delta, 10);
  const absolute = parseInt(req.body.stock_qty, 10);

  if (hasDelta && (!Number.isInteger(delta) || delta === 0)) {
    return res.status(400).json({ error: 'Stock adjustment delta must be a non-zero integer.' });
  }
  if (!hasDelta && (!Number.isInteger(absolute) || absolute < 0)) {
    return res.status(400).json({ error: 'Stock quantity must be a non-negative integer.' });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [[product]] = await conn.execute(
      'SELECT id, name, stock_qty FROM products WHERE id = ? FOR UPDATE',
      [id]
    );
    if (!product) {
      await conn.rollback();
      return res.status(404).json({ error: 'Product not found.' });
    }

    const nextQty = hasDelta ? Number(product.stock_qty) + delta : absolute;
    if (nextQty < 0) {
      await conn.rollback();
      return res.status(400).json({ error: 'Stock quantity cannot drop below zero.' });
    }

    await conn.execute('UPDATE products SET stock_qty = ? WHERE id = ?', [nextQty, id]);
    await conn.commit();

    const [[updated]] = await conn.execute('SELECT * FROM products WHERE id = ?', [id]);
    res.json(updated);
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
});

// 1e. Delete Product (safe check against order_items FK)
app.delete('/api/products/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (!id) return res.status(400).json({ error: 'Invalid product ID.' });

    const [result] = await pool.execute('DELETE FROM products WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Product not found.' });
    }
    res.json({ message: 'Product deleted.', id });
  } catch (err) {
    if (err.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(409).json({
        error: 'Cannot delete a product that appears in past orders. Set its stock to 0 instead.',
      });
    }
    res.status(500).json({ error: err.message });
  }
});

// 2. Low-Stock Alerts (stock at or below reorder threshold)
app.get('/api/alerts/low-stock', async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT id, sku, name, stock_qty, reorder_level
      FROM products
      WHERE stock_qty <= reorder_level
      ORDER BY stock_qty ASC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
// 3. Create Order (ACID Transaction + Row Locking)
app.post('/api/orders', async (req, res) => {
  const { customerName = '', customerPhone = '', items = [] } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Cart cannot be empty.' });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // 1. Resolve customer (default to Walk-in Customer id = 1 if blank)
    let customerId = 1;
    if (customerName.trim()) {
      const [custRes] = await conn.execute(
        'INSERT INTO customers (name, phone) VALUES (?, ?)',
        [customerName.trim(), customerPhone.trim() || null]
      );
      customerId = custRes.insertId;
    }

    let serverTotal = 0;
    const verifiedItems = [];

    // 2. Lock each product row & verify stock
    for (const item of items) {
      const qty = parseInt(item.quantity, 10);
      if (!qty || qty <= 0) {
        throw new Error('Quantity must be a positive number.');
      }

      const [[product]] = await conn.execute(
        'SELECT id, name, price, stock_qty FROM products WHERE id = ? FOR UPDATE',
        [item.productId]
      );

      if (!product) {
        throw new Error(`Product ID ${item.productId} not found.`);
      }
      if (product.stock_qty < qty) {
        throw new Error(
          `Insufficient stock for "${product.name}" (Available: ${product.stock_qty})`
        );
      }

      serverTotal += Number(product.price) * qty;
      verifiedItems.push({
        productId: product.id,
        qty,
        unitPrice: product.price
      });
    }

    // 3. Create Order Header
    const [orderRes] = await conn.execute(
      'INSERT INTO orders (customer_id, total_amount) VALUES (?, ?)',
      [customerId, serverTotal.toFixed(2)]
    );
    const orderId = orderRes.insertId;

    // 4. Insert Junction Rows & Deduct Stock
    for (const v of verifiedItems) {
      await conn.execute(
        'INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES (?, ?, ?, ?)',
        [orderId, v.productId, v.qty, v.unitPrice]
      );
      await conn.execute(
        'UPDATE products SET stock_qty = stock_qty - ? WHERE id = ?',
        [v.qty, v.productId]
      );
    }

    // 5. Commit all changes atomically
    await conn.commit();
    res.status(201).json({
      message: 'Order completed',
      orderId,
      totalAmount: serverTotal.toFixed(2)
    });
  } catch (err) {
    // Undo every change if anything above threw an error
    await conn.rollback();
    res.status(400).json({ error: err.message });
  } finally {
    // Always return connection to the pool
    conn.release();
  }
});
// 4. Recent Orders List (2-Table INNER JOIN with optional status/search/limit)
app.get('/api/orders', async (req, res) => {
  try {
    const { status = '', search = '' } = req.query;
    const rawLimit = parseInt(req.query.limit, 10);
    const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(rawLimit, 1), 50) : 15;

    let sql = `
      SELECT
        o.id,
        c.name AS customer_name,
        o.total_amount,
        o.status,
        o.created_at
      FROM orders o
      INNER JOIN customers c ON o.customer_id = c.id
      WHERE 1=1
    `;
    const params = [];

    if (status === 'COMPLETED' || status === 'CANCELLED') {
      sql += ' AND o.status = ?';
      params.push(status);
    }

    if (search.trim()) {
      const q = search.trim().replace(/^#/, '');
      sql += ' AND (c.name LIKE ? OR CAST(o.id AS CHAR) LIKE ?)';
      params.push(`%${search.trim()}%`, `%${q}%`);
    }

    sql += ` ORDER BY o.id DESC LIMIT ${limit}`;

    const [rows] = await pool.execute(sql, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
// 5. Full Invoice Generation (4-Table INNER JOIN)
app.get('/api/orders/:id/invoice', async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT
        o.id AS order_id,
        o.total_amount,
        o.status,
        o.created_at,
        c.name AS customer_name,
        c.phone AS customer_phone,
        p.sku,
        p.name AS product_name,
        oi.quantity,
        oi.unit_price,
        (oi.quantity * oi.unit_price) AS line_total
      FROM orders o
      INNER JOIN customers c ON o.customer_id = c.id
      INNER JOIN order_items oi ON o.id = oi.order_id
      INNER JOIN products p ON oi.product_id = p.id
      WHERE o.id = ?
    `, [req.params.id]);

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Invoice not found.' });
    }

    // Reshape flat SQL rows into one clean invoice object
    res.json({
      orderId: rows[0].order_id,
      date: rows[0].created_at,
      status: rows[0].status,
      customerName: rows[0].customer_name,
      customerPhone: rows[0].customer_phone,
      totalAmount: rows[0].total_amount,
      items: rows.map(row => ({
        sku: row.sku,
        name: row.product_name,
        quantity: row.quantity,
        unitPrice: row.unit_price,
        lineTotal: row.line_total
      }))
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
// 6. Cancel Order (Reverse ACID Transaction: Restore Stock + Mark Cancelled)
app.post('/api/orders/:id/cancel', async (req, res) => {
  const orderId = parseInt(req.params.id, 10);
  if (!orderId) {
    return res.status(400).json({ error: 'Invalid order ID.' });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // 1. Lock the order row so concurrent requests cannot cancel it twice
    const [[order]] = await conn.execute(
      'SELECT id, status FROM orders WHERE id = ? FOR UPDATE',
      [orderId]
    );

    if (!order) {
      throw new Error(`Order #${orderId} not found.`);
    }
    if (order.status === 'CANCELLED') {
      throw new Error(`Order #${orderId} is already cancelled.`);
    }

    // 2. Fetch purchased items in consistent product_id order (avoids deadlocks)
    const [items] = await conn.execute(
      'SELECT product_id, quantity FROM order_items WHERE order_id = ? ORDER BY product_id ASC',
      [orderId]
    );

    // 3. Restore stock for each item
    for (const item of items) {
      await conn.execute(
        'UPDATE products SET stock_qty = stock_qty + ? WHERE id = ?',
        [item.quantity, item.product_id]
      );
    }

    // 4. Mark order as CANCELLED
    await conn.execute(
      "UPDATE orders SET status = 'CANCELLED' WHERE id = ?",
      [orderId]
    );

    await conn.commit();
    res.json({ message: `Order #${orderId} cancelled`, orderId, status: 'CANCELLED' });
  } catch (err) {
    await conn.rollback();
    res.status(400).json({ error: err.message });
  } finally {
    conn.release();
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
});