import type {
	IAuthenticateGeneric,
	Icon,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class AgentyApi implements ICredentialType {
	name = 'agentyApi';

	displayName = 'Agenty API';

	icon: Icon = { light: 'file:agenty.svg', dark: 'file:agenty.dark.svg' };

	documentationUrl =
		'https://github.com/Agenty/agenty-mcp/tree/main/n8n-nodes-agenty#credentials';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			required: true,
			default: '',
			description:
				'Your Agenty API key, from Settings > Developers > API Keys in https://cloud.agenty.com',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Authorization: '=Bearer {{$credentials.apiKey}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://api.agenty.com/v2',
			url: '/agents',
			qs: { limit: 1 },
		},
	};
}
