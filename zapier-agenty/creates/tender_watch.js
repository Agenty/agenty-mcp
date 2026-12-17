'use strict';

const { toList, urlField } = require('../lib/api');
const { frequencyField, emailsField, hostOf, createMonitor, monitorSample, monitorOutputFields } = require('../lib/monitor');

const goalFor = (keywords) =>
  'Alert only when a new tender, RFP, RFQ, bid or procurement notice is listed' +
  (keywords.length ? ` that matches any of: ${keywords.join(', ')}` : '') +
  '. Give its title, the buyer and the closing date when shown. Ignore deadline countdowns, page counters and removed or expired notices.';

module.exports = {
  key: 'tender_watch',
  noun: 'Tender Watch',
  display: {
    label: 'Create Tender & RFP Watch',
    description:
      'Watches a government or company procurement page and alerts you when a new tender, RFP or bid matching your keywords is published.',
  },
  operation: {
    inputFields: [
      {
        ...urlField,
        label: 'Tender or Procurement Page URL',
        helpText: 'The page that lists open tenders, ideally already filtered to your category or region.',
      },
      {
        key: 'keywords',
        label: 'Keywords',
        list: true,
        required: false,
        helpText: 'Your sector or services, e.g. `web development`, `CCTV`, `facility management`. Leave empty for every new tender.',
      },
      frequencyField,
      emailsField,
    ],
    perform: async (z, bundle) => {
      const input = bundle.inputData;
      const keywords = toList(input.keywords);
      return createMonitor(z, {
        url: input.url,
        goal: goalFor(keywords),
        frequency: input.frequency,
        emails: input.emails,
        cooldown_minutes: 0,
        name: `Tender watch: ${keywords.length ? `${keywords.slice(0, 3).join(', ')} at ` : ''}${hostOf(input.url)}`,
      });
    },
    sample: { ...monitorSample, name: 'Tender watch: web development at scrapingsandbox.com', goal: goalFor(['web development']) },
    outputFields: monitorOutputFields,
  },
};
