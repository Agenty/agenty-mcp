'use strict';

const { test, describe } = require('node:test');
const assert = require('node:assert');
const zapier = require('zapier-platform-core');
const App = require('../index');
const { scheduleFor, priceGoal } = require('../lib/monitor');

const appTester = zapier.createAppTester(App);
const key = process.env.AGENTY_API_KEY;
const bundle = (inputData) => ({ authData: { api_key: key }, inputData });

describe('monitor helpers', () => {
  test('schedules run at the current minute', () => {
    const at = new Date(Date.UTC(2026, 11, 17, 9, 7));
    assert.strictEqual(scheduleFor('hourly', at).cron, '7 * * * *');
    assert.strictEqual(scheduleFor('every_6_hours', at).cron, '7 */6 * * *');
    assert.strictEqual(scheduleFor('daily', at).cron, '7 9 * * *');
    assert.strictEqual(scheduleFor(undefined, at).cron, '7 9 * * *');
    assert.strictEqual(scheduleFor('weekly', at).cron, '7 9 * * 4');
  });

  test('the price goal names the product only when given', () => {
    assert.match(priceGoal('100g silver bar'), /price of 100g silver bar changes/);
    assert.match(priceGoal(''), /^Alert only when the price changes/);
  });
});

describe('monitors live', { skip: !key && 'set AGENTY_API_KEY to run' }, () => {
  test('monitor dropdown lists only monitors', async () => {
    const list = await appTester(App.triggers.monitor_list.operation.perform, bundle({}));
    assert.ok(Array.isArray(list));
    for (const m of list) assert.ok(m.id && m.name);
  });

  test('change detected returns alerts with a summary, newest first', async () => {
    const list = await appTester(App.triggers.monitor_list.operation.perform, bundle({}));
    if (!list.length) return;
    const alerts = await appTester(App.triggers.change_detected.operation.perform, bundle({ monitor_id: list[0].id }));
    assert.ok(Array.isArray(alerts));
    for (let i = 1; i < alerts.length; i++) assert.ok(Number(alerts[i - 1].id) > Number(alerts[i].id));
    for (const a of alerts) assert.ok(a.id && a.monitor_id === list[0].id && 'summary' in a);
  });

  test('change detected for all monitors', async () => {
    const alerts = await appTester(App.triggers.change_detected.operation.perform, bundle({}));
    assert.ok(Array.isArray(alerts));
  });

  test(
    'create website monitor saves config and schedule, then is deleted',
    { skip: process.env.AGENTY_LIVE_WRITE !== '1' && 'set AGENTY_LIVE_WRITE=1 to create a test monitor' },
    async () => {
      const out = await appTester(
        App.creates.create_monitor.operation.perform,
        bundle({
          url: 'https://scrapingsandbox.com',
          goal: 'a new product is listed',
          name: 'Zapier integration test monitor (safe to delete)',
          frequency: 'weekly',
        }),
      );
      const z = { request: (o) => appTester(async (zz) => (await zz.request(o)).data, bundle({})) };
      try {
        assert.ok(out.monitor_id);
        assert.match(out.schedule, /Every week/);
        const agent = await z.request({ url: `https://api.agenty.com/v2/agents/${out.monitor_id}` });
        assert.strictEqual(agent.type, 'changedetection');
        assert.strictEqual(agent.config.goal, 'a new product is listed');
        assert.strictEqual(agent.config.ai_judge, true);
        assert.strictEqual(agent.config.emails, null);
      } finally {
        await z.request({ url: `https://api.agenty.com/v2/agents/${out.monitor_id}`, method: 'DELETE' });
      }
    },
  );
});
