const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const dataFile = path.join(__dirname, '..', 'data', 'rules.json');

function ensureStore() {
  if (!fs.existsSync(path.dirname(dataFile))) {
    fs.mkdirSync(path.dirname(dataFile), { recursive: true });
  }

  if (!fs.existsSync(dataFile)) {
    fs.writeFileSync(dataFile, JSON.stringify({ rules: [] }, null, 2));
  }
}

function loadRules() {
  ensureStore();
  const raw = fs.readFileSync(dataFile, 'utf-8');
  const parsed = JSON.parse(raw);
  return parsed.rules || [];
}

function saveRules(rules) {
  ensureStore();
  fs.writeFileSync(dataFile, JSON.stringify({ rules }, null, 2));
}

function createRule(input) {
  const rule = {
    id: uuidv4(),
    enabled: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...input
  };

  const rules = loadRules();
  rules.push(rule);
  saveRules(rules);
  return rule;
}

function updateRule(id, patch) {
  const rules = loadRules();
  const index = rules.findIndex((r) => r.id === id);

  if (index < 0) {
    return null;
  }

  rules[index] = {
    ...rules[index],
    ...patch,
    id,
    updatedAt: new Date().toISOString()
  };

  saveRules(rules);
  return rules[index];
}

function deleteRule(id) {
  const rules = loadRules();
  const next = rules.filter((r) => r.id !== id);
  if (next.length === rules.length) {
    return false;
  }

  saveRules(next);
  return true;
}

module.exports = {
  loadRules,
  createRule,
  updateRule,
  deleteRule
};
