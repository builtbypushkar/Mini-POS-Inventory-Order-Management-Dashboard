const express = require('express');
const cors = require('cors');
require('dotenv').config();
const pool = require('./db');

const app = express();
app.use(cors());         // Allows React (port 5173) to call this API
app.use(express.json()); // Parses incoming JSON request bodies

// 1. Live Product Search & Category Filter
app.get('/api/products', async (req, res) => {
  try {
    const { search = '', category = '' } = req.query;

    let sql = 'SELECT * FROM products WHERE (name LIKE ? OR sku LIKE ?)';
    const params = [`%${search}%`, `%${search}%`];

    if (category) {
      sql += ' AND category = ?';
      params.push(category);
    }

    sql += ' ORDER BY name ASC';

    const [rows] = await pool.execute(sql, params);
    res.json(rows);
  } catch (err) {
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
// 4. Recent Orders List (2-Table INNER JOIN)
app.get('/api/orders', async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT
        o.id,
        c.name AS customer_name,
        o.total_amount,
        o.status,
        o.created_at
      FROM orders o
      INNER JOIN customers c ON o.customer_id = c.id
      ORDER BY o.id DESC
      LIMIT 10
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.use(
  cors({
    origin: ['https://mini-pos-rust.vercel.app'],
  })
);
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