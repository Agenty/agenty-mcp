'use strict';

const { toList } = require('../lib/api');
const { priceGoal: goalFor, frequencyField, emailsField, hostOf, createMonitor, monitorSample, monitorOutputFields } = require('../lib/monitor');

module.exports = {
  key: 'competitor_price_monitor',
  noun: 'Competitor Price Monitor',
  display: {
    label: 'Monitor Competitor Prices',
    description:
      'Watches the same product on up to 10 competitor sites and alerts you when any of their prices change. Pair it with Google Sheets to keep a price history.',
  },
  operation: {
    inputFields: [
      {
        key: 'urls',
        label: 'Competitor Product URLs',
        list: true,
        required: true,
        helpText: 'One product page per competitor, up to 10. Each URL becomes its own monitor.',
      },
      {
        key: 'product',
        label: 'Product Name',
        required: true,
        helpText: 'The product you are tracking, e.g. `iPhone 17 Pro 256GB`. Used in the alert rule and the monitor names.',
      },
      frequencyField,
      emailsField,
    ],
    perform: async (z, bundle) => {
      const input = bundle.inputData;
      const urls = toList(input.urls);
      if (urls.length === 0 || urls.length > 10) {
        throw new z.errors.Error('Give between 1 and 10 competitor URLs.', 'InvalidInput', 400);
      }
      const monitors = [];
      for (const url of urls) {
        monitors.push(
          await createMonitor(z, {
            url,
            goal: goalFor(input.product),
            frequency: input.frequency,
            emails: input.emails,
            cooldown_minutes: 0,
            name: `Competitor price: ${input.product} at ${hostOf(url)}`,
          }),
        );
      }
      return {
        product: input.product,
        count: monitors.length,
        monitor_ids: monitors.map((m) => m.monitor_id),
        monitors,
      };
    },
    sample: {
      product: 'Wireless Mouse',
      count: 1,
      monitor_ids: ['midw29rggw'],
      monitors: [{ ...monitorSample, name: 'Competitor price: Wireless Mouse at scrapingsandbox.com' }],
    },
    outputFields: [
      { key: 'product', label: 'Product' },
      { key: 'count', label: 'Monitors Created', type: 'integer' },
      { key: 'monitor_ids', label: 'Monitor IDs', list: true },
    ],
  },
};
