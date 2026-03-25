require('dotenv').config();

const express = require('express');
const path = require('path');
const {
  loadRules,
  createRule,
  updateRule,
  deleteRule
} = require('./rules-store');
const { fetchCrmFields } = require('./bitrix');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/rules', (_req, res) => {
  res.json({ rules: loadRules() });
});

app.post('/api/rules', (req, res) => {
  const rule = req.body;

  if (!rule.entityType || !rule.when || !rule.then) {
    return res.status(400).json({
      error: 'Validation failed. Required fields: entityType, when, then'
    });
  }

  const created = createRule(rule);
  return res.status(201).json(created);
});

app.put('/api/rules/:id', (req, res) => {
  const updated = updateRule(req.params.id, req.body);
  if (!updated) {
    return res.status(404).json({ error: 'Rule not found' });
  }

  return res.json(updated);
});

app.delete('/api/rules/:id', (req, res) => {
  const ok = deleteRule(req.params.id);
  if (!ok) {
    return res.status(404).json({ error: 'Rule not found' });
  }

  return res.status(204).send();
});

app.post('/api/fields', async (req, res) => {
  try {
    const { domain, authId, entityType } = req.body;
    const fields = await fetchCrmFields({ domain, authId, entityType });
    res.json({ fields });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.post('/api/evaluate', (req, res) => {
  const { entityType, currentValues } = req.body;

  const rules = loadRules().filter((rule) => rule.enabled && rule.entityType === entityType);

  const effects = [];

  rules.forEach((rule) => {
    const conditionValue = currentValues?.[rule.when.fieldCode];
    const expected = rule.when.value;
    const op = rule.when.operator || 'eq';

    let matches = false;
    if (op === 'eq') {
      matches = String(conditionValue || '') === String(expected || '');
    } else if (op === 'includes' && Array.isArray(conditionValue)) {
      matches = conditionValue.includes(expected);
    }

    if (matches) {
      effects.push({
        ruleId: rule.id,
        action: rule.then.action,
        targetFieldCode: rule.then.fieldCode,
        required: rule.then.action === 'set_required' ? true : undefined,
        visible: rule.then.action === 'show' ? true : rule.then.action === 'hide' ? false : undefined
      });
    }
  });

  res.json({ effects });
});

app.get('/install', (_req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'install.html'));
});

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Bitrix24 dependent-fields app running on http://localhost:${PORT}`);
});
