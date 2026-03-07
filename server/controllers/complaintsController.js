const path = require('path');
const { readJson, writeJson } = require('../utils/fileStore');

const complaintsPath = path.join(__dirname, '..', '..', 'complaints.json');

async function getComplaints(req, res, next) {
  try {
    const complaints = await readJson(complaintsPath, []);
    res.json({ success: true, data: complaints });
  } catch (err) {
    next(err);
  }
}

async function createComplaint(req, res, next) {
  try {
    const { rollno, subject, details } = req.body || {};
    if (!rollno || !subject || !details) {
      return res.status(400).json({ success: false, message: 'Missing complaint details.' });
    }
    const complaints = await readJson(complaintsPath, []);
    const newComplaint = {
      id: Date.now().toString(),
      rollno,
      subject,
      details,
      status: 'Pending',
      createdAt: new Date().toISOString()
    };
    complaints.push(newComplaint);
    await writeJson(complaintsPath, complaints);
    res.status(201).json({ success: true, data: newComplaint });
  } catch (err) {
    next(err);
  }
}

module.exports = { getComplaints, createComplaint };
