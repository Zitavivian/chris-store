
const express = require('express');
const cors = require('cors');
const path = require('path');

require('dotenv').config({
  path: path.join(__dirname, '.env')
});

const db = require('./config/db');
const productRoutes = require('./routes/productRoutes');
const authRoutes = require('./routes/authRoutes');
const orderRoutes = require('./routes/orderRoutes');

const app = express();

app.use(cors());
app.use(express.json());

// Home route
app.get('/', (req, res) => {
  res.send('CHRIS-STORE Backend is running!');
});

// API welcome route
app.get('/api', (req, res) => {
  res.json({
    message: 'Welcome to CHRIS-STORE API'
  });
});

// Database connection test
app.get('/api/database', (req, res) => {
  db.query('SELECT 1', (err) => {
    if (err) {
      return res.status(500).json({
        message: 'Database connection error'
      });
    }

    res.json({
      message: 'CHRIS-STORE database is connected!'
    });
  });
});

// Product routes
app.use('/api/products', productRoutes);

// Authentication routes
app.use('/api/auth', authRoutes);

// Order routes
app.use('/api/orders', orderRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`CHRIS-STORE server is running on port ${PORT}`);
});
