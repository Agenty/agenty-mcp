'use strict';

const PAGE_API = 'https://api.agenty.ai/v1';
const AGENTS_API = 'https://api.agenty.com/v2';

/** Drops empty values so optional Zapier fields are not sent to the API. */
const compact = (obj) =>
  Object.fromEntries(
    Object.entries(obj).filter(
      ([, v]) => v !== undefined && v !== null && v !== '' && !(Array.isArray(v) && v.length === 0),
    ),
  );

/** Splits a comma or newline separated text field into a list. */
const toList = (value) => {
  if (Array.isArray(value)) return value.flatMap(toList);
  if (value === undefined || value === null || value === '') return [];
  return String(value)
    .split(/[\n,]+/)
    .map((s) => s.trim())
    .filter(Boolean);
};

/** Browser options shared by the page actions that render in a browser. */
const browserFields = [
  {
    key: 'waitFor',
    label: 'Wait For',
    helpText: 'A CSS selector to wait for, or a number of milliseconds to wait, before the page is read.',
    required: false,
  },
  {
    key: 'proxy',
    label: 'Proxy Country',
    helpText: 'Two-letter country code, e.g. `us` or `de`, to load the page from that country. Leave empty for no proxy.',
    required: false,
  },
  {
    key: 'userAgent',
    label: 'User Agent',
    required: false,
  },
  {
    key: 'timeout',
    label: 'Timeout (ms)',
    type: 'integer',
    helpText: 'How long to wait for the page to load, 100 to 60000 ms.',
    required: false,
  },
];

const browserBody = (input) =>
  compact({
    waitFor: input.waitFor && /^\d+$/.test(String(input.waitFor)) ? Number(input.waitFor) : input.waitFor,
    proxy: input.proxy ? String(input.proxy).toLowerCase() : undefined,
    userAgent: input.userAgent,
    goToOptions: input.timeout ? { timeout: Number(input.timeout) } : undefined,
  });

/** POST to the Page API and return the JSON body. */
const pagePost = async (z, path, body) => {
  const response = await z.request({
    url: `${PAGE_API}${path}`,
    method: 'POST',
    body: compact(body),
  });
  return response.data;
};

const urlField = {
  key: 'url',
  label: 'URL',
  type: 'string',
  required: true,
  helpText: 'The full page address, starting with http or https.',
};

module.exports = {
  PAGE_API,
  AGENTS_API,
  compact,
  toList,
  browserFields,
  browserBody,
  pagePost,
  urlField,
};
