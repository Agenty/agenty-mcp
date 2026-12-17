'use strict';

const { pagePost, toList } = require('../lib/api');

module.exports = {
  key: 'sitemap',
  noun: 'Sitemap URLs',
  display: {
    label: 'Get Sitemap URLs',
    description: 'Lists the page URLs in a website\'s XML sitemap, following sitemap indexes.',
  },
  operation: {
    inputFields: [
      {
        key: 'url',
        label: 'Sitemap or Website URL',
        required: true,
        helpText: 'A sitemap address such as `https://example.com/sitemap.xml`, or a site address with Find Sitemaps turned on.',
      },
      {
        key: 'findSitemaps',
        label: 'Find Sitemaps',
        type: 'boolean',
        default: 'false',
        required: false,
        helpText: 'Look up the sitemaps from the site\'s robots.txt.',
      },
      {
        key: 'exclusions',
        label: 'Exclude URLs Containing',
        list: true,
        required: false,
        helpText: 'Skip URLs that contain any of these, e.g. `/blog/`.',
      },
    ],
    perform: async (z, bundle) => {
      const input = bundle.inputData;
      const data = await pagePost(z, '/sitemap', {
        url: input.url,
        findSitemaps: input.findSitemaps === true || input.findSitemaps === 'true' ? true : undefined,
        exclusions: toList(input.exclusions),
      });
      const links = Array.isArray(data.links) ? data.links : [];
      return { url: input.url, count: links.length, links, sitemaps: data.crawled || [] };
    },
    sample: {
      url: 'https://scrapingsandbox.com/sitemap.xml',
      count: 2,
      links: ['https://scrapingsandbox.com/', 'https://scrapingsandbox.com/products/wireless-mouse'],
      sitemaps: ['https://scrapingsandbox.com/sitemap.xml'],
    },
    outputFields: [
      { key: 'url', label: 'Sitemap URL' },
      { key: 'count', label: 'Number of URLs', type: 'integer' },
      { key: 'links', label: 'URLs', list: true },
    ],
  },
};
