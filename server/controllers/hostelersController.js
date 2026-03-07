const path = require('path');
const { readJson, writeJson } = require('../utils/fileStore');

const hostelersPath = path.join(__dirname, '..', '..', 'Hostlers.json');

function normalizeHosteler(hosteler) {
  return {
    ...hosteler,
    lostItems: Array.isArray(hosteler.lostItems) ? hosteler.lostItems : [],
    foundItems: Array.isArray(hosteler.foundItems) ? hosteler.foundItems : []
  };
}

async function getHostelers(req, res, next) {
  try {
    const { rollno, dob } = req.query;
    let hostelers = await readJson(hostelersPath, []);
    hostelers = hostelers.map(normalizeHosteler);

    if (rollno || dob) {
      hostelers = hostelers.filter(h => {
        if (rollno && String(h.rollno) !== String(rollno)) return false;
        if (dob && String(h.dob) !== String(dob)) return false;
        return true;
      });
    }

    res.json({ success: true, data: hostelers });
  } catch (err) {
    next(err);
  }
}

async function createHosteler(req, res, next) {
  try {
    const { name, rollno, dob, year, accommodation, habits, assignedHostel } = req.body || {};
    if (!name || !rollno || !dob) {
      return res.status(400).json({ success: false, message: 'Missing required student data.' });
    }

    const hostelers = (await readJson(hostelersPath, [])).map(normalizeHosteler);
    const duplicate = hostelers.find(h => String(h.rollno) === String(rollno));
    if (duplicate) {
      return res.status(409).json({ success: false, message: 'Student with this enrollment number is already registered.' });
    }

    const newHosteler = normalizeHosteler({
      name,
      rollno,
      dob,
      year,
      accommodation,
      habits: Array.isArray(habits) ? habits : [],
      assignedHostel
    });

    hostelers.push(newHosteler);
    await writeJson(hostelersPath, hostelers);

    res.status(201).json({ success: true, data: newHosteler, message: 'Student registered successfully.' });
  } catch (err) {
    next(err);
  }
}

async function getHosteler(req, res, next) {
  try {
    const { rollno } = req.params;
    const hostelers = (await readJson(hostelersPath, [])).map(normalizeHosteler);
    const hosteler = hostelers.find(h => String(h.rollno) === String(rollno));
    if (!hosteler) return res.status(404).json({ success: false, message: 'Hosteler not found.' });
    res.json({ success: true, data: hosteler });
  } catch (err) {
    next(err);
  }
}

async function addLostItem(req, res, next) {
  try {
    const { rollno } = req.params;
    const { name, description, date, location, contact } = req.body || {};
    if (!name || !description || !date || !location) {
      return res.status(400).json({ success: false, message: 'Missing required lost item details.' });
    }
    const hostelers = (await readJson(hostelersPath, [])).map(normalizeHosteler);
    const hosteler = hostelers.find(h => String(h.rollno) === String(rollno));
    if (!hosteler) return res.status(404).json({ success: false, message: 'Hosteler not found.' });

    const item = { name, description, date, location, contact: contact || '' };
    hosteler.lostItems.push(item);
    await writeJson(hostelersPath, hostelers);
    res.status(201).json({ success: true, data: item });
  } catch (err) {
    next(err);
  }
}

async function addFoundItem(req, res, next) {
  try {
    const { rollno } = req.params;
    const { name, description, date, location, contact } = req.body || {};
    if (!name || !description || !date || !location) {
      return res.status(400).json({ success: false, message: 'Missing required found item details.' });
    }
    const hostelers = (await readJson(hostelersPath, [])).map(normalizeHosteler);
    const hosteler = hostelers.find(h => String(h.rollno) === String(rollno));
    if (!hosteler) return res.status(404).json({ success: false, message: 'Hosteler not found.' });

    const item = { name, description, date, location, contact: contact || '' };
    hosteler.foundItems.push(item);
    await writeJson(hostelersPath, hostelers);
    res.status(201).json({ success: true, data: item });
  } catch (err) {
    next(err);
  }
}

async function getLostItems(req, res, next) {
  try {
    const { rollno } = req.params;
    const hostelers = (await readJson(hostelersPath, [])).map(normalizeHosteler);
    const hosteler = hostelers.find(h => String(h.rollno) === String(rollno));
    if (!hosteler) return res.status(404).json({ success: false, message: 'Hosteler not found.' });
    res.json({ success: true, data: hosteler.lostItems });
  } catch (err) {
    next(err);
  }
}

async function getFoundItems(req, res, next) {
  try {
    const { rollno } = req.params;
    const hostelers = (await readJson(hostelersPath, [])).map(normalizeHosteler);
    const hosteler = hostelers.find(h => String(h.rollno) === String(rollno));
    if (!hosteler) return res.status(404).json({ success: false, message: 'Hosteler not found.' });
    res.json({ success: true, data: hosteler.foundItems });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getHostelers,
  createHosteler,
  getHosteler,
  addLostItem,
  addFoundItem,
  getLostItems,
  getFoundItems
};
