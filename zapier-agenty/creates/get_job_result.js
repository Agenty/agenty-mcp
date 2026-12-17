'use strict';

const { get } = require('../lib/agents');

module.exports = {
  key: 'get_job_result',
  noun: 'Job Result',
  display: {
    label: 'Get Job Result',
    description: 'Gets the scraped rows of a finished agent job, up to 1,000 rows per step.',
  },
  operation: {
    inputFields: [
      { key: 'job_id', label: 'Job', type: 'integer', required: true, dynamic: 'job_list.job_id.label', helpText: 'Pick a recent job, or map the Job ID from the Job Finished trigger or Start Agent Job.' },
      {
        key: 'collection',
        label: 'Collection',
        type: 'integer',
        required: false,
        helpText: 'For agents with more than one collection, the collection number (1 is the first). Leave empty for the first.',
      },
      { key: 'limit', label: 'Rows', type: 'integer', default: '100', required: false, helpText: '1 to 1000.' },
      { key: 'offset', label: 'Skip Rows', type: 'integer', default: '0', required: false },
    ],
    perform: async (z, bundle) => {
      const input = bundle.inputData;
      const limit = Math.min(Math.max(Number(input.limit) || 100, 1), 1000);
      const data = await get(z, `/jobs/${encodeURIComponent(input.job_id)}/result`, {
        collection: input.collection,
        limit,
        offset: Number(input.offset) || 0,
      });
      const rows = data.result || [];
      return {
        job_id: Number(input.job_id),
        total: data.total,
        returned: rows.length,
        rows,
        rows_json: JSON.stringify(rows),
      };
    },
    sample: {
      job_id: 6446874,
      total: 2,
      returned: 2,
      rows: [
        { name: 'Wireless Mouse', price: '$24.99' },
        { name: 'USB-C Hub', price: '$39.00' },
      ],
      rows_json: '[{"name":"Wireless Mouse","price":"$24.99"},{"name":"USB-C Hub","price":"$39.00"}]',
    },
    outputFields: [
      { key: 'job_id', label: 'Job ID', type: 'integer' },
      { key: 'total', label: 'Total Rows', type: 'integer' },
      { key: 'returned', label: 'Rows Returned', type: 'integer' },
      { key: 'rows_json', label: 'Rows (JSON)' },
    ],
  },
};
