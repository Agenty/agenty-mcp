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
      return { page_url: input.url, image_url: data.url, format: options.type };
    },
    sample: {
      page_url: 'https://scrapingsandbox.com',
      image_url: 'https://files.agenty.ai/screenshots/scrapingsandbox.com-1765900000000.png',
      format: 'png',
    },
    outputFields: [
      { key: 'page_url', label: 'Page URL' },
      { key: 'image_url', label: 'Screenshot URL' },
      { key: 'format', label: 'Format' },
    ],
  },
};
