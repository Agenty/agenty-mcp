import type { INodeProperties } from 'n8n-workflow';

/** Operations that load the page in a real browser and accept the shared navigation options */
const BROWSER_OPERATIONS = ['markdown', 'content', 'links', 'scrape', 'extract', 'screenshot', 'pdf'];

const forPage = (operation: string[]) => ({ show: { resource: ['page'], operation } });

const pageOperation: INodeProperties = {
	displayName: 'Operation',
	name: 'operation',
	type: 'options',
	noDataExpression: true,
	displayOptions: { show: { resource: ['page'] } },
	options: [
		{
			name: 'Extract Data With AI',
			value: 'extract',
			action: 'Extract data from a page with AI',
			description: 'Describe the data or name the fields and get structured JSON back',
			routing: { request: { method: 'POST', url: '/extract' } },
		},
		{
			name: 'Find Emails',
			value: 'emails',
			action: 'Find email addresses on pages',
			description: 'Collect the email addresses published on up to 10 pages',
			routing: {
				request: { method: 'POST', url: '/emails' },
				output: { postReceive: [{ type: 'rootProperty', properties: { property: 'result' } }] },
			},
		},
		{
			name: 'Generate PDF',
			value: 'pdf',
			action: 'Generate a PDF of a page',
			description: 'Render a page as a PDF and get a link to the file',
			routing: {
				request: { method: 'POST', url: '/pdf', body: { responseType: 'url' } },
			},
		},
		{
			name: 'Get HTML',
			value: 'content',
			action: 'Get the rendered HTML of a page',
			description: 'Load a page in a real browser and return its HTML after JavaScript has run',
			routing: { request: { method: 'POST', url: '/content' } },
		},
		{
			name: 'Get Links',
			value: 'links',
			action: 'Get the links on a page',
			description: 'Collect every link on a rendered page',
			routing: { request: { method: 'POST', url: '/links' } },
		},
		{
			name: 'Get Markdown',
			value: 'markdown',
			action: 'Convert a page to markdown',
			description: 'Load a page in a real browser and return clean, LLM-ready Markdown',
			routing: { request: { method: 'POST', url: '/markdown' } },
		},
		{
			name: 'Get Sitemap URLs',
			value: 'sitemap',
			action: 'Get page links from a sitemap',
			description: "Discover a site's sitemaps and expand them into a list of page URLs",
			routing: { request: { method: 'POST', url: '/sitemap' } },
		},
		{
			name: 'Scrape Fields',
			value: 'scrape',
			action: 'Scrape fields from a page by CSS selector',
			description: 'Read named fields off a page with CSS selectors',
			routing: { request: { method: 'POST', url: '/scrape' } },
		},
		{
			name: 'Take Screenshot',
			value: 'screenshot',
			action: 'Take a screenshot of a page',
			description: 'Capture a page as a PNG or JPEG and get a link to the image',
			routing: {
				request: { method: 'POST', url: '/screenshot', body: { responseType: 'url' } },
			},
		},
		{
			name: 'Trace Redirects',
			value: 'redirects',
			action: 'Trace the redirects of a URL',
			description: "Follow a URL's redirect chain hop by hop",
			routing: { request: { method: 'POST', url: '/redirects' } },
		},
	],
	default: 'markdown',
};

const url: INodeProperties = {
	displayName: 'URL',
	name: 'url',
	type: 'string',
	required: true,
	default: '',
	placeholder: 'https://example.com',
	description: 'Full URL of the page, including https://',
	displayOptions: forPage([...BROWSER_OPERATIONS, 'redirects']),
	routing: { send: { type: 'body', property: 'url' } },
};

const sitemapUrl: INodeProperties = {
	displayName: 'URL',
	name: 'url',
	type: 'string',
	required: true,
	default: '',
	placeholder: 'https://example.com/sitemap.xml',
	description:
		'A sitemap URL, or a site root such as https://example.com/ to discover its sitemaps from robots.txt',
	displayOptions: forPage(['sitemap']),
	routing: { send: { type: 'body', property: 'url' } },
};

