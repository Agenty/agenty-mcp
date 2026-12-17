'use strict';

// Live tests against the Agenty API. They run only with AGENTY_API_KEY set
// and use a few credits: npm test
const { test, describe } = require('node:test');
const assert = require('node:assert');
const zapier = require('zapier-platform-core');
const App = require('../index');

const appTester = zapier.createAppTester(App);
const key = process.env.AGENTY_API_KEY;
const PAGE = 'https://scrapingsandbox.com';
const bundle = (inputData) => ({ authData: { api_key: key }, inputData });
const run = (path, inputData) => appTester(path, bundle(inputData));

describe('agenty live', { skip: !key && 'set AGENTY_API_KEY to run' }, () => {
  test('authentication test accepts the key', async () => {
    const res = await appTester(App.authentication.test, bundle({}));
    assert.ok(res);
  });

  test('a wrong key is a reconnect error', async () => {
    await assert.rejects(
      appTester(App.authentication.test, { authData: { api_key: 'not-a-key' }, inputData: {} }),
      /rejected the API key/,
    );
  });

  test('markdown', async () => {
    const out = await run(App.creates.markdown.operation.perform, { url: PAGE });
    assert.strictEqual(typeof out.markdown, 'string');
    assert.ok(out.markdown.length > 0);
  });

  test('extract with AI', async () => {
    const out = await run(App.creates.extract.operation.perform, {
      url: PAGE,
      fields: [
        { name: 'name', type: 'string' },
        { name: 'price', type: 'number' },
      ],
    });
    assert.ok(out.count > 0, JSON.stringify(out).slice(0, 300));
    assert.ok('name' in out.items[0]);
  });

  test('extract with a prompt only unwraps the list', async () => {
    const out = await run(App.creates.extract.operation.perform, {
      url: PAGE,
      prompt: 'every product with its name and price',
    });
    assert.ok(out.count > 1, JSON.stringify(out).slice(0, 300));
  });

  test('scrape without rendering', async () => {
    const out = await run(App.creates.scrape.operation.perform, {
      url: PAGE,
      render: false,
      fields: [{ name: 'title', selector: 'h1' }],
    });
    assert.ok('title' in out);
  });

  test('links', async () => {
    const out = await run(App.creates.links.operation.perform, { url: PAGE, filter: 'internal' });
    assert.ok(Array.isArray(out.links));
  });

  test('emails', async () => {
    const out = await run(App.creates.emails.operation.perform, { urls: [PAGE] });
    assert.ok(Array.isArray(out.emails));
    assert.ok(Array.isArray(out.pages));
  });

  test('sitemap', async () => {
    const out = await run(App.creates.sitemap.operation.perform, { url: `${PAGE}/sitemap.xml` });
    assert.ok(Array.isArray(out.links));
  });

  test('redirects', async () => {
    const out = await run(App.creates.redirects.operation.perform, { url: 'http://scrapingsandbox.com' });
    assert.strictEqual(typeof out.finalUrl, 'string');
  });

  test('screenshot returns a link', async () => {
    const out = await run(App.creates.screenshot.operation.perform, { url: PAGE });
    assert.match(out.image_url, /^https:\/\//);
  });

  test('a bad url is a readable error', async () => {
    await assert.rejects(run(App.creates.markdown.operation.perform, { url: 'not a url' }));
  });

  test('agents, jobs and results', async () => {
    const agents = await run(App.triggers.new_agent.operation.perform, {});
    assert.ok(agents.length > 0 && agents[0].id);
    const found = await run(App.searches.find_agent.operation.perform, { name: agents[0].name });
    assert.ok(found.some((a) => a.agent_id === agents[0].agent_id));

    const jobs = await run(App.triggers.job_list.operation.perform, {});
    assert.ok(jobs.length > 0 && jobs[0].label);
    const finished = await run(App.triggers.job_finished.operation.perform, { status: 'completed' });
    assert.ok(finished.every((j) => j.status === 'completed' && j.id === j.job_id));

    if (finished.length) {
      const job = await run(App.searches.find_job.operation.perform, { job_id: finished[0].job_id });
      assert.strictEqual(job[0].job_id, finished[0].job_id);
      const result = await run(App.creates.get_job_result.operation.perform, { job_id: finished[0].job_id, limit: 5 });
      assert.ok(Array.isArray(result.rows));
      assert.ok(result.returned <= 5);
    }
  });
});
