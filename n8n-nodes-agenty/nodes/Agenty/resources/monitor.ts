import type {
	IDataObject,
	IExecuteSingleFunctions,
	IHttpRequestOptions,
	IN8nHttpFullResponse,
	INodeExecutionData,
	INodeProperties,
} from 'n8n-workflow';
import { API_V2 } from './agent';
import { hostOf, POLICY_GOAL, priceGoal, scheduleFor, tenderGoal, toList } from '../monitorPresets';

const CREATE_OPERATIONS = ['create', 'priceAlert', 'competitorPrice', 'tenderWatch', 'policyAlert'];
const forMonitor = (operation: string[]) => ({ show: { resource: ['monitor'], operation } });

const param = (ctx: IExecuteSingleFunctions, name: string, fallback: unknown = '') =>
	ctx.getNodeParameter(name, fallback) as never;

/** Builds the change detection agent for the chosen monitor operation. */
async function buildMonitor(
	this: IExecuteSingleFunctions,
	requestOptions: IHttpRequestOptions,
): Promise<IHttpRequestOptions> {
	const operation = this.getNodeParameter('operation') as string;
	const url = param(this, 'url') as string;
	const options = param(this, 'monitorOptions', {}) as IDataObject;
	let goal = '';
	let name = '';
	let selector = 'body';
	let keywords: string[] = [];
	let cooldown = 0;

	switch (operation) {
		case 'create':
			goal = param(this, 'goal');
			selector = (param(this, 'selector') as string) || 'body';
			keywords = toList(options.keywords);
			cooldown = options.cooldownMinutes === undefined ? 60 : Number(options.cooldownMinutes);
			name = `Monitor: ${hostOf(url)}`;
			break;
		case 'priceAlert':
		case 'competitorPrice': {
			const product = param(this, 'product') as string;
			goal = priceGoal(product);
			selector = (param(this, 'selector') as string) || 'body';
			name =
				operation === 'priceAlert'
					? `Price change: ${product || hostOf(url)}`
					: `Competitor price: ${product} at ${hostOf(url)}`;
			break;
		}
		case 'tenderWatch': {
			const words = toList(param(this, 'tenderKeywords'));
			goal = tenderGoal(words);
			name = `Tender watch: ${words.length ? `${words.slice(0, 3).join(', ')} at ` : ''}${hostOf(url)}`;
			break;
		}
		case 'policyAlert':
			goal = POLICY_GOAL;
			selector = (param(this, 'selector') as string) || 'body';
			name = `Policy change: ${hostOf(url)}`;
			break;
	}

	const emails = toList(options.emails).slice(0, 5);
	requestOptions.body = {
		name: String(options.name || name).slice(0, 100),
		type: 'changedetection',
		config: {
			url,
			selector,
			extract: 'TEXT',
			attribute: null,
			keywords,
			keywords_change: (options.keywordsChange as string) || 'added',
			goal: goal || null,
			ai_judge: Boolean(goal),
			cooldown_minutes: cooldown,
			webhook_url: null,
			emails: emails.length ? emails.join(',') : null,
		},
	};
	return requestOptions;
}

/** Schedules the new monitor and returns a short summary of it. */
async function scheduleMonitor(
	this: IExecuteSingleFunctions,
	items: INodeExecutionData[],
	response: IN8nHttpFullResponse,
): Promise<INodeExecutionData[]> {
	const agent = response.body as IDataObject;
	const options = this.getNodeParameter('monitorOptions', {}) as IDataObject;
	const schedule = scheduleFor((options.frequency as string) || 'daily');
	await this.helpers.httpRequestWithAuthentication.call(this, 'agentyApi', {
		method: 'PUT',
		url: `${API_V2}/scheduler/${encodeURIComponent(String(agent.agent_id))}`,
		body: { type: 'cron', expression: schedule.cron, description: schedule.description },
		json: true,
	});
	const config = (agent.config as IDataObject) || {};
	return [
		{
			json: {
				monitor_id: agent.agent_id,
				name: agent.name,
				url: config.url,
				watching: config.selector,
				goal: config.goal,
				schedule: schedule.description,
				link: `https://cloud.agenty.com/agents/changedetection/${agent.agent_id}`,
			},
		},
	];
}

