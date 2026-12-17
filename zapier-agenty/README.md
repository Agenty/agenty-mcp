# Agenty for Zapier

The [Agenty](https://agenty.com) integration for [Zapier](https://zapier.com/apps/agenty/integrations). Scrape web pages, extract data with AI, take screenshots and PDFs, and run your Agenty scraping agents from any Zap.

Zapier also makes these actions available to AI agents through Zapier MCP. If your AI client can connect to an MCP server directly, the [Agenty MCP server](https://agenty.com/mcp) gives it every Agenty tool without Zapier.

## Connect your account

The integration signs in with an Agenty API key. Find yours on the [API Keys](https://cloud.agenty.com/settings/api-keys) page of your Agenty dashboard, then paste it when Zapier asks you to connect Agenty.

## Website monitoring and alerts

Create a monitor once, then use the **Change Detected** trigger to send each alert wherever you need it: Slack, email, Google Sheets, a CRM or a ticket. An AI filter skips noise such as dates, counters and ads, and writes a one-line summary of every change, like `Price changed from $24.99 to $19.99`.

| Action | Use it for |
|---|---|
| Create Website Monitor | Any page or part of a page, with your own alert rule in plain English |
| Create Price Change Alert | One product page: alerts with the old and new price, sales and out of stock |
| Monitor Competitor Prices | The same product on up to 10 competitor sites |
| Create Tender & RFP Watch | Government and company procurement pages, filtered by your keywords |
| Create Policy & Terms Change Alert | Terms of service, privacy policies and regulation pages, with a plain-English summary of what changed |

Each check costs 5 credits. Monitors check daily by default, or every hour, every 6 hours or weekly. Free plans check once a day.

Example Zaps:

- **Price drop to Slack:** Agenty **Change Detected** on a Price Change Alert, then Slack **Send Channel Message** with the summary and screenshot.
- **Competitor price history:** Agenty **Change Detected** for all monitors, then Google Sheets **Create Spreadsheet Row**.
- **New tenders to your sales team:** Agenty **Change Detected** on a Tender & RFP Watch, then HubSpot **Create Deal** or Gmail **Send Email**.
- **Vendor terms changed:** Agenty **Change Detected** on a Policy & Terms Change Alert, then Jira or Notion to review the change.

## Triggers

| Trigger | When it fires |
|---|---|
| Change Detected | A website monitor finds a meaningful change. Includes the AI summary, the new content and a screenshot. |
| Job Finished | An agent job completes, fails or is stopped. Filter by agent and status. |
| New Agent | A new scraping agent is created in your account. |

## Actions

| Action | What it does | Credits |
|---|---|---|
| Extract Data With AI | Describe the data, or list field names, and get structured items back | 10 |
| Convert URL to LLM-ready Markdown | The main content of a page as clean Markdown | 5 |
| Scrape Fields With CSS Selectors | Named fields by CSS selector, as text, HTML or an attribute | 5, or 1 without rendering |
| Capture a Website Screenshot | A PNG or JPEG of the page, returned as a link | 5 |
| Generate PDF From Web Page | The page as a PDF, returned as a link | 5 |
| Get Page HTML | The rendered HTML of a page | 5 |
| Extract Links From Website | All, internal or external links on a page | 5 |
| Find Emails on Web Pages | Email addresses on up to 10 pages | 1 per page |
| Get Sitemap URLs | The page URLs in a site's XML sitemap | 1 |
| Trace URL Redirects | Every hop of a redirect chain and the final URL | 1 |
| Start Agent Job | Run one of your agents in the cloud | Per page scraped |
| Get Job Result | The scraped rows of a job, up to 1,000 per step | Free |
| Stop Job | Stop a running job | Free |

## Searches

| Search | What it finds |
|---|---|
| Find Agent | An agent by name |
| Find Job | A job by ID, with its status and page counts |

## Example Zaps

- **Monitor competitor prices:** Schedule by Zapier, then Agenty **Extract Data With AI** on a product page with fields `name` and `price`, then Google Sheets **Create Spreadsheet Row**.
- **Run an agent and save its data:** Schedule by Zapier, then Agenty **Start Agent Job**. In a second Zap, Agenty **Job Finished**, then **Get Job Result**, then your database or spreadsheet.
- **Summarize any link:** a new Slack message with a URL, then Agenty **Convert URL to LLM-ready Markdown**, then ChatGPT or Claude to summarize, then reply in Slack.

## Development

This is a [Zapier Platform CLI](https://docs.zapier.com/platform/build-cli/overview) project.

```bash
npm install
npx zapier-platform validate
AGENTY_API_KEY=... npm test   # live tests, use a few credits
npx zapier-platform push      # uploads the version in package.json, private until promoted
```

Bump `version` in `package.json` and add a CHANGELOG entry before each push. Promote a version in the [Zapier developer platform](https://developer.zapier.com) to make it public.

## Resources

- [Agenty MCP server](https://agenty.com/mcp)
- [Agenty API documentation](https://agenty.com/docs)
- [Agenty on Zapier](https://zapier.com/apps/agenty/integrations)
