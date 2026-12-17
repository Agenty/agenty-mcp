'use strict';

const { browserFields, browserBody, pagePost, urlField } = require('../lib/api');

module.exports = {
  key: 'pdf',
  noun: 'PDF',
  display: {
    label: 'Generate PDF From Web Page',
    description: 'Renders a web page in a real browser, saves it as a PDF and returns a link to the file.',
  },
  operation: {
    inputFields: [
      urlField,
      {
        key: 'format',
        label: 'Paper Size',
        choices: { A4: 'A4', A3: 'A3', Letter: 'Letter', Legal: 'Legal', Tabloid: 'Tabloid' },
        default: 'A4',
        required: false,
      },
      { key: 'landscape', label: 'Landscape', type: 'boolean', default: 'false', required: false },
      {
        key: 'printBackground',
        label: 'Print Background',
        type: 'boolean',
        default: 'true',
        helpText: 'Include background colors and images.',
        required: false,
      },
      ...browserFields,
    ],
    perform: async (z, bundle) => {
      const input = bundle.inputData;
      const data = await pagePost(z, '/pdf', {
        url: input.url,
        responseType: 'url',
        options: {
          format: input.format || 'A4',
          landscape: input.landscape === true || input.landscape === 'true',
          printBackground: !(input.printBackground === false || input.printBackground === 'false'),
        },
        ...browserBody(input),
      });
      return { page_url: input.url, pdf_url: data.url };
    },
    sample: {
      page_url: 'https://scrapingsandbox.com',
      pdf_url: 'https://files.agenty.ai/screenshots/scrapingsandbox.com-1765900000000.pdf',
    },
    outputFields: [
      { key: 'page_url', label: 'Page URL' },
      { key: 'pdf_url', label: 'PDF URL' },
    ],
  },
};