/** Keeps the checks that raised an alert; a monitor that never ran has none. */
async function alertsOnly(
	this: IExecuteSingleFunctions,
	items: INodeExecutionData[],
	response: IN8nHttpFullResponse,
): Promise<INodeExecutionData[]> {
	if (response.statusCode === 404) return [];
	if (response.statusCode >= 400) {
		const body = response.body as IDataObject;
		throw new Error(`Agenty: ${body?.message ?? `HTTP ${response.statusCode}`}`);
	}
	const monitorId = this.getNodeParameter('monitorId') as string;
	const rows = ((response.body as IDataObject).result as IDataObject[]) || [];
	return rows
		.filter((row) => Number(row.is_triggered) === 1)
		.map((row) => ({
			json: {
				id: row.id,
				monitor_id: monitorId,
				url: row.url,
				summary: row.changes,
				content: row.content,
				screenshot: row.screenshot,
				http_status: row.status,
				checked_at: row.timestamp,
				job_id: row.job_id,
			},
		}));
}

const createRouting = {
	request: { method: 'POST' as const, baseURL: API_V2, url: '/agents', qs: { start: 1 } },
	send: { preSend: [buildMonitor] },
	output: { postReceive: [scheduleMonitor] },
};

const urlField = (displayName: string, description: string): INodeProperties => ({
	displayName,
	name: 'url',
	type: 'string',
	required: true,
	default: '',
	placeholder: 'https://scrapingsandbox.com',
	description,
	displayOptions: forMonitor(CREATE_OPERATIONS),
});

