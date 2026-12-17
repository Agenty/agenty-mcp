'use strict';

const { browserFields, browserBody, pagePost, urlField } = require('../lib/api');

module.exports = {
  key: 'markdown',
  noun: 'Markdown',
  display: {
    label: 'Convert URL to LLM-ready Markdown',
    description:
      'Reads a web page in a real browser and returns its main content as clean Markdown, ready for ChatGPT, Claude or any AI step.',
  },
  operation: {
    inputFields: [
      urlField,
      {
        key: 'removeExternalLinks',
        label: 'Remove External Links',
        type: 'boolean',
        default: 'true',
        required: false,
      },
      ...browserFields,
    ],
    perform: async (z, bundle) => {
      const input = bundle.inputData;
      const data = await pagePost(z, '/markdown', {
        url: input.url,
        removeExternalLinks: !(input.removeExternalLinks === false || input.removeExternalLinks === 'false'),
        ...browserBody(input),
      });
      // `result` is kept for Zaps built on version 1.0.0
      return { url: input.url, markdown: data.result, result: data.result };
    },
    sample: {
      url: 'https://scrapingsandbox.com',
      markdown: '# Scraping Sandbox\n\nA practice store for web scraping.\n\n## Products\n\n- [Wireless Mouse](https://scrapingsandbox.com/products/wireless-mouse) - $24.99',
      result: '# Scraping Sandbox\n\nA practice store for web scraping.',
    },
    outputFields: [
      { key: 'url', label: 'URL' },
      { key: 'markdown', label: 'Markdown' },
      { key: 'result', label: 'Markdown result', type: 'string' },
    ],
  },
};
