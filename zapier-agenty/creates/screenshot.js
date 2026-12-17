'use strict';

const { browserFields, browserBody, pagePost, urlField } = require('../lib/api');

module.exports = {
  key: 'screenshot',
  noun: 'Screenshot',
  display: {
    label: 'Capture a Website Screenshot',
    description: 'Captures a screenshot of a web page in a real browser and returns a link to the image.',
  },
  operation: {
    inputFields: [
      urlField,
      {
        key: 'type',
        label: 'Image Format',
        choices: { png: 'PNG', jpeg: 'JPEG' },
        default: 'png',
        required: false,
      },
      {
        key: 'fullPage',
        label: 'Full Page',
        type: 'boolean',
        default: 'false',
        helpText: 'Capture the whole scrollable page instead of the visible area.',
        required: false,
      },
      {
        key: 'quality',
        label: 'JPEG Quality',
        type: 'integer',
        helpText: '0 to 100. Only used for JPEG.',
        required: false,
      },
      ...browserFields,
    ],
    perform: async (z, bundle) => {
      const input = bundle.inputData;
      const options = { type: input.type || 'png', fullPage: input.fullPage === true || input.fullPage === 'true' };
      if (options.type === 'jpeg' && input.quality) options.quality = Number(input.quality);
      const data = await pagePost(z, '/screenshot', {
        url: input.url,
        responseType: 'url',
        options,
        ...browserBody(input),
      });
      // `url` is the screenshot link, as in version 1.0.0
      return { url: data.url, image_url: data.url, page_url: input.url, format: options.type };
    },
    sample: {
      url: 'https://r2.agenty.ai/screenshots/scrapingsandbox.com-1765900000000.png',
      page_url: 'https://scrapingsandbox.com',
      image_url: 'https://r2.agenty.ai/screenshots/scrapingsandbox.com-1765900000000.png',
      format: 'png',
    },
    outputFields: [
      { key: 'url', label: 'Screenshot URL', type: 'string' },
      { key: 'image_url', label: 'Image URL' },
      { key: 'page_url', label: 'Page URL' },
      { key: 'format', label: 'Format' },
    ],
  },
};
