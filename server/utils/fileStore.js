const fs = require('fs/promises');
const path = require('path');

async function readJson(filePath, fallback = []) {
  try {
    const data = await fs.readFile(filePath, 'utf8');
    if (!data.trim()) return fallback;
    return JSON.parse(data);
  } catch (err) {
    if (err.code === 'ENOENT') return fallback;
    throw err;
  }
}

async function writeJson(filePath, data) {
  const dir = path.dirname(filePath);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf8');
}

module.exports = { readJson, writeJson };
