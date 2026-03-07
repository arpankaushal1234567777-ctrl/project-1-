const path = require('path');
const { readJson, writeJson } = require('../utils/fileStore');

const paymentsPath = path.join(__dirname, '..', '..', 'payments.json');

async function getPayments(req, res, next) {
  try {
    const payments = await readJson(paymentsPath, []);
    res.json({ success: true, data: payments });
  } catch (err) {
    next(err);
  }
}

async function createPayment(req, res, next) {
  try {
    const { rollno, amount, method, items } = req.body || {};
    if (!rollno || !(amount > 0) || !method) {
      return res.status(400).json({ success: false, message: 'Missing payment details.' });
    }
    const payments = await readJson(paymentsPath, []);
    const newPayment = {
      id: Date.now().toString(),
      rollno,
      amount,
      method,
      items: Array.isArray(items) ? items : [],
      status: 'Paid',
      createdAt: new Date().toISOString()
    };
    payments.push(newPayment);
    await writeJson(paymentsPath, payments);
    res.status(201).json({ success: true, data: newPayment });
  } catch (err) {
    next(err);
  }
}

module.exports = { getPayments, createPayment };