const emailUrls: INodeProperties = {
	displayName: 'URLs',
	name: 'urls',
	type: 'string',
	required: true,
	default: '',
	placeholder: 'https://example.com/contact, https://example.com/about',
	description: 'One to ten page URLs, separated by commas or new lines',
	displayOptions: forPage(['emails']),
	routing: {
		send: {
			type: 'body',
			property: 'urls',
			value: '={{ $value.split(/[\\s,]+/).filter(u => u) }}',
		},
	},
};

const scrapeFields: INodeProperties = {
	displayName: 'Fields',
	name: 'fields',
	type: 'fixedCollection',
	required: true,
	placeholder: 'Add Field',
	default: {},
	typeOptions: { multipleValues: true },
	description: 'The fields to read from the page, up to 32',
	displayOptions: forPage(['scrape']),
	options: [
		{
			displayName: 'Field',
			name: 'field',
			values: [
				{
					displayName: 'All Matches',
					name: 'multiple',
					type: 'boolean',
					default: false,
					description: 'Whether to return every match as a list instead of the first match only',
				},
				{
					displayName: 'Attribute',
					name: 'attribute',
					type: 'string',
					default: 'href',
					description: 'Attribute to read when Extract is Attribute. href and src are made absolute.',
				},
				{
					displayName: 'CSS Selector',
					name: 'selector',
					type: 'string',
					default: '',
					placeholder: '.product-card	.price',
				},
				{
					displayName: 'Extract',
					name: 'extract',
					type: 'options',
					options: [
						{
							name: 'Text',
							value: 'TEXT',
						},
						{
							name: 'HTML',
							value: 'HTML',
						},
						{
							name: 'Attribute',
							value: 'ATTR',
						},
					],
					default: 'TEXT',
					description: 'What to read from each matched element',
				},
				{
					displayName: 'Name',
					name: 'name',
					type: 'string',
					default: '',
					description: 'Key for this field in the result',
				},
			],
		},
	],
	routing: {
		send: { type: 'body', property: 'fields', value: '={{ $value.field }}' },
	},
};

const extractPrompt: INodeProperties = {
	displayName: 'Prompt',
	name: 'prompt',
	type: 'string',
	typeOptions: { rows: 3 },
	default: '',
	placeholder: 'Extract every product with its name and price',
	description: 'What to extract from the page. Give a prompt, fields, or both.',
	displayOptions: forPage(['extract']),
	routing: { send: { type: 'body', property: 'prompt' } },
};

const extractFields: INodeProperties = {
	displayName: 'Fields',
	name: 'fields',
	type: 'fixedCollection',
	placeholder: 'Add Field',
	default: {},
	typeOptions: { multipleValues: true },
	description: 'Fields to extract for every matching item on the page, up to 32',
	displayOptions: forPage(['extract']),
	options: [
		{
			displayName: 'Field',
			name: 'field',
			values: [
				{
					displayName: 'Name',
					name: 'name',
					type: 'string',
					default: '',
				},
				{
					displayName: 'Type',
					name: 'type',
					type: 'options',
					options: [
						{ name: 'String', value: 'string' },
						{ name: 'Number', value: 'number' },
						{ name: 'Boolean', value: 'boolean' },
					],
					default: 'string',
				},
				{
					displayName: 'Description',
					name: 'description',
					type: 'string',
					default: '',
					description: 'Optional hint for the AI about what this field holds',
				},
			],
		},
	],
	routing: {
		send: { type: 'body', property: 'fields', value: '={{ $value.field }}' },
	},
};

