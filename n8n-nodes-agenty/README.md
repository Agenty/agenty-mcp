# n8n-nodes-agenty

The Agenty community node for [n8n](https://n8n.io). Use it to scrape web pages, extract data with AI, take screenshots, generate PDFs and run your [Agenty](https://agenty.com) scraping agents from an n8n workflow.

The node can also be used as a tool by the n8n AI Agent. If you work in an AI client like Claude, Cursor or ChatGPT instead of n8n, use the [Agenty MCP server](https://agenty.com/mcp).

- [Installation](#installation)
- [Credentials](#credentials)
- [Operations](#operations)
- [Credits](#credits)
- [Example](#example)
- [Resources](#resources)

## Installation

In n8n, open **Settings > Community Nodes**, select **Install**, and enter:

```
n8n-nodes-agenty
```

For self-hosted n8n you can also install it from the command line. See the [n8n community nodes installation guide](https://docs.n8n.io/integrations/community-nodes/installation/).

## Credentials

The node uses an Agenty API key.

1. Sign in to [Agenty](https://cloud.agenty.com), or create a free account.
2. Open **Settings > API Key** and copy your key.
3. In n8n, create a new **Agenty API** credential and paste the key.

n8n checks the key when you save the credential. The same key works for every operation in this node.

## Operations

### Page

Instant operations on one URL. No agent is needed.

| Operation | What it does |
|---|---|
| Extract Data With AI | Describe the data you want in plain language, or list field names, and get JSON back |
| Find Emails | Find email addresses on one or more pages |
| Generate PDF | Render a page to PDF and return a download URL |
| Get HTML | Get the rendered HTML of a page |
| Get Links | Get all links on a page, with optional filtering |
| Get Markdown | Get the page content as clean Markdown, ready for an LLM |
| Get Sitemap URLs | Get the page URLs listed in a site's sitemap |
| Scrape Fields | Extract fields with CSS selectors |
| Take Screenshot | Capture a PNG or JPEG screenshot and return a download URL |
| Trace Redirects | Follow a URL through its redirect chain |

Browser operations have **Browser Options** for proxy, user agent, viewport, timeout and waiting for a selector or a fixed time.

### Agent

| Operation | What it does |
|---|---|
| Get | Get an agent by ID |
| Get Many | List your agents, with search and last job status filters |

### Job

A job is one run of an agent.

| Operation | What it does |
|---|---|
| Start | Start a job for an agent, with optional input and page limits |
| Get | Get a job's status and stats |
| Get Many | List jobs, optionally for one agent |
| Get Result | Get the scraped rows of a job, with paging handled for you |
| Stop | Stop a running job |

## Credits

Page operations use Agenty credits: 1 credit for a plain fetch, 5 for a browser render, and 5 more for AI extraction. Agent jobs use credits per page they scrape. See [pricing](https://agenty.com/pricing).

## Example

A simple monitoring workflow:

1. **Schedule Trigger** runs every morning.
2. **Agenty** with **Page > Extract Data With AI** on `https://scrapingsandbox.com/products`, prompt `product name, price and stock status`.
3. **Google Sheets** appends the rows.

To run a larger scrape, use **Job > Start** with an agent you built in Agenty, wait for it to finish, then use **Job > Get Result** with **Return All** turned on.

## Resources

- [Agenty MCP server](https://agenty.com/mcp): the same tools for Claude, ChatGPT, Cursor, VS Code and other AI clients
- [Agenty API documentation](https://agenty.com/docs)
- [n8n community nodes documentation](https://docs.n8n.io/integrations/#community-nodes)
- [Source code and issues](https://github.com/Agenty/agenty-mcp/tree/main/n8n-nodes-agenty)

## License

[MIT](LICENSE.md)
