const path = require('path');
const { readJson } = require('../utils/fileStore');

const messMenuPath = path.join(__dirname, '..', '..', 'mess_menu.json');

async function getMessMenu(req, res, next) {
  try {
    const menu = await readJson(messMenuPath, {});
    res.json({ success: true, data: menu });
  } catch (err) {
    next(err);
  }
}

module.exports = { getMessMenu };
