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
        'Find your API key in [Agenty](https://cloud.agenty.com) under **Settings > API Key**. New to Agenty? Start a free trial at [agenty.com](https://agenty.com).',
    },
  ],
  test: {
    url: `${AGENTS_API}/agents`,
    params: { limit: 1 },
  },
  connectionLabel: 'Agenty API key',
};
