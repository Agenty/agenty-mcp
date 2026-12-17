'use strict';

const { browserFields, browserBody, pagePost, urlField } = require('../lib/api');

module.exports = {
  key: 'links',
  noun: 'Links',
  display: {
    label: 'Extract Links From Website',
    description: 'Extracts all the links from a web page, optionally only internal or external ones.',
  },
  operation: {
    inputFields: [
      urlField,
      {
        key: 'filter',
        label: 'Which Links',
        choices: { all: 'All links', internal: 'Internal (same site)', external: 'External (other sites)' },
        default: 'all',
        required: false,
      },
      ...browserFields,
    ],
    perform: async (z, bundle) => {
      const input = bundle.inputData;
      const data = await pagePost(z, '/links', {
        url: input.url,
        filter: input.filter && input.filter !== 'all' ? input.filter : undefined,
        ...browserBody(input),
      });
      const links = Array.isArray(data.result) ? data.result : [];
      // `result` is kept for Zaps built on version 1.0.0
      return { success: data.success !== false, url: input.url, count: links.length, links, result: links };
    },
    sample: {
      success: true,
      url: 'https://scrapingsandbox.com',
      count: 2,
      links: ['https://scrapingsandbox.com/products/wireless-mouse', 'https://scrapingsandbox.com/products/usb-c-hub'],
      result: ['https://scrapingsandbox.com/products/wireless-mouse', 'https://scrapingsandbox.com/products/usb-c-hub'],
    },
    outputFields: [
      { key: 'url', label: 'URL' },
      { key: 'count', label: 'Number of Links', type: 'integer' },
      { key: 'links', label: 'Links', list: true },
      { key: 'result', label: 'Links array', type: 'string', list: true },
    ],
  },
};
