'use strict';

const { get, jobSample, jobOutputFields, withJobId } = require('../lib/agents');

module.exports = {
  key: 'find_job',
  noun: 'Job',
  display: {
    label: 'Find Job',
    description: 'Gets an agent job by its ID, with its status and page counts.',
  },
  operation: {
    inputFields: [{ key: 'job_id', label: 'Job', type: 'integer', required: true, dynamic: 'job_list.job_id.label', helpText: 'Pick a recent job, or map the Job ID from the Job Finished trigger or Start Agent Job.' }],
    perform: async (z, bundle) => {
      const job = await get(z, `/jobs/${encodeURIComponent(bundle.inputData.job_id)}`);
      return job && job.job_id ? [withJobId(job)] : [];
    },
    sample: jobSample,
    outputFields: jobOutputFields,
  },
};
