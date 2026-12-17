'use strict';

const { AGENTS_API, compact } = require('./api');

const get = async (z, path, params) => {
  const response = await z.request({ url: `${AGENTS_API}${path}`, params: compact(params || {}) });
  return response.data;
};

/** Agent dropdown, shared by the job actions and the job trigger. */
const agentField = (required = true) => ({
  key: 'agent_id',
  label: 'Agent',
  required,
  dynamic: 'new_agent.agent_id.name',
  search: 'find_agent.agent_id',
  helpText: 'A scraping agent from your Agenty account. Build agents at [cloud.agenty.com](https://cloud.agenty.com) or with the Agenty Chrome extension.',
  altersDynamicFields: false,
});

const jobSample = {
  id: 6446874,
  job_id: 6446874,
  agent_id: 'q4z004rxfo',
  type: 'scraping',
  status: 'completed',
  pages_total: 1,
  pages_processed: 1,
  pages_succeeded: 1,
  pages_failed: 0,
  pages_credit: 5,
  created_at: '2026-12-17T03:48:55.000Z',
  started_at: '2026-12-17T03:48:55.000Z',
  completed_at: '2026-12-17T03:49:30.000Z',
  error: null,
};

const jobOutputFields = [
  { key: 'job_id', label: 'Job ID', type: 'integer' },
  { key: 'agent_id', label: 'Agent ID' },
  { key: 'status', label: 'Status' },
  { key: 'pages_total', label: 'Pages Total', type: 'integer' },
  { key: 'pages_succeeded', label: 'Pages Succeeded', type: 'integer' },
  { key: 'pages_failed', label: 'Pages Failed', type: 'integer' },
  { key: 'pages_credit', label: 'Credits Used', type: 'integer' },
  { key: 'created_at', label: 'Created At', type: 'datetime' },
  { key: 'completed_at', label: 'Completed At', type: 'datetime' },
  { key: 'error', label: 'Error' },
];

const withJobId = (job) => ({ id: job.job_id, ...job });

module.exports = { get, agentField, jobSample, jobOutputFields, withJobId };
