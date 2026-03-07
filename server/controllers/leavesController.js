const path = require('path');
const { readJson, writeJson } = require('../utils/fileStore');

const leavesPath = path.join(__dirname, '..', '..', 'leaves.json');

async function getLeaves(req, res, next) {
  try {
    const leaves = await readJson(leavesPath, []);
    res.json({ success: true, data: leaves });
  } catch (err) {
    next(err);
  }
}

async function createLeave(req, res, next) {
  try {
    const { rollno, leaveType, startDate, endDate, reason } = req.body || {};
    if (!rollno || !leaveType || !startDate || !endDate || !reason) {
      return res.status(400).json({ success: false, message: 'Missing leave details.' });
    }
    const leaves = await readJson(leavesPath, []);
    const newLeave = {
      id: Date.now().toString(),
      rollno,
      leaveType,
      startDate,
      endDate,
      reason,
      status: 'Pending',
      createdAt: new Date().toISOString()
    };
    leaves.push(newLeave);
    await writeJson(leavesPath, leaves);
    res.status(201).json({ success: true, data: newLeave });
  } catch (err) {
    next(err);
  }
}

module.exports = { getLeaves, createLeave };
