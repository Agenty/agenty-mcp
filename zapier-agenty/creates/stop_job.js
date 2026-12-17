'use strict';

const { get } = require('../lib/agents');

module.exports = {
  key: 'stop_job',
  noun: 'Job',
  display: {
    label: 'Stop Job',
    description: 'Stops a running agent job.',
  },
  operation: {
    inputFields: [{ key: 'job_id', label: 'Job', type: 'integer', required: true, dynamic: 'job_list.job_id.label', helpText: 'Pick a recent job, or map the Job ID from the Job Finished trigger or Start Agent Job.' }],
    perform: async (z, bundle) => {
      const data = await get(z, `/jobs/${encodeURIComponent(bundle.inputData.job_id)}/stop`);
      return { job_id: Number(bundle.inputData.job_id), ...(data && typeof data === 'object' ? data : { result: data }) };
    },
    sample: { job_id: 6446874, status: 'stopped' },
    outputFields: [{ key: 'job_id', label: 'Job ID', type: 'integer' }],
  },
};
