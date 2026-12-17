'use strict';

const { pagePost, toList } = require('../lib/api');

module.exports = {
  key: 'emails',
  noun: 'Emails',
  display: {
    label: 'Find Emails on Web Pages',
    description: 'Finds the email addresses published on up to 10 web pages, such as a site\'s contact and team pages.',
  },
  operation: {
    inputFields: [
      {
        key: 'urls',
        label: 'URLs',
        list: true,
        required: true,
        helpText: 'Up to 10 page addresses. 1 credit per page.',
      },
    ],
    perform: async (z, bundle) => {
      const urls = toList(bundle.inputData.urls);
      if (urls.length === 0 || urls.length > 10) {
        throw new z.errors.Error('Give between 1 and 10 URLs.', 'InvalidInput', 400);
      }
      const data = await pagePost(z, '/emails', { urls });
      const pages = Array.isArray(data.result) ? data.result : [];
      const emails = [...new Set(pages.flatMap((p) => p.emails || []))];
      return { count: emails.length, emails, pages };
    },
    sample: {
      count: 1,
      emails: ['hello@scrapingsandbox.com'],
      pages: [{ url: 'https://scrapingsandbox.com', emails: ['hello@scrapingsandbox.com'], status: 200 }],
    },
    outputFields: [
      { key: 'count', label: 'Number of Emails', type: 'integer' },
      { key: 'emails', label: 'Emails', list: true },
    ],
  },
};
