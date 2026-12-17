'use strict';

const { pagePost, urlField } = require('../lib/api');

module.exports = {
  key: 'redirects',
  noun: 'Redirects',
  display: {
    label: 'Trace URL Redirects',
    description: 'Follows a URL through its redirect chain and returns the final URL, its status and every hop.',
  },
  operation: {
    inputFields: [urlField],
    perform: async (z, bundle) => {
      const data = await pagePost(z, '/redirects', { url: bundle.inputData.url });
      return data;
    },
    sample: {
      url: 'http://scrapingsandbox.com',
      finalUrl: 'https://scrapingsandbox.com/',
      status: 200,
      hops: 1,
      loop: false,
      redirects: [
        { url: 'http://scrapingsandbox.com', status: 301, time: 42, location: 'https://scrapingsandbox.com/' },
        { url: 'https://scrapingsandbox.com/', status: 200, time: 88, location: null },
      ],
    },
    outputFields: [
      { key: 'url', label: 'Start URL' },
      { key: 'finalUrl', label: 'Final URL' },
      { key: 'status', label: 'Final Status', type: 'integer' },
      { key: 'hops', label: 'Hops', type: 'integer' },
      { key: 'loop', label: 'Redirect Loop', type: 'boolean' },
    ],
  },
};
