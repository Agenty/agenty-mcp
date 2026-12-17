/** Alert rules (AI goals) for the ready-made website monitors. */

export const priceGoal = (product?: string) =>
	`Alert only when the price${product ? ` of ${product}` : ''} changes, goes on sale or the product goes out of stock. ` +
	'Say the old and the new price. Ignore reviews, ratings, ads, dates and other page changes.';

export const tenderGoal = (keywords: string[]) =>
	'Alert only when a new tender, RFP, RFQ, bid or procurement notice is listed' +
	(keywords.length ? ` that matches any of: ${keywords.join(', ')}` : '') +
	'. Give its title, the buyer and the closing date when shown. Ignore deadline countdowns, page counters and removed or expired notices.';

export const POLICY_GOAL =
	'Alert when the meaning of this policy changes: a clause, right, fee, limit or obligation is added, removed or reworded. ' +
	'Say which section changed and summarize the change in plain English. Ignore formatting, typo fixes, navigation, and a changed "last updated" date on its own.';

/** A cron at the current UTC minute, so monitors don't all run at once. */
export const scheduleFor = (frequency: string, now = new Date()) => {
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

export const hostOf = (url: string) => {
	try {
		return new URL(url).hostname.replace(/^www\./, '');
	} catch {
		return url;
	}
};

export const toList = (value: unknown): string[] =>
	String(value ?? '')
		.split(/[\n,]+/)
		.map((s) => s.trim())
		.filter(Boolean);
