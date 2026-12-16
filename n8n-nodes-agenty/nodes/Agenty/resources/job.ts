import type { INodeProperties } from 'n8n-workflow';
import { agentIdField, API_V2 } from './agent';

const forJob = (operation: string[]) => ({ resource: ['job'], operation });

const jobPath = (suffix = '') => `=/jobs/{{ encodeURIComponent($parameter.jobId) }}${suffix}`;

const offsetPagination = {
	pagination: {
		type: 'offset' as const,
		properties: {
			limitParameter: 'limit',
			offsetParameter: 'offset',
			pageSize: 1000,
			type: 'query' as const,
			rootProperty: 'result',
		},
	},
};

export const jobDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['job'] } },
		options: [
			{
				name: 'Get',
				value: 'get',
				action: 'Get a job',
				description: 'Get the status and page counts of a job',
				routing: { request: { method: 'GET', baseURL: API_V2, url: jobPath() } },
			},
			{
				name: 'Get Many',
				value: 'getAll',
				action: 'Get many jobs',
				description: 'List jobs, newest first, optionally for one agent',
				routing: {
					request: { method: 'GET', baseURL: API_V2, url: '/jobs' },
					send: { paginate: '={{ $parameter.returnAll }}' },
					operations: offsetPagination,
					output: {
						postReceive: [{ type: 'rootProperty', properties: { property: 'result' } }],
					},
				},
			},
			{
				name: 'Get Result',
				value: 'getResult',
				action: 'Get the scraped data of a job',
				description: 'Get the rows a job scraped, one item per row',
				routing: {
					request: { method: 'GET', baseURL: API_V2, url: jobPath('/result') },
					send: { paginate: '={{ $parameter.returnAll }}' },
					operations: offsetPagination,
					output: {
						postReceive: [{ type: 'rootProperty', properties: { property: 'result' } }],
					},
				},
			},
			{
				name: 'Start',
				value: 'start',
				action: 'Start a job',
				description: 'Run an agent in the cloud and get a job ID to track it',
				routing: { request: { method: 'POST', baseURL: API_V2, url: '/jobs/start' } },
			},
			{
				name: 'Stop',
				value: 'stop',
				action: 'Stop a job',
				description: 'Stop a running job',
				routing: { request: { method: 'GET', baseURL: API_V2, url: jobPath('/stop') } },
			},
		],
		default: 'start',
	},
	{
		...agentIdField(forJob(['start'])),
		routing: { send: { type: 'body', property: 'agent_id' } },
	},
	{
		displayName: 'Start Options',
		name: 'startOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: { show: forJob(['start']) },
		options: [
			{
				displayName: 'Max Inputs',
				name: 'max_inputs',
				type: 'number',
				typeOptions: { minValue: 1, maxValue: 100000 },
				default: 10,
				description: 'Test run: process only the first N input URLs or rows',
				routing: { send: { type: 'body', property: 'max_inputs' } },
			},
			{
				displayName: 'Max Pages',
				name: 'max_pages',
				type: 'number',
				typeOptions: { minValue: 1, maxValue: 100000 },
				default: 10,
				description: 'Test run: crawling agents stop after N pages',
				routing: { send: { type: 'body', property: 'max_pages' } },
			},
		],
	},
	{
		displayName: 'Job ID',
		name: 'jobId',
		type: 'string',
		required: true,
		default: '',
		description: 'The job ID returned by Start, or shown on the Jobs tab of the agent',
		displayOptions: { show: forJob(['get', 'getResult', 'stop']) },
	},
	{
		displayName: 'Collection',
		name: 'collection',
		type: 'number',
		typeOptions: { minValue: 1 },
		default: 1,
		description: 'Result collection number, for agents that save more than one collection',
		displayOptions: { show: forJob(['getResult']) },
		routing: { send: { type: 'query', property: 'collection' } },
	},
	{
		displayName: 'Return All',
		name: 'returnAll',
		type: 'boolean',
		default: false,
		description: 'Whether to return all results or only up to a given limit',
		displayOptions: { show: forJob(['getAll', 'getResult']) },
	},
	{
		displayName: 'Limit',
		name: 'limit',
		type: 'number',
		typeOptions: { minValue: 1, maxValue: 1000 },
		default: 50,
		description: 'Max number of results to return',
		displayOptions: { show: { ...forJob(['getAll', 'getResult']), returnAll: [false] } },
		routing: { send: { type: 'query', property: 'limit' } },
	},
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: { show: forJob(['getAll']) },
		options: [
			{
				displayName: 'Agent ID',
				name: 'agent_id',
				type: 'string',
				default: '',
				description: 'Only jobs of this agent',
				routing: { send: { type: 'query', property: 'agent_id' } },
			},
		],
	},
];
