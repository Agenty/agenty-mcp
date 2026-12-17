'use strict';

const { urlField } = require('../lib/api');
const { priceGoal: goalFor, frequencyField, emailsField, hostOf, createMonitor, monitorSample, monitorOutputFields } = require('../lib/monitor');

module.exports = {
  key: 'price_change_alert',
  noun: 'Price Alert',
  display: {
    label: 'Create Price Change Alert',
    description:
      'Watches a product page and alerts you when the price changes, with the old and the new price. Works on any online store.',
  },
  operation: {
    inputFields: [
      { ...urlField, label: 'Product Page URL' },
      {
        key: 'product',
        label: 'Product Name',
        required: false,
        helpText: 'Optional. Helps when the page lists several products, e.g. `100g silver bar`.',
      },
      {
        key: 'selector',
        label: 'Price Element',
        required: false,
        helpText: 'Optional CSS selector of the price, e.g. `.price`. Leave empty and the AI finds the price on the page.',
      },
      frequencyField,
      emailsField,
    ],
    perform: async (z, bundle) => {
      const input = bundle.inputData;
      return createMonitor(z, {
        url: input.url,
        selector: input.selector,
        goal: goalFor(input.product),
        frequency: input.frequency,
        emails: input.emails,
        cooldown_minutes: 0,
        name: `Price change: ${input.product || hostOf(input.url)}`,
      });
    },
    sample: { ...monitorSample, goal: goalFor('') },
    outputFields: monitorOutputFields,
  },
};
