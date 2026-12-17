'use strict';

const { browserFields, browserBody, pagePost, urlField } = require('../lib/api');

module.exports = {
  key: 'extract',
  noun: 'Data',
  display: {
    label: 'Extract Data With AI',
    description:
      'Reads a web page and uses AI to return the data you describe as structured fields. No CSS selectors needed.',
  },
  operation: {
    inputFields: [
      urlField,
      {
        key: 'prompt',
        label: 'What to Extract',
        type: 'text',
        required: false,
        helpText:
          'Describe the data in plain language, e.g. `every product with its name, price and stock status`. Give this, Fields, or both.',
      },
      {
        key: 'fields',
        label: 'Fields',
        required: false,
        children: [
          { key: 'name', label: 'Field Name', required: true, helpText: 'Key in the result, e.g. `price`.' },
          {
            key: 'type',
            label: 'Type',
            choices: { string: 'Text', number: 'Number', boolean: 'Yes/No' },
            default: 'string',
            required: false,
          },
          {
            key: 'description',
            label: 'Description',
            required: false,
            helpText: 'Optional hint for the AI about what this field holds.',
          },
        ],
      },
      ...browserFields,
    ],
    perform: async (z, bundle) => {
      const input = bundle.inputData;
      const fields = (input.fields || [])
        .filter((f) => f && f.name)
        .map((f) => ({ name: f.name, type: f.type || 'string', ...(f.description ? { description: f.description } : {}) }));
      if (!input.prompt && fields.length === 0) {
        throw new z.errors.Error('Add a prompt in What to Extract, or at least one field.', 'InvalidInput', 400);
      }
      // The API returns nothing for fields without a prompt; the field
      // names on their own work as one
      const prompt = input.prompt || fields.map((f) => f.name).join(', ');
      const data = await pagePost(z, '/extract', {
        url: input.url,
        prompt,
        fields: fields.length ? fields : undefined,
        ...browserBody(input),
      });
      const result = data.result;
      let items = [];
      if (Array.isArray(result)) {
        items = result;
      } else if (result && typeof result === 'object') {
        // A prompt often comes back as {products: [...]}: use that list
        const lists = Object.values(result).filter((v) => Array.isArray(v));
        items = Object.keys(result).length === 1 && lists.length === 1 ? lists[0] : [result];
      }
      return { url: input.url, count: items.length, items, result_json: JSON.stringify(result) };
    },
    sample: {
      url: 'https://scrapingsandbox.com',
      count: 2,
      items: [
        { name: 'Wireless Mouse', price: 24.99, in_stock: true },
        { name: 'USB-C Hub', price: 39, in_stock: false },
      ],
      result_json: '[{"name":"Wireless Mouse","price":24.99,"in_stock":true},{"name":"USB-C Hub","price":39,"in_stock":false}]',
    },
    outputFields: [
      { key: 'url', label: 'URL' },
      { key: 'count', label: 'Number of Items', type: 'integer' },
      { key: 'result_json', label: 'Result (JSON)' },
    ],
  },
};