const browserOptions: INodeProperties = {
	displayName: 'Browser Options',
	name: 'browserOptions',
	type: 'collection',
	placeholder: 'Add Option',
	default: {},
	displayOptions: forPage(BROWSER_OPERATIONS),
	options: [
		{
			displayName: 'Navigation Timeout (Ms)',
			name: 'timeout',
			type: 'number',
			typeOptions: { minValue: 100, maxValue: 60000 },
			default: 30000,
			description: 'How long to wait for the page to load, up to 60000 ms',
			routing: { send: { type: 'body', property: 'goToOptions.timeout' } },
		},
		{
			displayName: 'Proxy',
			name: 'proxy',
			type: 'string',
			default: 'any',
			description:
				'Load the page through a proxy: "any" for any country, or a 2-letter country code such as "us"',
			routing: {
				send: {
					type: 'body',
					property: 'proxy',
					value: '={{ $value === "any" ? true : $value }}',
				},
			},
		},
		{
			displayName: 'User Agent',
			name: 'userAgent',
			type: 'string',
			default: '',
			description: 'Browser user agent to send instead of the default',
			routing: { send: { type: 'body', property: 'userAgent' } },
		},
		{
			displayName: 'Viewport Height',
			name: 'viewportHeight',
			type: 'number',
			default: 1080,
			routing: { send: { type: 'body', property: 'viewport.height' } },
		},
		{
			displayName: 'Viewport Width',
			name: 'viewportWidth',
			type: 'number',
			default: 1920,
			routing: { send: { type: 'body', property: 'viewport.width' } },
		},
		{
			displayName: 'Wait For Milliseconds',
			name: 'waitForMs',
			type: 'number',
			default: 1000,
			description: 'Wait this long after the page loads before reading it',
			routing: { send: { type: 'body', property: 'waitFor' } },
		},
		{
			displayName: 'Wait For Selector',
			name: 'waitForSelector',
			type: 'string',
			default: '',
			placeholder: '.product-list',
			description: 'Wait for this CSS selector to appear before reading the page',
			routing: { send: { type: 'body', property: 'waitFor' } },
		},
		{
			displayName: 'Wait Until',
			name: 'waitUntil',
			type: 'options',
			options: [
				{ name: 'DOM Content Loaded', value: 'domcontentloaded' },
				{ name: 'Load', value: 'load' },
				{ name: 'Network Idle (0 Connections)', value: 'networkidle0' },
				{ name: 'Network Idle (2 Connections)', value: 'networkidle2' },
			],
			default: 'domcontentloaded',
			description: 'When navigation counts as done. Use a network idle option for pages that load data after the first paint.',
			routing: { send: { type: 'body', property: 'goToOptions.waitUntil' } },
		},
	],
};

const markdownOptions: INodeProperties = {
	displayName: 'Markdown Options',
	name: 'markdownOptions',
	type: 'collection',
	placeholder: 'Add Option',
	default: {},
	displayOptions: forPage(['markdown']),
	options: [
		{
			displayName: 'Ignore Tags',
			name: 'ignoreTags',
			type: 'string',
			default: 'nav, footer, header, script, style, noscript, aside, form',
			description: 'HTML tags to strip before conversion, separated by commas',
			routing: {
				send: {
					type: 'body',
					property: 'ignoreTags',
					value: '={{ $value.split(/[\\s,]+/).filter(t => t) }}',
				},
			},
		},
		{
			displayName: 'Make Links Absolute',
			name: 'relativeToAbsoluteLinks',
			type: 'boolean',
			default: true,
			description: 'Whether to resolve relative links against the page URL',
			routing: { send: { type: 'body', property: 'relativeToAbsoluteLinks' } },
		},
		{
			displayName: 'Remove External Links',
			name: 'removeExternalLinks',
			type: 'boolean',
			default: true,
			description: 'Whether to drop links that point to other domains',
			routing: { send: { type: 'body', property: 'removeExternalLinks' } },
		},
		{
			displayName: 'Remove Inline Images',
			name: 'removeDataImages',
			type: 'boolean',
			default: true,
			description: 'Whether to drop base64-encoded inline images',
			routing: { send: { type: 'body', property: 'removeDataImages' } },
		},
	],
};

const linksOptions: INodeProperties = {
	displayName: 'Link Options',
	name: 'linkOptions',
	type: 'collection',
	placeholder: 'Add Option',
	default: {},
	displayOptions: forPage(['links']),
	options: [
		{
			displayName: 'Details',
			name: 'details',
			type: 'boolean',
			default: true,
			description:
				'Whether to return anchor text, rel flags, internal or external, section and nearest heading for each link',
			routing: { send: { type: 'body', property: 'details' } },
		},
		{
			displayName: 'Filter',
			name: 'filter',
			type: 'options',
			options: [
				{ name: 'All', value: 'all' },
				{ name: 'Internal', value: 'internal' },
				{ name: 'External', value: 'external' },
			],
			default: 'all',
			description: 'Which links to keep',
			routing: { send: { type: 'body', property: 'filter' } },
		},
	],
};

