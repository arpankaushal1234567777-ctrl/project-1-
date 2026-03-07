const path = require('path');
const { readJson } = require('../utils/fileStore');

const studentsPath = path.join(__dirname, '..', '..', 'students.json');

async function getStudents(req, res, next) {
  try {
    const students = await readJson(studentsPath, []);
    res.json({ success: true, data: students });
  } catch (err) {
    next(err);
  }
}

module.exports = { getStudents };
