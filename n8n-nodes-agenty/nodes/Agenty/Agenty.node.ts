import { NodeConnectionTypes, type INodeType, type INodeTypeDescription } from 'n8n-workflow';
import { agentDescription } from './resources/agent';
import { jobDescription } from './resources/job';
import { pageDescription } from './resources/page';

export class Agenty implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Agenty',
		name: 'agenty',
		icon: { light: 'file:agenty.svg', dark: 'file:agenty.dark.svg' },
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description:
			'Scrape web pages in a real browser, convert them to Markdown, extract data and run Agenty scraping agents',
		defaults: {
			name: 'Agenty',
		},
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [
			{
				name: 'agentyApi',
				required: true,
			},
		],
		requestDefaults: {
			baseURL: 'https://api.agenty.ai/v1',
			headers: {
				Accept: 'application/json',
				'Content-Type': 'application/json',
			},
		},
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Page',
						value: 'page',
						description: 'Load a web page and get its content or data',
					},
					{
						name: 'Agent',
						value: 'agent',
						description: 'Scraping, crawling and change detection agents in your account',
					},
					{
						name: 'Job',
						value: 'job',
						description: 'Agent runs and their scraped results',
					},
				],
				default: 'page',
			},
			...pageDescription,
			...agentDescription,
			...jobDescription,
		],
	};
}
