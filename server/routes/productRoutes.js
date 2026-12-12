
const express = require('express');
const router = express.Router();

const db = require('../config/db');
const {
  authenticateToken,
  requireAdmin
} = require('../middleware/authMiddleware');

// GET all products - public access
router.get('/', (req, res) => {
  db.query('SELECT * FROM products ORDER BY id DESC', (err, results) => {
    if (err) {
      return res.status(500).json({
        message: 'Unable to fetch products'
      });
    }

    res.json(results);
  });
});

// GET one product - public access
router.get('/:id', (req, res) => {
  const { id } = req.params;

  db.query('SELECT * FROM products WHERE id = ?', [id], (err, results) => {
    if (err) {
      return res.status(500).json({
        message: 'Unable to fetch product'
      });
    }

    if (results.length === 0) {
      return res.status(404).json({
        message: 'Product not found'
      });
    }

    res.json(results[0]);
  });
});

// ADD a product - admin only
router.post('/', authenticateToken, requireAdmin, (req, res) => {
  const { name, description, price, category, image, stock } = req.body;

  if (!name || price === undefined || !category) {
    return res.status(400).json({
      message: 'Name, price and category are required'
    });
  }

  if (!['handbag', 'shoe'].includes(category)) {
    return res.status(400).json({
      message: 'Category must be handbag or shoe'
    });
  }

  const sql = `
    INSERT INTO products (name, description, price, category, image, stock)
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  db.query(
    sql,
    [name, description || null, price, category, image || null, stock ?? 0],
    (err, result) => {
      if (err) {
        return res.status(500).json({
          message: 'Unable to add product'
        });
      }

      res.status(201).json({
        message: 'Product added successfully',
        productId: result.insertId
      });
    }
  );
});

// UPDATE a product - admin only
router.put('/:id', authenticateToken, requireAdmin, (req, res) => {
  const { id } = req.params;
  const { name, description, price, category, image, stock } = req.body;

  if (!name || price === undefined || !category) {
    return res.status(400).json({
      message: 'Name, price and category are required'
    });
  }

  if (!['handbag', 'shoe'].includes(category)) {
    return res.status(400).json({
      message: 'Category must be handbag or shoe'
    });
  }

  const sql = `
    UPDATE products
    SET name = ?, description = ?, price = ?, category = ?, image = ?, stock = ?
    WHERE id = ?
  `;

  db.query(
    sql,
    [name, description || null, price, category, image || null, stock ?? 0, id],
    (err, result) => {
      if (err) {
        return res.status(500).json({
          message: 'Unable to update product'
        });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({
          message: 'Product not found'
        });
      }

      res.json({
        message: 'Product updated successfully'
      });
    }
  );
});

// DELETE a product - admin only
router.delete('/:id', authenticateToken, requireAdmin, (req, res) => {
  const { id } = req.params;

  db.query('DELETE FROM products WHERE id = ?', [id], (err, result) => {
    if (err) {
      return res.status(500).json({
        message: 'Unable to delete product'
      });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: 'Product not found'
      });
    }

    res.json({
      message: 'Product deleted successfully'
    });
  });
});

module.exports = router;
