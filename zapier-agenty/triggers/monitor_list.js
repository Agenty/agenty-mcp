'use strict';

const { listMonitors } = require('../lib/monitor');

/** Hidden trigger behind the Monitor dropdowns. */
module.exports = {
  key: 'monitor_list',
  noun: 'Monitor',
  display: {
    label: 'Website Monitors',
    description: 'Lists your website monitors for the Monitor dropdowns.',
    hidden: true,
  },
  operation: {
    perform: async (z) =>
      (await listMonitors(z)).map((agent) => ({ id: agent.agent_id, agent_id: agent.agent_id, name: agent.name })),
    sample: { id: 'midw29rggw', agent_id: 'midw29rggw', name: 'Price change: 100g silver bar' },
  },
};
