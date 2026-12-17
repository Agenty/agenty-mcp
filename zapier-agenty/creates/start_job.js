'use strict';

const { AGENTS_API, compact } = require('../lib/api');
const { agentField, jobSample, jobOutputFields, withJobId } = require('../lib/agents');

module.exports = {
  key: 'start_job',
  noun: 'Job',
  display: {
    label: 'Start Agent Job',
    description: 'Runs one of your Agenty scraping agents in the cloud. Use the Job Finished trigger to get its data when it is done.',
  },
  operation: {
    inputFields: [
      agentField(true),
      { key: 'max_inputs', label: 'Max Inputs', type: 'integer', required: false, helpText: 'Only run the first N input URLs.' },
      { key: 'max_pages', label: 'Max Pages', type: 'integer', required: false, helpText: 'Stop after N pages.' },
    ],
    perform: async (z, bundle) => {
      const input = bundle.inputData;
      const response = await z.request({
        url: `${AGENTS_API}/jobs/start`,
        method: 'POST',
        body: compact({
          agent_id: input.agent_id,
          max_inputs: input.max_inputs ? Number(input.max_inputs) : undefined,
          max_pages: input.max_pages ? Number(input.max_pages) : undefined,
        }),
      });
      return withJobId(response.data);
    },
    sample: { ...jobSample, status: 'queued', completed_at: null, pages_processed: 0 },
    outputFields: jobOutputFields,
  },
};
