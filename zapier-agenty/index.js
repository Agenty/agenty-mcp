'use strict';

const { version } = require('./package.json');
const { version: platformVersion } = require('zapier-platform-core');
const authentication = require('./authentication');

const creates = [
  require('./creates/create_monitor'),
  require('./creates/price_change_alert'),
  require('./creates/competitor_price_monitor'),
  require('./creates/tender_watch'),
  require('./creates/policy_change_alert'),
  require('./creates/extract'),
  require('./creates/markdown'),
  require('./creates/scrape'),
  require('./creates/screenshot'),
  require('./creates/pdf'),
  require('./creates/content'),
  require('./creates/links'),
  require('./creates/emails'),
  require('./creates/sitemap'),
  require('./creates/redirects'),
  require('./creates/start_job'),
  require('./creates/get_job_result'),
  require('./creates/stop_job'),
];
const triggers = [
  require('./triggers/change_detected'),
  require('./triggers/monitor_list'),
  require('./triggers/job_finished'), require('./triggers/new_agent'), require('./triggers/job_list')];
const searches = [require('./searches/find_agent'), require('./searches/find_job')];

const byKey = (list) => Object.fromEntries(list.map((item) => [item.key, item]));

/** Sends the API key as a Bearer token on every request. */
const addApiKey = (request, z, bundle) => {
  if (bundle.authData && bundle.authData.api_key) {
    request.headers = request.headers || {};
    request.headers.Authorization = `Bearer ${bundle.authData.api_key}`;
  }
  request.headers['User-Agent'] = `zapier-agenty/${version}`;
  return request;
};

/** Turns Agenty error bodies ({message}) into readable Zapier errors. */
const handleErrors = (response, z) => {
  // Requests that handle their own status codes
  if (response.request && response.request.skipThrowForStatus) return response;
  if (response.status === 401 || response.status === 403) {
    throw new z.errors.RefreshAuthError(
      'Agenty rejected the API key. Check it under Settings > API Key in Agenty and reconnect.',
    );
  }
  if (response.status >= 400) {
    let message = `Agenty API error (HTTP ${response.status})`;
    const body = response.data;
    if (body && typeof body === 'object' && body.message) {
      message = Array.isArray(body.message) ? body.message.join('; ') : String(body.message);
    } else if (typeof response.content === 'string' && response.content.length < 500) {
      message = response.content || message;
    }
    if (response.status === 402) {
      message = `${message}. Your Agenty credits may have run out: see https://agenty.com/pricing`;
    }
    throw new z.errors.Error(message, `HTTP_${response.status}`, response.status);
  }
  return response;
};

module.exports = {
  version,
  platformVersion,
  authentication,
  beforeRequest: [addApiKey],
  afterResponse: [handleErrors],
  creates: byKey(creates),
  triggers: byKey(triggers),
  searches: byKey(searches),
  searchOrCreates: {},
  flags: { cleanInputData: false },
};
