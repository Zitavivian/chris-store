
const express = require('express');
const db = require('../config/db');
const {
  authenticateToken,
  requireAdmin
} = require('../middleware/authMiddleware');

const router = express.Router();

// ==========================================
// CUSTOMER: VIEW MY ORDERS
// ==========================================
router.get('/my-orders', authenticateToken, async (req, res) => {
  try {
    const [rows] = await db.promise().query(
      `SELECT
        o.id AS order_id,
        o.customer_name,
        o.customer_email,
        o.phone,
        o.address,
        o.state,
        o.total,
        o.status,
        o.created_at,
        oi.product_id,
        oi.product_name,
        oi.quantity,
        oi.price,
        oi.line_total
      FROM orders o
      LEFT JOIN order_items oi ON o.id = oi.order_id
      WHERE o.user_id = ?
      ORDER BY o.created_at DESC, o.id DESC`,
      [req.user.id]
    );

    const ordersMap = new Map();

    rows.forEach((row) => {
      if (!ordersMap.has(row.order_id)) {
        ordersMap.set(row.order_id, {
          order_id: row.order_id,
          customer_name: row.customer_name,
          customer_email: row.customer_email,
          phone: row.phone,
          address: row.address,
          state: row.state,
          total: Number(row.total),
          status: row.status,
          created_at: row.created_at,
          items: []
        });
      }

      if (row.product_id !== null) {
        ordersMap.get(row.order_id).items.push({
          product_id: row.product_id,
          product_name: row.product_name,
          quantity: row.quantity,
          price: Number(row.price),
          line_total: Number(row.line_total)
        });
      }
    });

    res.json({
      orders: Array.from(ordersMap.values())
    });

  } catch (error) {
    console.error('My orders error:', error.message);

    res.status(500).json({
      message: 'Unable to load your orders.'
    });
  }
});

// ==========================================
// ADMIN: VIEW ALL ORDERS
// ==========================================
router.get('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const [rows] = await db.promise().query(
      `SELECT
        o.id AS order_id,
        o.user_id,
        o.customer_name,
        o.customer_email,
        o.phone,
        o.address,
        o.state,
        o.total,
        o.status,
        o.created_at,
        oi.product_id,
        oi.product_name,
        oi.quantity,
        oi.price,
        oi.line_total
      FROM orders o
      LEFT JOIN order_items oi ON o.id = oi.order_id
      ORDER BY o.created_at DESC, o.id DESC`
    );

    const ordersMap = new Map();

    rows.forEach((row) => {
      if (!ordersMap.has(row.order_id)) {
        ordersMap.set(row.order_id, {
          order_id: row.order_id,
          user_id: row.user_id,
          customer_name: row.customer_name,
          customer_email: row.customer_email,
          phone: row.phone,
          address: row.address,
          state: row.state,
          total: Number(row.total),
          status: row.status,
          created_at: row.created_at,
          items: []
        });
      }

      if (row.product_id !== null) {
        ordersMap.get(row.order_id).items.push({
          product_id: row.product_id,
          product_name: row.product_name,
          quantity: row.quantity,
          price: Number(row.price),
          line_total: Number(row.line_total)
        });
      }
    });

    res.json({
      orders: Array.from(ordersMap.values())
    });

  } catch (error) {
    console.error('Admin orders error:', error.message);

    res.status(500).json({
      message: 'Unable to load orders.'
    });
  }
});

// ==========================================
// CUSTOMER: PLACE ORDER
// ==========================================
router.post('/', authenticateToken, async (req, res) => {
  const {
    customer_name,
    customer_email,
    phone,
    address,
    state,
    items
  } = req.body;

  if (
    !customer_name ||
    !customer_email ||
    !phone ||
    !address ||
    !state ||
    !Array.isArray(items) ||
    items.length === 0
  ) {
    return res.status(400).json({
      message: 'Please provide all checkout details and products.'
    });
  }

  const connection = db.promise();
  let transactionStarted = false;

  try {
    await connection.beginTransaction();
    transactionStarted = true;

    let total = 0;
    const orderItems = [];

    for (const item of items) {
      const productId = Number(item.product_id);
      const quantity = Number(item.quantity);

      if (
        !Number.isInteger(productId) ||
        !Number.isInteger(quantity) ||
        productId < 1 ||
        quantity < 1
      ) {
        throw new Error('Invalid product or quantity.');
      }

      const [products] = await connection.query(
        'SELECT id, name, price, stock FROM products WHERE id = ? FOR UPDATE',
        [productId]
      );

      if (products.length === 0) {
        throw new Error('A selected product could not be found.');
      }

      const product = products[0];

      if (Number(product.stock) < quantity) {
        throw new Error(`Not enough stock for ${product.name}.`);
      }

      const price = Number(product.price);
      const lineTotal = price * quantity;

      total += lineTotal;

      orderItems.push({
        product_id: product.id,
        product_name: product.name,
        quantity,
        price,
        line_total: lineTotal
      });
    }

    const [orderResult] = await connection.query(
      `INSERT INTO orders
      (user_id, customer_name, customer_email, phone, address, state, total, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'pending')`,
      [
        req.user.id,
        customer_name,
        customer_email,
        phone,
        address,
        state,
        total
      ]
    );

    const orderId = orderResult.insertId;

    for (const item of orderItems) {
      await connection.query(
        `INSERT INTO order_items
        (order_id, product_id, product_name, quantity, price, line_total)
        VALUES (?, ?, ?, ?, ?, ?)`,
        [
          orderId,
          item.product_id,
          item.product_name,
          item.quantity,
          item.price,
          item.line_total
        ]
      );

      await connection.query(
        'UPDATE products SET stock = stock - ? WHERE id = ?',
        [item.quantity, item.product_id]
      );
    }

    await connection.commit();
    transactionStarted = false;

    res.status(201).json({
      message: 'Your order has been placed successfully!',
      order_id: orderId,
      total
    });

  } catch (error) {
    if (transactionStarted) {
      await connection.rollback();
    }

    console.error('Order error:', error.message);

    res.status(400).json({
      message: error.message || 'Unable to place your order.'
    });
  }
});

// ==========================================
// ADMIN: UPDATE ORDER STATUS
// ==========================================
router.patch('/:id/status', authenticateToken, requireAdmin, async (req, res) => {
  const orderId = Number(req.params.id);
  const { status } = req.body;

  const allowedStatuses = [
    'pending',
    'processing',
    'shipped',
    'delivered',
    'cancelled'
  ];

  if (!Number.isInteger(orderId) || orderId < 1) {
    return res.status(400).json({
      message: 'Invalid order ID.'
    });
  }

  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({
      message: 'Invalid order status.'
    });
  }

  try {
    const [result] = await db.promise().query(
      'UPDATE orders SET status = ? WHERE id = ?',
      [status, orderId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: 'Order not found.'
      });
    }

    res.json({
      message: 'Order status updated successfully.',
      order_id: orderId,
      status
    });

  } catch (error) {
    console.error('Update order status error:', error.message);

    res.status(500).json({
      message: 'Unable to update order status.'
    });
  }
});

module.exports = router;
