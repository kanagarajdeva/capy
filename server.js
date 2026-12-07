require('dotenv').config();
const express = require('express');
const path = require('path');
const db = require('./database.js');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware to parse JSON and serve static files (HTML/CSS)
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// API: Create a new invoice
app.post('/api/invoices', (req, res) => {
  const { client_email, client_name, amount, due_date } = req.body;

  if (!client_email || !client_name || !amount || !due_date) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  const query = `INSERT INTO invoices (client_email, client_name, amount, due_date) VALUES (?, ?, ?, ?)`;
  
  db.run(query, [client_email, client_name, amount, due_date], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.status(201).json({ 
      message: 'Invoice created successfully!', 
      invoiceId: this.lastID 
    });
  });
});

// API: Get all invoices
app.get('/api/invoices', (req, res) => {
  db.all(`SELECT * FROM invoices ORDER BY created_at DESC`, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Late Fee Enforcer running on http://localhost:${PORT}`);
});
