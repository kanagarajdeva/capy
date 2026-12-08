const express = require('express');
const path = require('path');
const db = require('./database.js');
const nodemailer = require('nodemailer');

const app = express();
const PORT = 3000;

// PASTE YOUR ETHEREAL CREDENTIALS HERE
const EMAIL_USER = 'joaquin.farrell@ethereal.email';
const EMAIL_PASS = '5nsrQGnEeAjQHNY8E3';

const transporter = nodemailer.createTransport({
  host: 'smtp.ethereal.email',
  port: 587,
  auth: {
    user: EMAIL_USER,
    pass: EMAIL_PASS
  }
});

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Create invoice
app.post('/api/invoices', (req, res) => {
  const { client_email, client_name, amount, due_date } = req.body;
  if (!client_email || !client_name || !amount || !due_date) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  db.add({ client_email, client_name, amount, due_date });
  res.status(201).json({ message: 'Success' });
});

// Get invoices
app.get('/api/invoices', (req, res) => {
  res.json(db.read().reverse());
});

// Send Email
app.post('/api/send-email', async (req, res) => {
  const { client_email, subject, body } = req.body;

  if (!client_email || !subject || !body) {
    return res.status(400).json({ error: 'Missing required email fields' });
  }

  try {
    const info = await transporter.sendMail({
      from: '"Capy" <capy@ethereal.email>',
      to: client_email,
      subject: subject,
      text: body,
    });

    console.log("Email sent! Preview URL: %s", nodemailer.getTestMessageUrl(info));
    res.status(200).json({ success: true, previewUrl: nodemailer.getTestMessageUrl(info) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to send email' });
  }
});

app.listen(PORT, () => console.log(`🚀 Capy. running on http://localhost:${PORT}`));
