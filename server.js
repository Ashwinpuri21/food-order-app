const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '1234',
  database: 'food_app',
  allowPublicKeyRetrieval: true,
  waitForConnections: true,
  connectionLimit: 10
});

// Health check
app.get('/', (req, res) => {
  res.json({ status: 'OK', message: 'Food app backend running' });
});

// Order save karne ka route
app.post('/api/orders', async (req, res) => {
  const { name, order, price, pincode } = req.body;

  if (!name || !order || price === undefined || !pincode) {
    return res.status(400).json({
      error: 'name, order, price, aur pincode zaroori hain'
    });
  }

  try {
    const [result] = await pool.execute(
      'INSERT INTO orders (name, order_items, price, pincode) VALUES (?, ?, ?, ?)',
      [
        String(name).trim(),
        String(order).trim(),
        Number(price),
        String(pincode).trim()
      ]
    );

    res.status(201).json({
      message: 'Order saved',
      orderId: result.insertId
    });
  } catch (err) {
    console.error('MySQL insert error:', err);
    res.status(500).json({
      error: 'Database error',
      code: err.code,
      details: err.sqlMessage || err.message
    });
  }
});

// Saved orders dekhne ka route
app.get('/api/orders', async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM orders ORDER BY id DESC');
    res.json(rows);
  } catch (err) {
    console.error('MySQL fetch error:', err);
    res.status(500).json({
      error: 'Database error',
      code: err.code,
      details: err.sqlMessage || err.message
    });
  }
});

app.listen(3000, () => {
  console.log('Server running on http://localhost:3000');
});