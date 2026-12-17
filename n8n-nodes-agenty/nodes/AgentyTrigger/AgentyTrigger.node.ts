import {
	NodeApiError,
	NodeConnectionTypes,
	type JsonObject,
	type IDataObject,
	type ILoadOptionsFunctions,
	type INodeExecutionData,
	type INodePropertyOptions,
	type INodeType,
	type INodeTypeDescription,
	type IPollFunctions,
} from 'n8n-workflow';

const API_V2 = 'https://api.agenty.com/v2';
const MAX_MONITORS = 25;

type Agent = { agent_id: string; name: string; type: string };

async function request(this: IPollFunctions | ILoadOptionsFunctions, url: string, qs: IDataObject = {}) {
	return (await this.helpers.httpRequestWithAuthentication.call(this, 'agentyApi', {
		method: 'GET',
		url: `${API_V2}${url}`,
		qs,
		json: true,
	})) as IDataObject;
}

/** Every change detection agent in the account, newest first. */
async function listMonitors(this: IPollFunctions | ILoadOptionsFunctions): Promise<Agent[]> {
	const monitors: Agent[] = [];
	for (let offset = 0; offset < 5000; offset += 1000) {
		const page = ((await request.call(this, '/agents', { limit: 1000, offset })).result as Agent[]) || [];
		monitors.push(...page.filter((agent) => agent.type === 'changedetection'));
		if (page.length < 1000) break;
	}
	return monitors;
}

/** The checks of one monitor that raised an alert, newest first. */
async function alertsOf(this: IPollFunctions, monitor: Agent): Promise<IDataObject[]> {
	let body: IDataObject;
	try {
		body = await request.call(this, `/results/${encodeURIComponent(monitor.agent_id)}`, { limit: 50 });
	} catch (error) {
		// A monitor that has not run yet answers 404
		if ((error as { httpCode?: string }).httpCode === '404') return [];
		throw new NodeApiError(this.getNode(), error as JsonObject);
	}
	return ((body.result as IDataObject[]) || [])
		.filter((row) => Number(row.is_triggered) === 1)
		.map((row) => ({
			id: row.id,
			monitor_id: monitor.agent_id,
			monitor_name: monitor.name,
			url: row.url,
			summary: row.changes,
			content: row.content,
			screenshot: row.screenshot,
			http_status: row.status,
			checked_at: row.timestamp,
			job_id: row.job_id,
			link: `https://cloud.agenty.com/agents/changedetection/${monitor.agent_id}`,
		}));
}

export class AgentyTrigger implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Agenty Trigger',
		name: 'agentyTrigger',
		icon: { light: 'file:agenty.svg', dark: 'file:agenty.dark.svg' },
		group: ['trigger'],
		version: 1,
		subtitle: 'Change detected',
		description:
			'Starts the workflow when an Agenty website monitor detects a meaningful change: a new price, tender, policy clause or product',
		defaults: { name: 'Agenty Trigger' },
		polling: true,
		inputs: [],
		outputs: [NodeConnectionTypes.Main],
		credentials: [{ name: 'agentyApi', required: true }],
		properties: [
			{
				displayName: 'Event',
				name: 'event',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Change Detected',
						value: 'changeDetected',
						description: 'A website monitor found a meaningful change',
					},
				],
				default: 'changeDetected',
			},
			{
				displayName: 'Filters',
				name: 'filters',
				type: 'collection',
				placeholder: 'Add Filter',
				default: {},
				description: 'Without a monitor filter, the trigger watches your 25 newest monitors',
				options: [
					{
						displayName: 'Monitor Name or ID',
						name: 'monitorId',
						type: 'options',
						default: '',
						description:
							'Only this monitor. Create monitors with the Agenty node (Monitor resource). Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>.',
						typeOptions: { loadOptionsMethod: 'getMonitors' },
					},
				],
			},
		],
	};

	methods = {
		loadOptions: {
			async getMonitors(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
				const monitors = await listMonitors.call(this);
				return monitors
					.map((m) => ({ name: m.name, value: m.agent_id }))
					.sort((a, b) => a.name.localeCompare(b.name));
			},
		},
	};

	async poll(this: IPollFunctions): Promise<INodeExecutionData[][] | null> {
		const filters = this.getNodeParameter('filters', {}) as IDataObject;
		const monitorId = (filters.monitorId as string) || '';
		const all = await listMonitors.call(this);
		const monitors = monitorId ? all.filter((m) => m.agent_id === monitorId) : all.slice(0, MAX_MONITORS);
		const alerts = (await Promise.all(monitors.map((m) => alertsOf.call(this, m))))
			.flat()
			.sort((a, b) => Number(b.id) - Number(a.id));

		const state = this.getWorkflowStaticData('node');
		const lastId = Number(state.lastId ?? 0);
		const newest = alerts.length ? Number(alerts[0].id) : lastId;

		if (this.getMode() === 'manual') {
			// A test run shows the latest alert so the fields can be mapped
			return alerts.length ? [this.helpers.returnJsonArray([alerts[0]])] : null;
		}
		if (!state.lastId) {
			// First poll: remember where we are, don't replay old alerts
			state.lastId = newest;
			return null;
		}
		const fresh = alerts.filter((a) => Number(a.id) > lastId);
		state.lastId = Math.max(lastId, newest);
		return fresh.length ? [this.helpers.returnJsonArray(fresh.reverse())] : null;
	}
}
