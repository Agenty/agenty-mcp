'use strict';

const { urlField } = require('../lib/api');
const { frequencyField, emailsField, hostOf, createMonitor, monitorSample, monitorOutputFields } = require('../lib/monitor');

const GOAL =
  'Alert when the meaning of this policy changes: a clause, right, fee, limit or obligation is added, removed or reworded. ' +
  'Say which section changed and summarize the change in plain English. Ignore formatting, typo fixes, navigation, and a changed "last updated" date on its own.';

module.exports = {
  key: 'policy_change_alert',
  noun: 'Policy Alert',
  display: {
    label: 'Create Policy & Terms Change Alert',
    description:
      'Watches a terms of service, privacy policy, pricing terms or regulation page and alerts you with a plain-English summary when its meaning changes.',
  },
  operation: {
    inputFields: [
      { ...urlField, label: 'Policy Page URL', helpText: 'e.g. a vendor\'s terms of service, privacy policy, or a regulator\'s guidance page.' },
      {
        key: 'selector',
        label: 'Policy Text Element',
        required: false,
        helpText: 'Optional CSS selector of the policy text, e.g. `main` or `article`. Leave empty for the whole page.',
      },
      frequencyField,
      emailsField,
    ],
    perform: async (z, bundle) => {
      const input = bundle.inputData;
      return createMonitor(z, {
        url: input.url,
        selector: input.selector,
        goal: GOAL,
        frequency: input.frequency || 'daily',
        emails: input.emails,
        cooldown_minutes: 0,
        name: `Policy change: ${hostOf(input.url)}${(() => {
          try {
            return new URL(input.url).pathname.replace(/\/$/, '');
          } catch (e) {
            return '';
          }
        })()}`,
      });
    },
    sample: { ...monitorSample, name: 'Policy change: scrapingsandbox.com/terms', watching: 'main', goal: GOAL },
    outputFields: monitorOutputFields,
  },
};
