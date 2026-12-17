'use strict';

const { get } = require('../lib/agents');

module.exports = {
  key: 'find_agent',
  noun: 'Agent',
  display: {
    label: 'Find Agent',
    description: 'Finds a scraping agent in your Agenty account by name.',
  },
  operation: {
    inputFields: [{ key: 'name', label: 'Agent Name', required: true }],
    perform: async (z, bundle) => {
      const data = await get(z, '/agents', { search: bundle.inputData.name, limit: 10 });
      return (data.result || []).map((agent) => ({ id: agent.agent_id, ...agent }));
    },
    sample: { id: 'mtc9a0ws1x', agent_id: 'mtc9a0ws1x', name: 'Product prices', type: 'scraping' },
    outputFields: [
      { key: 'agent_id', label: 'Agent ID' },
      { key: 'name', label: 'Name' },
    ],
  },
};
