import type { INodeProperties } from 'n8n-workflow';

export const API_V2 = 'https://api.agenty.com/v2';

/** Agent picker shared by the Agent and Job resources: lists the account's agents by name */
export const agentIdField = (show: Record<string, string[]>): INodeProperties => ({
	displayName: 'Agent Name or ID',
	name: 'agentId',
	type: 'options',
	required: true,
	default: '',
	description:
		'Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>',
	displayOptions: { show },
	typeOptions: {
		loadOptions: {
			routing: {
				request: { method: 'GET', baseURL: API_V2, url: '/agents', qs: { limit: 1000 } },
				output: {
					postReceive: [
						{ type: 'rootProperty', properties: { property: 'result' } },
						{
							type: 'setKeyValue',
							properties: {
								name: '={{$responseItem.name}}',
								value: '={{$responseItem.agent_id}}',
							},
						},
						{ type: 'sort', properties: { key: 'name' } },
					],
				},
			},
		},
	},
});

const forAgent = (operation: string[]) => ({ resource: ['agent'], operation });

export const agentDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['agent'] } },
		options: [
			{
				name: 'Get',
				value: 'get',
				action: 'Get an agent',
				description: 'Get the settings and last job of an agent',
				routing: {
					request: {
						method: 'GET',
						baseURL: API_V2,
						url: '=/agents/{{ encodeURIComponent($parameter.agentId) }}',
					},
				},
			},
			{
				name: 'Get Many',
				value: 'getAll',
				action: 'Get many agents',
				description: 'List the scraping, crawling and change detection agents in your account',
				routing: {
					request: { method: 'GET', baseURL: API_V2, url: '/agents' },
					send: { paginate: '={{ $parameter.returnAll }}' },
					operations: {
						pagination: {
							type: 'offset',
							properties: {
								limitParameter: 'limit',
								offsetParameter: 'offset',
								pageSize: 100,
								type: 'query',
								rootProperty: 'result',
							},
						},
					},
					output: {
						postReceive: [{ type: 'rootProperty', properties: { property: 'result' } }],
					},
				},
			},
		],
		default: 'getAll',
	},
	agentIdField(forAgent(['get'])),
	{
		displayName: 'Return All',
		name: 'returnAll',
		type: 'boolean',
		default: false,
		description: 'Whether to return all results or only up to a given limit',
		displayOptions: { show: forAgent(['getAll']) },
	},
	{
		displayName: 'Limit',
		name: 'limit',
		type: 'number',
		typeOptions: { minValue: 1, maxValue: 1000 },
		default: 50,
		description: 'Max number of results to return',
		displayOptions: { show: { ...forAgent(['getAll']), returnAll: [false] } },
		routing: { send: { type: 'query', property: 'limit' } },
	},
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: { show: forAgent(['getAll']) },
		options: [
			{
				displayName: 'Search',
				name: 'search',
				type: 'string',
				default: '',
				description: 'Keyword to match against agent names',
				routing: { send: { type: 'query', property: 'search' } },
			},
			{
				displayName: 'Last Job Status',
				name: 'status',
				type: 'options',
				options: [
					{ name: 'Failed', value: 'failed' },
					{ name: 'Pending (Never Ran)', value: 'pending' },
					{ name: 'Running', value: 'running' },
				],
				default: 'running',
				routing: { send: { type: 'query', property: 'status' } },
			},
		],
	},
];
