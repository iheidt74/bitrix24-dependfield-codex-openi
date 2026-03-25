const axios = require('axios');

async function callBitrix({ domain, authId, method, params = {} }) {
  const endpoint = `https://${domain}/rest/${method}.json`;
  const { data } = await axios.post(endpoint, {
    auth: authId,
    ...params
  });

  if (data.error) {
    throw new Error(`${data.error}: ${data.error_description || 'Unknown Bitrix error'}`);
  }

  return data.result;
}

async function fetchCrmFields({ domain, authId, entityType }) {
  const methodMap = {
    lead: 'crm.lead.fields',
    deal: 'crm.deal.fields',
    contact: 'crm.contact.fields',
    company: 'crm.company.fields'
  };

  if (methodMap[entityType]) {
    return callBitrix({ domain, authId, method: methodMap[entityType] });
  }

  if (entityType.startsWith('dynamic_')) {
    const typeId = Number(entityType.replace('dynamic_', ''));
    return callBitrix({
      domain,
      authId,
      method: 'crm.item.fields',
      params: { entityTypeId: typeId }
    });
  }

  throw new Error(`Unsupported entity type: ${entityType}`);
}

module.exports = {
  callBitrix,
  fetchCrmFields
};
