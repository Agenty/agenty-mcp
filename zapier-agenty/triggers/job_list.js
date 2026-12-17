'use strict';

const { get, withJobId } = require('../lib/agents');

/** Hidden trigger behind the Job ID dropdowns: your most recent jobs. */
module.exports = {
  key: 'job_list',
  noun: 'Job',
  display: {
    label: 'Recent Jobs',
    description: 'Lists your most recent agent jobs for the Job ID dropdowns.',
    hidden: true,
  },
  operation: {
    perform: async (z, bundle) => {
      const limit = 100;
      const offset = bundle.meta && bundle.meta.page ? bundle.meta.page * limit : 0;
      const data = await get(z, '/jobs', { limit, offset });
      return (data.result || []).map((job) => ({
        ...withJobId(job),
        label: `#${job.job_id} ${job.agent_id} ${job.status} ${String(job.created_at || '').slice(0, 16).replace('T', ' ')}`,
      }));
    },
    canPaginate: true,
    sample: { id: 6446874, job_id: 6446874, agent_id: 'q4z004rxfo', status: 'completed', label: '#6446874 q4z004rxfo completed 2026-12-17 03:48' },
  },
};
