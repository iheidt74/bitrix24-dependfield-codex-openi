async function loadRules() {
  const res = await fetch('/api/rules');
  const data = await res.json();
  const container = document.getElementById('rules');

  container.innerHTML = '';
  data.rules.forEach((rule) => {
    const div = document.createElement('div');
    div.className = 'rule';

    div.innerHTML = `
      <strong>${rule.entityType}</strong><br>
      Wenn <code>${rule.when.fieldCode}</code> ${rule.when.operator} <code>${rule.when.value}</code><br>
      Dann <code>${rule.then.action}</code> auf <code>${rule.then.fieldCode}</code><br>
      <button data-id="${rule.id}">Löschen</button>
    `;

    div.querySelector('button').addEventListener('click', async () => {
      await fetch(`/api/rules/${rule.id}`, { method: 'DELETE' });
      await loadRules();
    });

    container.appendChild(div);
  });
}

document.getElementById('rule-form').addEventListener('submit', async (event) => {
  event.preventDefault();

  const payload = {
    entityType: document.getElementById('entityType').value,
    when: {
      fieldCode: document.getElementById('whenField').value.trim(),
      operator: document.getElementById('operator').value,
      value: document.getElementById('whenValue').value.trim()
    },
    then: {
      action: document.getElementById('thenAction').value,
      fieldCode: document.getElementById('thenField').value.trim()
    }
  };

  await fetch('/api/rules', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  event.target.reset();
  await loadRules();
});

loadRules();
