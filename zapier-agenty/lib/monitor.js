'use strict';

const { AGENTS_API, toList } = require('./api');

/** How often a monitor checks its page. Free plans run at most once a day. */
const FREQUENCIES = {
  hourly: 'Every hour',
  every_6_hours: 'Every 6 hours',
  daily: 'Every day',
  weekly: 'Every week',
};

/** A cron at the current UTC minute, so monitors don't all run at once. */
const scheduleFor = (frequency, now = new Date()) => {
  const m = now.getUTCMinutes();
  const h = now.getUTCHours();
  const time = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')} UTC`;
  switch (frequency) {
    case 'hourly':
      return { cron: `${m} * * * *`, description: `Every hour at minute ${m}` };
    case 'every_6_hours':
      return { cron: `${m} */6 * * *`, description: `Every 6 hours at minute ${m}` };
    case 'weekly':
      return { cron: `${m} ${h} * * ${now.getUTCDay()}`, description: `Every week at ${time}` };
    default:
      return { cron: `${m} ${h} * * *`, description: `Every day at ${time}` };
  }
};

const frequencyField = {
  key: 'frequency',
  label: 'Check Every',
  choices: FREQUENCIES,
  default: 'daily',
  required: false,
  helpText:
    'How often Agenty checks the page. Each check uses page credits (5 per check). Free plans can check once a day.',
};

const emailsField = {
  key: 'emails',
  label: 'Also Email Alerts To',
  list: true,
  required: false,
  helpText:
    'Optional, up to 5 addresses. Leave empty to get alerts only through your Zaps, with the **Change Detected** trigger.',
};

const hostOf = (url) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch (e) {
    return url;
  }
};

/**
 * Creates a change detection agent (a website monitor), schedules it and runs
 * the first check, which saves the baseline that later checks compare to.
 */
const createMonitor = async (z, options) => {
  const emails = toList(options.emails).slice(0, 5);
  const keywords = toList(options.keywords);
  const created = await z.request({
    url: `${AGENTS_API}/agents`,
    method: 'POST',
    params: { start: 1 },
    body: {
      name: String(options.name).slice(0, 100),
      type: 'changedetection',
      config: {
        url: options.url,
        selector: options.selector || 'body',
        extract: options.extract || 'TEXT',
        attribute: options.attribute || null,
        keywords,
        keywords_change: options.keywords_change || 'added',
        goal: options.goal || null,
        ai_judge: Boolean(options.goal),
        cooldown_minutes: options.cooldown_minutes === undefined ? 60 : Number(options.cooldown_minutes),
        webhook_url: null,
        emails: emails.length ? emails.join(',') : null,
      },
    },
  });
  const agent = created.data;
  const schedule = scheduleFor(options.frequency);
  await z.request({
    url: `${AGENTS_API}/scheduler/${encodeURIComponent(agent.agent_id)}`,
    method: 'PUT',
    body: { type: 'cron', expression: schedule.cron, description: schedule.description },
  });
  return {
    id: agent.agent_id,
    monitor_id: agent.agent_id,
    name: agent.name,
    url: options.url,
    watching: options.selector || 'body',
    goal: options.goal || '',
    keywords,
    schedule: schedule.description,
    link: `https://cloud.agenty.com/agents/changedetection/${agent.agent_id}`,
  };
};

const monitorSample = {
  id: 'midw29rggw',
  monitor_id: 'midw29rggw',
  name: 'Price change: scrapingsandbox.com',
  url: 'https://scrapingsandbox.com',
  watching: '.price',
  goal: 'Alert only when the price changes. Say the old and the new price.',
  keywords: [],
  schedule: 'Every day at 09:00 UTC',
  link: 'https://cloud.agenty.com/agents/changedetection/midw29rggw',
};

const monitorOutputFields = [
  { key: 'monitor_id', label: 'Monitor ID' },
  { key: 'name', label: 'Name' },
  { key: 'url', label: 'Watched URL' },
  { key: 'watching', label: 'Watched Element' },
  { key: 'goal', label: 'Alert Rule' },
  { key: 'schedule', label: 'Schedule' },
  { key: 'link', label: 'Open in Agenty' },
];

const priceGoal = (product) =>
  `Alert only when the price${product ? ` of ${product}` : ''} changes, goes on sale or the product goes out of stock. ` +
  'Say the old and the new price. Ignore reviews, ratings, ads, dates and other page changes.';

module.exports = {
  priceGoal,
  FREQUENCIES,
  scheduleFor,
  frequencyField,
  emailsField,
  hostOf,
  createMonitor,
  monitorSample,
  monitorOutputFields,
};

/** Every change detection agent in the account, newest first. */
const listMonitors = async (z, max = 5000) => {
  const monitors = [];
  for (let offset = 0; offset < max; offset += 1000) {
    const response = await z.request({ url: `${AGENTS_API}/agents`, params: { limit: 1000, offset } });
    const page = response.data.result || [];
    monitors.push(...page.filter((a) => a.type === 'changedetection'));
    if (page.length < 1000) break;
  }
  return monitors;
};

/** The checks of one monitor that raised an alert, newest first. */
const alertsOf = async (z, monitor, limit = 50) => {
  const response = await z.request({
    url: `${AGENTS_API}/results/${encodeURIComponent(monitor.agent_id)}`,
    params: { limit },
    skipThrowForStatus: true,
  });
  // A monitor that has not run yet answers 404
  if (response.status === 404) return [];
  if (response.status >= 400) {
    const message = response.data && response.data.message ? response.data.message : `HTTP ${response.status}`;
    throw new z.errors.Error(`Agenty: ${message}`, `HTTP_${response.status}`, response.status);
  }
  return (response.data.result || [])
    .filter((row) => Number(row.is_triggered) === 1 || (row.is_triggered === undefined && Number(row.is_changed) === 1))
    .map((row) => ({
      id: row.id,
      monitor_id: monitor.agent_id,
      monitor_name: monitor.name,
      url: row.url,
      summary: row.changes,
      content: row.content,
      screenshot: row.screenshot,
      thumbnail: row.thumbnail,
      http_status: row.status,
      checked_at: row.timestamp,
      job_id: row.job_id,
      link: `https://cloud.agenty.com/agents/changedetection/${monitor.agent_id}`,
    }));
};

module.exports.listMonitors = listMonitors;
module.exports.alertsOf = alertsOf;