export const monitorDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['monitor'] } },
		options: [
			{
				name: 'Create',
				value: 'create',
				action: 'Create a website monitor',
				description: 'Watch a page or part of it and get alerts when something meaningful changes',
				routing: createRouting,
			},
			{
				name: 'Create Policy Change Alert',
				value: 'policyAlert',
				action: 'Create a policy and terms change alert',
				description: 'Watch a terms, privacy or regulation page and get a plain-English summary of each change',
				routing: createRouting,
			},
			{
				name: 'Create Price Change Alert',
				value: 'priceAlert',
				action: 'Create a price change alert',
				description: 'Watch a product page and get the old and new price when it changes',
				routing: createRouting,
			},
			{
				name: 'Create Tender Watch',
				value: 'tenderWatch',
				action: 'Create a tender and RFP watch',
				description: 'Watch a procurement page for new tenders, RFPs and bids matching your keywords',
				routing: createRouting,
			},
			{
				name: 'Get Changes',
				value: 'getChanges',
				action: 'Get the changes of a monitor',
				description: 'Get the alerts a monitor raised, newest first, with the AI summary and a screenshot',
				routing: {
					request: {
						method: 'GET',
						baseURL: API_V2,
						url: '=/results/{{ encodeURIComponent($parameter.monitorId) }}',
						qs: { limit: '={{ $parameter.changesLimit }}' },
						ignoreHttpStatusErrors: true,
					},
					output: { postReceive: [alertsOnly] },
				},
			},
			{
				name: 'Monitor Competitor Price',
				value: 'competitorPrice',
				action: 'Monitor a competitor price',
				description: 'Watch a competitor product page; run once per competitor URL',
				routing: createRouting,
			},
		],
		default: 'create',
	},
	{
		displayName: 'Monitor Name or ID',
		name: 'monitorId',
		type: 'options',
		required: true,
		default: '',
		description:
			'Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>',
		typeOptions: {
			loadOptions: {
				routing: {
					request: { method: 'GET', baseURL: API_V2, url: '/agents', qs: { limit: 1000 } },
					output: {
						postReceive: [
							{ type: 'rootProperty', properties: { property: 'result' } },
							{ type: 'filter', properties: { pass: '={{ $responseItem.type === "changedetection" }}' } },
							{
								type: 'setKeyValue',
								properties: { name: '={{$responseItem.name}}', value: '={{$responseItem.agent_id}}' },
							},
							{ type: 'sort', properties: { key: 'name' } },
						],
					},
				},
			},
		},
		displayOptions: forMonitor(['getChanges']),
	},
	{
		displayName: 'Limit',
		name: 'changesLimit',
		type: 'number',
		typeOptions: { minValue: 1, maxValue: 1000 },
		default: 50,
		description: 'How many recent checks to look at for alerts',
		displayOptions: forMonitor(['getChanges']),
	},
	{
		...urlField('URL', 'The page to watch'),
		displayOptions: forMonitor(['create']),
	},
	{
		...urlField('Product Page URL', 'The product page to watch'),
		displayOptions: forMonitor(['priceAlert']),
	},
	{
		...urlField('Competitor Product URL', 'One competitor product page. Map a list of URLs to create one monitor per item.'),
		displayOptions: forMonitor(['competitorPrice']),
	},
	{
		...urlField('Tender Page URL', 'The page that lists open tenders, ideally filtered to your category or region'),
		displayOptions: forMonitor(['tenderWatch']),
	},
	{
		...urlField('Policy Page URL', "A terms of service, privacy policy or regulator's guidance page"),
		displayOptions: forMonitor(['policyAlert']),
	},
	{
		displayName: 'Alert Me When',
		name: 'goal',
		type: 'string',
		typeOptions: { rows: 2 },
		default: '',
		placeholder: 'a new product is listed',
		description:
			'What matters, in plain English. Turns on the AI filter, which ignores noise and writes a one-line summary of each change.',
		displayOptions: forMonitor(['create']),
	},
	{
		displayName: 'Product Name',
		name: 'product',
		type: 'string',
		default: '',
		required: true,
		placeholder: 'Wireless Mouse',
		description: 'The product you track, used in the alert rule and the monitor name',
		displayOptions: forMonitor(['competitorPrice']),
	},
	{
		displayName: 'Product Name',
		name: 'product',
		type: 'string',
		default: '',
		placeholder: 'Wireless Mouse',
		description: 'Optional. Helps when the page lists several products.',
		displayOptions: forMonitor(['priceAlert']),
	},
	{
		displayName: 'Keywords',
		name: 'tenderKeywords',
		type: 'string',
		default: '',
		placeholder: 'web development, CCTV',
		description: 'Your sector or services, comma-separated. Leave empty for every new tender.',
		displayOptions: forMonitor(['tenderWatch']),
	},
	{
		displayName: 'Part of the Page to Watch',
		name: 'selector',
		type: 'string',
		default: '',
		placeholder: '.price',
		description: 'Optional CSS selector. Leave empty to watch the whole page.',
		displayOptions: forMonitor(['create', 'priceAlert', 'competitorPrice', 'policyAlert']),
	},
	{
		displayName: 'Options',
		name: 'monitorOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: forMonitor(CREATE_OPERATIONS),
		options: [
			{
				displayName: 'Also Email Alerts To',
				name: 'emails',
				type: 'string',
				default: '',
				description: 'Up to 5 addresses, comma-separated. Leave empty to handle alerts in n8n with the Agenty Trigger.',
			},
			{
				displayName: 'Check Every',
				name: 'frequency',
				type: 'options',
				options: [
					{ name: 'Day', value: 'daily' },
					{ name: 'Hour', value: 'hourly' },
					{ name: '6 Hours', value: 'every_6_hours' },
					{ name: 'Week', value: 'weekly' },
				],
				default: 'daily',
				description: 'How often the page is checked. Each check uses 5 credits; free plans check once a day.',
			},
			{
				displayName: 'Keywords Must Be',
				name: 'keywordsChange',
				type: 'options',
				options: [
					{ name: 'Added', value: 'added' },
					{ name: 'Removed', value: 'removed' },
				],
				default: 'added',
			},
			{
				displayName: 'Minimum Minutes Between Alerts',
				name: 'cooldownMinutes',
				type: 'number',
				default: 60,
				description: 'Only for Create Monitor. Changes during the cooldown are sent as one digest.',
			},
			{
				displayName: 'Monitor Name',
				name: 'name',
				type: 'string',
				default: '',
			},
			{
				displayName: 'Only Alert on Keywords',
				name: 'keywords',
				type: 'string',
				default: '',
				description: 'Only for Create Monitor. Comma-separated words that must appear (or disappear).',
			},
		],
	},
];
