# n8n-nodes-agenty

The Agenty community node for [n8n](https://n8n.io). Use it to scrape web pages, extract data with AI, monitor websites for price, tender and policy changes, take screenshots, generate PDFs and run your [Agenty](https://agenty.com) scraping agents from an n8n workflow.

The node can also be used as a tool by the n8n AI Agent. If you work in an AI client like Claude, Cursor or ChatGPT instead of n8n, use the [Agenty MCP server](https://agenty.com/mcp).

- [Installation](#installation)
- [Credentials](#credentials)
- [Operations](#operations)
- [Website monitoring and alerts](#website-monitoring-and-alerts)
- [Extract data with AI](#extract-data-with-ai)
- [Use with the n8n AI Agent](#use-with-the-n8n-ai-agent)
- [Use the Agenty MCP server in n8n](#use-the-agenty-mcp-server-in-n8n)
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

## Website monitoring and alerts

Create a monitor once and Agenty checks the page on a schedule. An AI filter skips noise such as dates, counters and ads, and writes a one-line summary of each meaningful change, like `Price changed from $24.99 to $19.99`. The **Agenty Trigger** node starts your workflow on every change, so you can send it to Slack, email, Google Sheets, a CRM or a ticket.

**Monitor** operations of the Agenty node:

| Operation | Use it for |
|---|---|
| Create | Any page or part of a page, with your own alert rule in plain English |
| Create Price Change Alert | One product page: the old and new price, sales and out of stock |
| Monitor Competitor Price | A competitor's product page. Run it once per item to watch several competitors |
| Create Tender Watch | Government and company procurement pages, filtered by your keywords |
| Create Policy Change Alert | Terms of service, privacy policies and regulation pages, with a plain-English summary of what changed |
| Get Changes | The alerts a monitor raised, newest first |

**Agenty Trigger** has one event, **Change Detected**. It watches one monitor, or your 25 newest monitors, and outputs the summary, the new content, a screenshot link and the page URL.

Each check costs 5 credits. Monitors check daily by default, or every hour, every 6 hours or weekly. Free plans check once a day.

Example workflows:

- **Price drop to Slack:** Agenty Trigger on a price change alert, then Slack with the summary and screenshot.
- **Competitor price tracking:** a Google Sheets list of competitor URLs, then Agenty **Monitor Competitor Price** once per row. A second workflow, Agenty Trigger then Google Sheets, keeps the price history.
- **New tenders to sales:** Agenty Trigger on a tender watch, then HubSpot or Gmail.
- **Vendor terms changed:** Agenty Trigger on a policy change alert, then an AI Agent to explain the impact, then Jira or Notion.

## Extract data with AI

**Page > Extract Data With AI** reads a page in a real browser and returns structured JSON. You don't need CSS selectors. Give it a prompt, a list of fields, or both:

- **Prompt:** describe what you want in plain language, for example `Extract every product with its name, price and stock status`.
- **Fields:** list the keys you want back. Each field has a name, a type (string, number or boolean) and an optional description that tells the AI what the field holds. Up to 32 fields.

With fields, the result is one object per matching item on the page, so a product listing returns one item per product. Use a prompt alone when you're not sure of the exact keys, and add fields when the next node needs a fixed shape, such as columns in Google Sheets or a database insert.

Each call costs 10 credits: 5 for the browser render and 5 for the AI extraction. To keep costs down on large jobs, use **Scrape Fields** with CSS selectors (5 credits, or 1 with rendering turned off) once you know the page layout.

**Get Markdown** is the other AI-friendly operation. It returns the main content of a page as clean Markdown, without navigation, scripts or ads, ready to pass to an LLM node for summaries, classification or RAG.

## Use with the n8n AI Agent

The Agenty node can be used as a tool by the n8n **AI Agent** node, so the agent decides when to scrape, which URL to read and what to extract.

1. Add an **AI Agent** node and connect a chat model.
2. Under **Tools**, add **Agenty** and pick a resource and operation, for example **Page > Get Markdown** or **Page > Extract Data With AI**.
3. To let the model fill in a parameter, click the sparkle icon next to it (**Let the model define this parameter**). Typical choices are the URL and the prompt.
4. Give the tool a clear description, for example `Reads a web page and returns its content as Markdown. Use it when the user asks about a specific URL.`

Add one Agenty tool per job the agent should be able to do, such as one for reading pages, one for finding emails and one for starting an agent job. Tools with narrow, well-described jobs are easier for the model to pick correctly.

Example prompts for a chat-triggered agent:

- `Summarize what https://scrapingsandbox.com is about`
- `Find the email addresses on https://scrapingsandbox.com`
- `List the product names and prices on https://scrapingsandbox.com`

## Use the Agenty MCP server in n8n

The [Agenty MCP server](https://agenty.com/mcp) gives an AI agent every Agenty tool at once, including datasets and ready-made brand location data that this node doesn't cover. To use it from an n8n AI Agent instead of, or next to, this node:

1. Under the AI Agent's **Tools**, add **MCP Client Tool**.
2. Set the endpoint to `https://api.agenty.ai/mcp` with the HTTP Streamable transport.
3. Choose **Bearer Auth** and paste your Agenty API key.

Use this node when you want a fixed step in a workflow, and the MCP server when you want the agent to choose from all Agenty tools.

## Credits

Page operations use Agenty credits: 1 credit for a plain fetch, 5 for a browser render, and 5 more for AI extraction. Failed requests are not charged. Agent jobs use credits per page they scrape. See [pricing](https://agenty.com/pricing).

## Example

A simple monitoring workflow:

1. **Schedule Trigger** runs every morning.
2. **Agenty** with **Page > Extract Data With AI** on `https://scrapingsandbox.com`, prompt `product name and price`.
3. **Google Sheets** appends the rows.

To run a larger scrape, use **Job > Start** with an agent you built in Agenty, wait for it to finish, then use **Job > Get Result** with **Return All** turned on.

## Resources

- [Agenty MCP server](https://agenty.com/mcp): the same tools for Claude, ChatGPT, Cursor, VS Code and other AI clients
- [Agenty API documentation](https://agenty.com/docs)
- [n8n community nodes documentation](https://docs.n8n.io/integrations/#community-nodes)
- [Source code and issues](https://github.com/Agenty/agenty-mcp/tree/main/n8n-nodes-agenty)

## License

[MIT](LICENSE.md)
