'use strict';

const { get } = require('../lib/agents');

module.exports = {
  key: 'new_agent',
  noun: 'Agent',
  display: {
    label: 'New Agent',
    description: 'Triggers when a new scraping agent is created in your Agenty account.',
  },
  operation: {
    perform: async (z, bundle) => {
      const limit = 100;
      const offset = bundle.meta && bundle.meta.page ? bundle.meta.page * limit : 0;
      const data = await get(z, '/agents', { limit, offset });
      return (data.result || []).map((agent) => ({ id: agent.agent_id, ...agent }));
    },
    canPaginate: true,
    sample: {
      id: 'mtc9a0ws1x',
      agent_id: 'mtc9a0ws1x',
      name: 'Product prices',
      description: 'Scrapes product names and prices',
      type: 'scraping',
      created_at: '2026-12-17T03:49:53.000Z',
    },
    outputFields: [
      { key: 'agent_id', label: 'Agent ID' },
      { key: 'name', label: 'Name' },
      { key: 'description', label: 'Description' },
      { key: 'type', label: 'Type' },
      { key: 'created_at', label: 'Created At', type: 'datetime' },
    ],
  },
};
