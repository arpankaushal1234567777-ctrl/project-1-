const path = require('path');
const { readJson } = require('../utils/fileStore');

const accommodationsPath = path.join(__dirname, '..', '..', 'accommodations.json');

async function getAccommodation(req, res, next) {
  try {
    const { rollno } = req.params;
    const accommodations = await readJson(accommodationsPath, {});
    const data = accommodations[String(rollno)];
    if (!data) {
      return res.status(404).json({ success: false, message: 'Accommodation not found.' });
    }
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

module.exports = { getAccommodation };
