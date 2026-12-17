'use strict';

const { get, agentField, jobSample, jobOutputFields, withJobId } = require('../lib/agents');

const FINISHED = ['completed', 'failed', 'stopped'];

module.exports = {
  key: 'job_finished',
  noun: 'Job',
  display: {
    label: 'Job Finished',
    description: 'Triggers when an Agenty agent job completes, fails or is stopped.',
  },
  operation: {
    inputFields: [
      { ...agentField(false), helpText: 'Only trigger for this agent. Leave empty for every agent.' },
      {
        key: 'status',
        label: 'Status',
        choices: { any: 'Any finished job', completed: 'Completed only', failed: 'Failed or stopped only' },
        default: 'completed',
        required: false,
      },
    ],
    perform: async (z, bundle) => {
      const input = bundle.inputData;
      const data = await get(z, '/jobs', { limit: 50, agent_id: input.agent_id });
      const wanted =
        input.status === 'any' ? FINISHED : input.status === 'failed' ? ['failed', 'stopped'] : ['completed'];
      return (data.result || []).filter((job) => wanted.includes(job.status)).map(withJobId);
    },
    sample: jobSample,
    outputFields: jobOutputFields,
  },
};
