'use strict';

const { browserFields, browserBody, pagePost, urlField } = require('../lib/api');

module.exports = {
  key: 'content',
  noun: 'HTML',
  display: {
    label: 'Get Page HTML',
    description: 'Loads a web page in a real browser, runs its JavaScript and returns the rendered HTML.',
  },
  operation: {
    inputFields: [urlField, ...browserFields],
    perform: async (z, bundle) => {
      const input = bundle.inputData;
      const data = await pagePost(z, '/content', { url: input.url, ...browserBody(input) });
      return {
        url: input.url,
        html: data.result,
        status: data.meta && data.meta.status,
        title: data.meta && data.meta.title,
      };
    },
    sample: {
      url: 'https://scrapingsandbox.com',
      html: '<html><head><title>Scraping Sandbox</title></head><body><h1>Scraping Sandbox</h1></body></html>',
      status: 200,
      title: 'Scraping Sandbox',
    },
    outputFields: [
      { key: 'url', label: 'URL' },
      { key: 'html', label: 'HTML' },
      { key: 'status', label: 'HTTP Status', type: 'integer' },
      { key: 'title', label: 'Page Title' },
    ],
  },
};
