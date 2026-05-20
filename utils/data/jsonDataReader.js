// utils/data/jsonDataReader.js
const fs = require('fs');
const path = require('path');

function ensureDir(dir) { if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true }); }

function writeJsonToTemp(fileName, data) {
  const tempRoot = path.resolve(__dirname, '../../temp');
  ensureDir(tempRoot);
  const filePath = path.join(tempRoot, fileName);
  ensureDir(path.dirname(filePath));
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

function readJsonValue(filePath, key) {
  try {
    const absPath = path.resolve(filePath);
    const data = JSON.parse(fs.readFileSync(absPath, 'utf-8'));
    return data[key];
  } catch { return undefined; }
}

function readJsonFile(filePath) {
  try { return JSON.parse(fs.readFileSync(path.resolve(filePath), 'utf-8')); } catch { return {}; }
}

function readJsonFromTemp(fileName) {
  try {
    const tempRoot = path.resolve(__dirname, '../../temp');
    const filePath = path.join(tempRoot, fileName);
    if (!fs.existsSync(filePath)) return null;
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  } catch { return null; }
}

module.exports = { writeJsonToTemp, readJsonValue, readJsonFile, readJsonFromTemp };