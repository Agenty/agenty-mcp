'use strict';

const { AGENTS_API } = require('./lib/api');

module.exports = {
  type: 'custom',
  fields: [
    {
      key: 'api_key',
      label: 'API Key',
      type: 'password',
      required: true,
      helpText:
        'Find your API key on the [API Keys](https://cloud.agenty.com/settings/api-keys) page of your Agenty dashboard. New to Agenty? Start a free trial at [agenty.com](https://agenty.com).',
    },
  ],
  test: {
    url: `${AGENTS_API}/profile`,
  },
  connectionLabel: '{{name}} ({{email}})',
};
