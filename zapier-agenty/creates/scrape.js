'use strict';

const { browserFields, browserBody, pagePost, urlField } = require('../lib/api');

module.exports = {
  key: 'scrape',
  noun: 'Fields',
  display: {
    label: 'Scrape Fields With CSS Selectors',
    description: 'Reads named fields from a web page by CSS selector: text, HTML or an attribute such as a link.',
  },
  operation: {
    inputFields: [
      urlField,
      {
        key: 'fields',
        label: 'Fields',
        required: true,
        children: [
          { key: 'name', label: 'Field Name', required: true },
          { key: 'selector', label: 'CSS Selector', required: true, helpText: 'e.g. `.product-card .price`' },
          {
            key: 'extract',
            label: 'Read',
            choices: { TEXT: 'Text', HTML: 'Inner HTML', ATTR: 'Attribute' },
            default: 'TEXT',
            required: false,
          },
          { key: 'attribute', label: 'Attribute', required: false, helpText: 'When Read is Attribute, e.g. `href`.' },
          {
            key: 'multiple',
            label: 'All Matches',
            type: 'boolean',
            default: 'false',
            required: false,
            helpText: 'Return every match as a list instead of the first one.',
          },
        ],
      },
      {
        key: 'render',
        label: 'Render JavaScript',
        type: 'boolean',
        default: 'true',
        required: false,
        helpText: 'Load the page in a real browser (5 credits). Turn off for a plain fetch of the static HTML (1 credit).',
      },
      ...browserFields,
    ],
    perform: async (z, bundle) => {
      const input = bundle.inputData;
      const fields = (input.fields || [])
        .filter((f) => f && f.name && f.selector)
        .map((f) => ({
          name: f.name,
          selector: f.selector,
          extract: f.extract || 'TEXT',
          ...(f.attribute ? { attribute: f.attribute } : {}),
          multiple: f.multiple === true || f.multiple === 'true',
        }));
      const data = await pagePost(z, '/scrape', {
        url: input.url,
        fields,
        render: !(input.render === false || input.render === 'false'),
        ...browserBody(input),
      });
      return { url: data.url || input.url, status: data.status, ...(data.result || {}) };
    },
    sample: { url: 'https://scrapingsandbox.com', status: 200, title: 'Scraping Sandbox' },
    outputFields: [
      { key: 'url', label: 'URL' },
      { key: 'status', label: 'HTTP Status', type: 'integer' },
    ],
  },
};
