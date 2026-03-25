/* global BX24 */

async function evaluateRules(entityType, values) {
  const response = await fetch('/api/evaluate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ entityType, currentValues: values })
  });

  return response.json();
}

function readCurrentValues() {
  const values = {};
  document.querySelectorAll('[name]').forEach((input) => {
    if (input.type === 'select-multiple') {
      values[input.name] = Array.from(input.selectedOptions).map((option) => option.value);
    } else {
      values[input.name] = input.value;
    }
  });
  return values;
}

function applyEffect(effect) {
  const target = document.querySelector(`[name="${effect.targetFieldCode}"]`);
  if (!target) {
    return;
  }

  const row = target.closest('.crm-entity-widget-content-block') || target.parentElement;

  if (effect.action === 'show' && row) {
    row.style.display = '';
  }

  if (effect.action === 'hide' && row) {
    row.style.display = 'none';
  }

  if (effect.action === 'set_required') {
    target.required = true;
  }
}

async function refreshRules() {
  const entityType = window.DEPFIELDS_ENTITY_TYPE || 'deal';
  const values = readCurrentValues();
  const { effects } = await evaluateRules(entityType, values);

  effects.forEach(applyEffect);
}

function bootstrap() {
  document.addEventListener('change', () => {
    refreshRules().catch((error) => console.error(error));
  });

  refreshRules().catch((error) => console.error(error));
}

if (window.BX24) {
  BX24.init(bootstrap);
} else {
  bootstrap();
}
