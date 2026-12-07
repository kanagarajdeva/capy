require('dotenv').config();
const express = require('express');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

const app = express();
const PORT = process.env.PORT || 3000;

// Check if variables exist
if (!process.env.SUPABASE_URL || !process.env.SUPABASE_KEY) {
  console.error("❌ MISSING ENVIRONMENT VARIABLES");
}

const supabase = createClient(
  process.env.SUPABASE_URL || '',
  process.env.SUPABASE_KEY || ''
);

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.post('/api/invoices', async (req, res) => {
  const { client_email, client_name, amount, due_date } = req.body;

  if (!client_email || !client_name || !amount || !due_date) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  const { data, error } = await supabase
    .from('invoices')
    .insert([{ client_email, client_name, amount, due_date }])
    .select();

  if (error) {
    console.error("Supabase Error:", error); // THIS WILL PRINT TO VERCEL LOGS
    return res.status(500).json({ error: error.message });
  }
  
  res.status(201).json({ message: 'Invoice created successfully!', invoice: data[0] });
});

app.get('/api/invoices', async (req, res) => {
  const { data, error } = await supabase
    .from('invoices')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error("Supabase Error:", error); // THIS WILL PRINT TO VERCEL LOGS
    return res.status(500).json({ error: error.message });
  }
  
  res.json(data);
});

app.listen(PORT, () => {
  console.log(`🚀 Capy. running on http://localhost:${PORT}`);
});