const scrapeRender: INodeProperties = {
	displayName: 'Render JavaScript',
	name: 'render',
	type: 'boolean',
	default: true,
	description:
		'Whether to load the page in a real browser (5 credits). Turn off for a plain HTTP fetch of the static HTML (1 credit).',
	displayOptions: forPage(['scrape']),
	routing: { send: { type: 'body', property: 'render' } },
};

const screenshotOptions: INodeProperties = {
	displayName: 'Screenshot Options',
	name: 'screenshotOptions',
	type: 'collection',
	placeholder: 'Add Option',
	default: {},
	displayOptions: forPage(['screenshot']),
	options: [
		{
			displayName: 'Format',
			name: 'type',
			type: 'options',
			options: [
				{ name: 'PNG', value: 'png' },
				{ name: 'JPEG', value: 'jpeg' },
			],
			default: 'png',
			routing: { send: { type: 'body', property: 'options.type' } },
		},
		{
			displayName: 'Full Page',
			name: 'fullPage',
			type: 'boolean',
			default: true,
			description: 'Whether to capture the full scrollable page instead of the viewport only',
			routing: { send: { type: 'body', property: 'options.fullPage' } },
		},
		{
			displayName: 'JPEG Quality',
			name: 'quality',
			type: 'number',
			typeOptions: { minValue: 0, maxValue: 100 },
			default: 80,
			routing: { send: { type: 'body', property: 'options.quality' } },
		},
	],
};

const pdfOptions: INodeProperties = {
	displayName: 'PDF Options',
	name: 'pdfOptions',
	type: 'collection',
	placeholder: 'Add Option',
	default: {},
	displayOptions: forPage(['pdf']),
	options: [
		{
			displayName: 'Landscape',
			name: 'landscape',
			type: 'boolean',
			default: false,
			description: 'Whether to render in landscape orientation',
			routing: { send: { type: 'body', property: 'options.landscape' } },
		},
		{
			displayName: 'Paper Format',
			name: 'format',
			type: 'options',
			options: [
				{ name: 'A3', value: 'A3' },
				{ name: 'A4', value: 'A4' },
				{ name: 'A5', value: 'A5' },
				{ name: 'Legal', value: 'Legal' },
				{ name: 'Letter', value: 'Letter' },
				{ name: 'Tabloid', value: 'Tabloid' },
			],
			default: 'A4',
			routing: { send: { type: 'body', property: 'options.format' } },
		},
		{
			displayName: 'Print Background',
			name: 'printBackground',
			type: 'boolean',
			default: true,
			description: 'Whether to include CSS backgrounds',
			routing: { send: { type: 'body', property: 'options.printBackground' } },
		},
	],
};

const sitemapOptions: INodeProperties = {
	displayName: 'Sitemap Options',
	name: 'sitemapOptions',
	type: 'collection',
	placeholder: 'Add Option',
	default: {},
	displayOptions: forPage(['sitemap']),
	options: [
		{
			displayName: 'Exclude Patterns',
			name: 'exclusions',
			type: 'string',
			default: '',
			placeholder: '/tag/, /author/',
			description:
				'URL patterns to leave out, separated by commas. Each is tried as a regular expression, then as plain text.',
			routing: {
				send: {
					type: 'body',
					property: 'exclusions',
					value: '={{ $value.split(/\\s*,\\s*/).filter(p => p) }}',
				},
			},
		},
		{
			displayName: 'Find Sitemaps',
			name: 'findSitemaps',
			type: 'boolean',
			default: true,
			description: 'Whether to read the sitemaps listed in robots.txt and follow nested sitemap indexes',
			routing: { send: { type: 'body', property: 'findSitemaps' } },
		},
	],
};

export const pageDescription: INodeProperties[] = [
	pageOperation,
	url,
	sitemapUrl,
	emailUrls,
	scrapeFields,
	scrapeRender,
	extractPrompt,
	extractFields,
	markdownOptions,
	linksOptions,
	screenshotOptions,
	pdfOptions,
	sitemapOptions,
	browserOptions,
];
