'use strict';

const { urlField } = require('../lib/api');
const { frequencyField, emailsField, hostOf, createMonitor, monitorSample, monitorOutputFields } = require('../lib/monitor');

module.exports = {
  key: 'create_monitor',
  noun: 'Website Monitor',
  display: {
    label: 'Create Website Monitor',
    description:
      'Watches a web page, or one part of it, on a schedule and alerts you when something meaningful changes. An AI filter ignores noise such as dates, counters and ads.',
  },
  operation: {
    inputFields: [
      urlField,
      {
        key: 'goal',
        label: 'Alert Me When',
        type: 'text',
        required: false,
        helpText:
          'What matters, in plain English, e.g. `the Pro plan price changes` or `a new blog post is published`. Turns on the AI filter, which also writes a one-line summary of each change.',
      },
      {
        key: 'selector',
        label: 'Part of the Page to Watch',
        required: false,
        helpText: 'A CSS selector such as `.price` or `#news`. Leave empty to watch the whole page.',
      },
      {
        key: 'keywords',
        label: 'Only Alert on These Words',
        list: true,
        required: false,
        helpText: 'Optional. Alert only when one of these words appears (or disappears, see below).',
      },
      {
        key: 'keywords_change',
        label: 'Words Must Be',
        choices: { added: 'Added to the page', removed: 'Removed from the page' },
        default: 'added',
        required: false,
      },
      { key: 'name', label: 'Monitor Name', required: false, helpText: 'Defaults to the site name.' },
      frequencyField,
      {
        key: 'cooldown_minutes',
        label: 'Minimum Minutes Between Alerts',
        type: 'integer',
        default: '60',
        required: false,
        helpText: 'Changes during the cooldown are sent together as one digest. 0 for no cooldown.',
      },
      emailsField,
    ],
    perform: async (z, bundle) => {
      const input = bundle.inputData;
      return createMonitor(z, {
        ...input,
        name: input.name || `Monitor: ${hostOf(input.url)}`,
      });
    },
    sample: { ...monitorSample, name: 'Monitor: scrapingsandbox.com', goal: 'a new product is listed' },
    outputFields: monitorOutputFields,
  },
};
