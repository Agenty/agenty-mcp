'use strict';

const { listMonitors, alertsOf } = require('../lib/monitor');

const MAX_MONITORS = 25;

module.exports = {
  key: 'change_detected',
  noun: 'Change',
  display: {
    label: 'Change Detected',
    description:
      'Triggers when a website monitor finds a meaningful change, such as a new price, tender, policy clause or product. Includes the AI summary and a screenshot.',
  },
  operation: {
    inputFields: [
      {
        key: 'monitor_id',
        label: 'Monitor',
        dynamic: 'monitor_list.agent_id.name',
        required: false,
        helpText:
          'Leave empty to trigger for your 25 newest monitors. Create monitors with the **Create Website Monitor**, **Price Change Alert**, **Tender & RFP Watch** or **Policy & Terms Change Alert** actions, or in [Agenty](https://cloud.agenty.com).',
      },
    ],
    perform: async (z, bundle) => {
      const id = bundle.inputData.monitor_id;
      const all = await listMonitors(z);
      const monitors = id ? all.filter((m) => m.agent_id === id) : all.slice(0, MAX_MONITORS);
      if (id && monitors.length === 0) {
        throw new z.errors.Error(`No website monitor with ID ${id} in this Agenty account.`, 'NotFound', 404);
      }
      const alerts = (await Promise.all(monitors.map((m) => alertsOf(z, m)))).flat();
      return alerts.sort((a, b) => Number(b.id) - Number(a.id));
    },
    sample: {
      id: 170460,
      monitor_id: 'midw29rggw',
      monitor_name: 'Price change: 100g silver bar',
      url: 'https://scrapingsandbox.com',
      summary: 'Price changed from $17.60 to $17.65',
      content: '$17.65 Inclusive of all taxes',
      screenshot: 'https://cdn.agenty.com/screenshots/2026-12-17/midw29rggw_scrapingsandbox-com.png',
      thumbnail: 'https://cdn.agenty.com/thumbnails/2026-12-17/midw29rggw_scrapingsandbox-com.webp',
      http_status: 200,
      checked_at: '2026-12-17T00:00:48.587Z',
      job_id: 6446826,
      link: 'https://cloud.agenty.com/agents/changedetection/midw29rggw',
    },
    outputFields: [
      { key: 'summary', label: 'What Changed' },
      { key: 'monitor_name', label: 'Monitor' },
      { key: 'url', label: 'Page URL' },
      { key: 'content', label: 'New Content' },
      { key: 'screenshot', label: 'Screenshot URL' },
      { key: 'checked_at', label: 'Checked At', type: 'datetime' },
      { key: 'monitor_id', label: 'Monitor ID' },
      { key: 'link', label: 'Open in Agenty' },
    ],
  },
};
