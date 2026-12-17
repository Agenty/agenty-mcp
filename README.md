# Agenty MCP Server: Web Scraping, Crawling and Change Detection for AI Agents

<p align="center">
  <a href="https://agenty.com/"><img src="https://agenty.com/og.png" alt="Agenty MCP server for web scraping, crawling and website change detection" width="640"></a>
</p>

<p align="center">
  <a href="https://opensource.org/licenses/MIT"><img src="https://img.shields.io/badge/License-MIT-yellow.svg" alt="License: MIT"></a>
  <a href="https://modelcontextprotocol.io"><img src="https://img.shields.io/badge/MCP-Remote%20Server-blue" alt="MCP remote server"></a>
  <img src="https://img.shields.io/badge/Auth-OAuth%202.1-green" alt="OAuth 2.1">
  <img src="https://img.shields.io/badge/Transport-Streamable%20HTTP-purple" alt="Streamable HTTP">
  <a href="https://agenty.com/docs/mcp-server-web-scraping-automation-with-ai/536"><img src="https://img.shields.io/badge/Docs-agenty.com-orange" alt="Documentation"></a>
</p>

The **Agenty MCP server** is a hosted [Model Context Protocol](https://modelcontextprotocol.io) server that gives Claude, ChatGPT, Cursor, VS Code, Windsurf and any other MCP client access to the [Agenty](https://agenty.com/) web data platform. Your AI assistant can:

- **[Scrape](https://agenty.com/products/scraping-agent)** any web page in a real browser, with JavaScript rendering, proxies and CSS/XPath extraction.
- **[Crawl](https://agenty.com/products/crawling-agent)** whole websites by following links and sitemaps, and extract the same fields from every page.
- **[Monitor](https://agenty.com/products/change-detection-agent)** pages for changes and get an email or webhook alert when something you care about changes.
- **Convert** pages to Markdown, take screenshots, generate PDFs, find emails, trace redirects and read sitemaps.
- **Find [ready-made datasets](https://agenty.com/marketplace)**, such as the store locations of thousands of brands, without scraping at all.

Sign-in uses **OAuth**, so there is no API key to copy. Add one URL to your client and log in with your Agenty account. See the [Agenty MCP server page](https://agenty.com/mcp) for an overview.

```
https://api.agenty.ai/mcp
```

## Table of Contents

- [Quick Start](#quick-start)
- [Available Tools](#available-tools)
- [Setup by Client](#setup-by-client)
- [Example Prompts](#example-prompts)
- [Products](#products)
- [Solutions](#solutions)
- [Common Browser Options](#common-browser-options)
- [Authentication with an API Key (Alternative)](#authentication-with-an-api-key-alternative)
- [Troubleshooting](#troubleshooting)
- [FAQ](#faq)
- [Agent Skills](#agent-skills)
- [Resources](#resources)

## Quick Start

1. **[Create a free account](https://cloud.agenty.com/signup)** on Agenty.
2. **Add the server** to your MCP client with the URL `https://api.agenty.ai/mcp`. For example, in Claude Code:

   ```bash
   claude mcp add --transport http agenty https://api.agenty.ai/mcp
   ```

3. **Sign in.** Your client opens the Agenty login page the first time a tool is used. Approve access and you are done.
4. **Ask in plain English:**

   > "Convert https://scrapingsandbox.com/product/1 to Markdown and summarize it."
   >
   > "Crawl https://scrapingsandbox.com and extract the title and price of every product."
   >
   > "Watch the price on https://scrapingsandbox.com/product/1 and email me when it changes."

The examples in this README use [Scraping Sandbox](https://scrapingsandbox.com/), a free practice site by Agenty with 500 sample products, pagination, infinite scroll and a data table.

## Available Tools

The server exposes 25 tools in four groups.

### Page tools (instant, one URL at a time)

| Tool | What it does |
|---|---|
| `scrape_page` | Load a URL in a real browser and return the rendered HTML, or only the fields you name with CSS selectors. Supports residential proxies (with country), cookies and wait conditions. |
| `extract_data` | Extract structured data (prices, titles, tables, lists) from one page with CSS selectors or XPath. |
| `get_page_markdown` | Convert a page to clean, LLM-ready Markdown without navigation, ads and boilerplate. Best for reading, summarizing and RAG. |
| `get_page_html` | Return the full rendered DOM after JavaScript runs. Useful for single-page apps. |
| `extract_links` | List every hyperlink on a rendered page, for crawling and link audits. |
| `get_sitemap_urls` | Discover and parse `sitemap.xml`, sitemap indexes and sub-sitemaps, with exclusion patterns. |
| `capture_screenshot` | Take a full-page or clipped PNG/JPEG screenshot with any viewport or device, and get a hosted image URL. |
| `generate_pdf` | Render a page to PDF (A4, Letter and more) with margins, headers, footers and landscape mode. |
| `find_emails` | Find visible and obfuscated email addresses on up to 10 pages at once. |
| `trace_redirects` | Follow every HTTP redirect and return the full chain with status codes. |
| `get_accessibility_snapshot` | Return the accessibility tree of a page: buttons, links, inputs and headings. |

### Agents (reusable, scheduled, run in the cloud)

| Tool | What it does |
|---|---|
| `create_scraping_agent` | Create a [web scraping agent](https://agenty.com/products/scraping-agent) that extracts fields from a page, a list of up to 50,000 URLs, and paginated results (click, scroll or load more). |
| `create_crawling_agent` | Create a [web crawling agent](https://agenty.com/products/crawling-agent) that starts at a URL, follows internal links and sitemaps up to a depth and page limit, and extracts fields from every matching page. |
| `create_change_detection_agent` | Create a [website change detection agent](https://agenty.com/products/change-detection-agent) that watches part of a page on a schedule and alerts by email or webhook. An optional plain-English `goal` turns on an AI judge that ignores noise and summarizes each change. |
| `list_agents` | List the agents in your account, with search by name. |
| `get_agent` | Get an agent's full configuration, fields and schedule. |
| `schedule_agent` | Set, replace or pause an agent's schedule with a cron expression (UTC). |

### Jobs (runs of an agent)

| Tool | What it does |
|---|---|
| `start_job` | Run an agent in the cloud and return the job id. |
| `get_job` | Check a job's status and progress. |
| `get_job_result` | Read the scraped rows of a job as JSON, with paging. |
| `list_jobs` | List recent jobs with status, pages processed and run time. |
| `stop_job` | Stop a running job. Data already collected is kept. |

### Datasets (ready-made data, no scraping needed)

| Tool | What it does |
|---|---|
| `find_locations` | Find all [POI and location data](https://agenty.com/solutions/poi-data): store, restaurant, hotel, bank or other locations of a brand, with counts by state and city, sample rows (address, coordinates, phone, hours) and a download link. |
| `search_datasets` | Search the [Agenty data marketplace](https://agenty.com/marketplace) for datasets of companies, startups, investors, jobs, software and brand locations. |
| `get_dataset` | Get a dataset's description, record count, price, sample rows and counts by state and city. |

> Page tools return results immediately. Agents run in the cloud and use page credits from your [plan](https://agenty.com/pricing) when a job runs. Creating an agent does not start a job unless you ask it to.

## Setup by Client

All clients use the same URL: `https://api.agenty.ai/mcp`. Clients that support OAuth open a sign-in window the first time you connect.

### Claude (claude.ai and Claude Desktop)

1. Open **Settings > Connectors** and select **Add custom connector**.
2. Name it `Agenty` and paste `https://api.agenty.ai/mcp` as the URL.
3. Select **Connect** and sign in with your Agenty account.

The connector is available in Claude on the web, Claude Desktop and the Claude mobile apps.

### Claude Code

```bash
claude mcp add --transport http agenty https://api.agenty.ai/mcp
```

Then run `/mcp` inside Claude Code and choose **Authenticate** for `agenty`. To share the server with your team, commit a `.mcp.json` file to your project:

```json
{
  "mcpServers": {
    "agenty": {
      "type": "http",
      "url": "https://api.agenty.ai/mcp"
    }
  }
}
```

### Cursor

Add to `~/.cursor/mcp.json` (global) or `.cursor/mcp.json` (project):

```json
{
  "mcpServers": {
    "agenty": {
      "url": "https://api.agenty.ai/mcp"
    }
  }
}
```

Open **Settings > MCP** and select **Login** next to `agenty`.

### VS Code (GitHub Copilot)

Add to `.vscode/mcp.json`:

```json
{
  "servers": {
    "agenty": {
      "type": "http",
      "url": "https://api.agenty.ai/mcp"
    }
  }
}
```

Select **Start** above the server entry and sign in when prompted.

### Windsurf

Add to `~/.codeium/windsurf/mcp_config.json`:

```json
{
  "mcpServers": {
    "agenty": {
      "serverUrl": "https://api.agenty.ai/mcp"
    }
  }
}
```

### ChatGPT

In **Settings > Apps & Connectors**, enable developer mode, select **Create**, and enter `https://api.agenty.ai/mcp` with OAuth authentication.

### OpenAI Codex CLI

Add to `~/.codex/config.toml`:

```toml
[mcp_servers.agenty]
url = "https://api.agenty.ai/mcp"
```

Then run `codex mcp login agenty`.

### Gemini CLI

Add to `~/.gemini/settings.json`:

```json
{
  "mcpServers": {
    "agenty": {
      "httpUrl": "https://api.agenty.ai/mcp"
    }
  }
}
```

Then run `/mcp auth agenty`.

### n8n

Install the [Agenty community node](n8n-nodes-agenty) from **Settings > Community Nodes** with the package name `n8n-nodes-agenty`. It covers the page, agent and job tools above plus website monitoring (price, competitor, tender and policy change alerts) with an Agenty Trigger, works in normal workflows and as a tool for the n8n AI Agent, and signs in with an [API key](#authentication-with-an-api-key-alternative).

### Zapier

Use the [Agenty integration for Zapier](https://zapier.com/apps/agenty/integrations) to scrape pages, extract data with AI and run agents from any Zap. Zapier also exposes these actions to AI agents through Zapier MCP. The source is in [zapier-agenty](zapier-agenty).

### Clients without remote MCP support

Use [`mcp-remote`](https://www.npmjs.com/package/mcp-remote) as a local bridge. It handles the OAuth login in your browser (requires Node.js 18 or later):

```json
{
  "mcpServers": {
    "agenty": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "https://api.agenty.ai/mcp"]
    }
  }
}
```

## Example Prompts

### Web scraping

- "Scrape the title, price, rating and stock status from https://scrapingsandbox.com/product/1."
- "Get the Markdown of https://scrapingsandbox.com/product/1 and give me the key points."
- "Scrape https://scrapingsandbox.com through a US residential proxy and return the name and price of every product on the page."
- "Extract the table on https://scrapingsandbox.com/data-table as JSON."
- "Create a scraping agent for https://scrapingsandbox.com/infinite-scroll that scrolls to load more products and extracts title and price."
- "Create a scraping agent for https://scrapingsandbox.com/product/1 to https://scrapingsandbox.com/product/200 that extracts title, price and stock status, and run it."

### Web crawling

- "Crawl https://scrapingsandbox.com up to 500 pages and extract the title, vendor, price and SKU of every product."
- "Create a crawling agent for https://scrapingsandbox.com that only extracts pages under `/product/`, then schedule it every Monday at 6 AM UTC."
- "Get all URLs from the sitemap of https://scrapingsandbox.com, excluding `/rate-limit`."

### Change detection and website monitoring

See [competitor price monitoring](https://agenty.com/solutions/competitor-price-monitoring) and [MAP compliance monitoring](https://agenty.com/solutions/map-monitoring) for common setups.

- "Monitor the price on https://scrapingsandbox.com/product/1 and email me when it drops."
- "Watch https://scrapingsandbox.com and alert my webhook when a new product is listed."
- "Track the stock status of https://scrapingsandbox.com/product/42 every day and summarize any meaningful change."

### Datasets and locations

- "How many Starbucks locations are there in Texas?"
- "Find all Culver's restaurant locations in the US."
- "Search for a dataset of SaaS companies in the UK."

### Multi-step workflows

- "Get the sitemap of https://scrapingsandbox.com, convert each page to Markdown and summarize it."
- "Find all product links on https://scrapingsandbox.com, then extract the title and price from the first 10 product pages."
- "Extract all links from https://scrapingsandbox.com and trace the redirects for any that do not return 200."
- "Take a desktop and an iPhone 14 screenshot of https://scrapingsandbox.com and compare them."
- "Generate an A4 PDF of https://scrapingsandbox.com/product/1."
- "List my agents, start the one named 'Competitor prices', and show me the results when it finishes."

## Products

The MCP server is a front door to the Agenty platform. Each agent you create appears in your [Agenty dashboard](https://cloud.agenty.com/login), where you can edit it, see job history and download results as CSV, JSON or Excel.

| Product | Use it for | MCP tools |
|---|---|---|
| **[Web Scraping](https://agenty.com/products/scraping-agent)** | Extracting fields from known pages or a list of URLs, with pagination | `scrape_page`, `extract_data`, `create_scraping_agent` |
| **[Web Crawling](https://agenty.com/products/crawling-agent)** | Discovering and extracting data from a whole website | `extract_links`, `get_sitemap_urls`, `create_crawling_agent` |
| **[Change Detection](https://agenty.com/products/change-detection-agent)** | Price tracking, competitor monitoring, compliance and content alerts | `create_change_detection_agent`, `schedule_agent` |
| **[Browser Tools](https://agenty.com/tools)** | Markdown, screenshots, PDFs, emails, redirects, accessibility trees | `get_page_markdown`, `capture_screenshot`, `generate_pdf`, `find_emails`, `trace_redirects`, `get_accessibility_snapshot` |
| **[Data Marketplace](https://agenty.com/marketplace)** | Ready-made datasets of brand locations, companies, startups and jobs | `find_locations`, `search_datasets`, `get_dataset` |

Agenty also has a [Chrome extension](https://agenty.com/extension) for building scrapers point-and-click, and a [REST API](https://agenty.com/docs/api) for calling the same tools from code. See [all products](https://agenty.com/products).

## Solutions

Common ways teams use the Agenty MCP server. See [all solutions](https://agenty.com/solutions).

| Solution | How the MCP server helps |
|---|---|
| [Competitor price monitoring](https://agenty.com/solutions/competitor-price-monitoring) | Scrape competitor catalogs on a schedule and get alerts when prices change. |
| [MAP compliance monitoring](https://agenty.com/solutions/map-monitoring) | Watch reseller prices and flag listings below the minimum advertised price. |
| [POI and location data](https://agenty.com/solutions/poi-data) | Get store and restaurant locations of brands with `find_locations`. |
| [Data for AI and machine learning](https://agenty.com/solutions/training-data-for-ai-machine-learning) | Crawl sites and convert pages to Markdown for training data and RAG. |
| [Lead generation](https://agenty.com/solutions/leads-generation) | Collect company details and email addresses from websites. |
| [Product feed automation](https://agenty.com/solutions/product-feed-automation) | Turn product pages into structured feeds with scraping agents. |
| [Display ad monitoring](https://agenty.com/solutions/display-ad-monitoring) | Capture screenshots of pages and track ad placements. |
| [Search automation](https://agenty.com/solutions/search-automation) | Run searches and extract the results at scale. |
| [Technology detection](https://agenty.com/solutions/technology-detection) | Read page HTML to find the technologies a website uses. |

## Common Browser Options

The page tools (`scrape_page`, `extract_data`, `get_page_markdown`, `get_page_html`, `extract_links`, `capture_screenshot`, `generate_pdf`, `trace_redirects`) share these options. Your AI assistant fills them in from your prompt, so you rarely need to name them.

| Parameter | Type | Description |
|---|---|---|
| `url` | string | Page to load. Required unless `html` is given. |
| `html` | string | Raw HTML to render instead of a URL. |
| `waitFor` | string or number | Wait for a CSS selector or a number of milliseconds. |
| `render` | boolean | Render JavaScript in a real browser (default). Set `false` for a faster static fetch. Scrape and extract only. |
| `proxy` | boolean or string | Use a residential proxy. Pass `true` or a 2-letter country code. Scrape and extract only. |
| `viewport` | object | `width`, `height`, `deviceScaleFactor`, `isMobile`, `hasTouch`, `isLandscape`. |
| `device` | string | Emulate a device such as `iPhone 14`. |
| `userAgent` | string | Override the user agent. |
| `cookies` | array | Cookies to set before the page loads. |
| `setExtraHTTPHeaders` | object | Extra request headers. |
| `authenticate` | object | HTTP basic auth `username` and `password`. |
| `blockAds` / `blockTrackers` | boolean | Block ads and tracking scripts. |
| `rejectRequestPattern` / `rejectResourceTypes` | array | Block requests by URL pattern or resource type. |
| `requestInterceptors` | array | Return a custom response for matching requests. |
| `goToOptions` | object | Navigation `timeout` (100 to 60000 ms) and `waitUntil` (`load`, `domcontentloaded`, `networkidle0`, `networkidle2`). |

Screenshot options include `options.fullPage`, `options.type` (`png` or `jpeg`), `options.quality`, `options.clip`, `options.omitBackground` and `manipulate` (resize, rotate, flip). PDF options include `options.format`, `options.landscape`, `options.margin`, `options.printBackground`, header and footer templates, `options.pageRanges`, `options.scale` and `emulateMedia`. Through MCP, screenshots and PDFs are returned as hosted URLs.

## Authentication with an API Key (Alternative)

OAuth is the recommended way to connect. If your client cannot complete an OAuth flow, such as a headless server, a CI job or a custom agent, you can use an API key instead. Find your key in **Agenty > Settings > API Key**. To see or revoke apps connected with OAuth, open [connected apps](https://cloud.agenty.com/settings/developers).

Pass the key as a Bearer token:

```json
{
  "mcpServers": {
    "agenty": {
      "type": "http",
      "url": "https://api.agenty.ai/mcp",
      "headers": {
        "Authorization": "Bearer ${AGENTY_API_KEY}"
      }
    }
  }
}
```

In Claude Code:

```bash
claude mcp add --transport http agenty https://api.agenty.ai/mcp --header "Authorization: Bearer $AGENTY_API_KEY"
```

Keep the key in an environment variable instead of committing it to a config file.

## Troubleshooting

**The sign-in window does not open.** Make sure your client supports remote MCP servers with OAuth. If it does not, use the [`mcp-remote` bridge](#clients-without-remote-mcp-support) or an [API key](#authentication-with-an-api-key-alternative).

**Tools do not appear.** Restart the client after editing its config file, and check that the URL is exactly `https://api.agenty.ai/mcp`. In Claude Code, run `/mcp` to see the connection status.

**401 Unauthorized.** Your session expired or the API key is wrong. Sign in again from your client's MCP settings, or check the key in Agenty.

**429 Too Many Requests or out of credits.** You have reached your plan's limit. Check usage in your Agenty account or upgrade your plan.

**A page returns empty or partial content.** Ask the assistant to wait for a selector (`waitFor`), use `networkidle2`, or route through a proxy. Use `blockAds` and `blockTrackers` to speed up heavy pages.

## FAQ

**What is the Agenty MCP server?**
A hosted Model Context Protocol server that lets AI assistants scrape web pages, crawl websites, monitor pages for changes and query ready-made datasets through the Agenty platform.

**Do I need to install anything?**
No. It is a remote server. You add a URL to your MCP client and sign in. Nothing runs on your machine unless you use the optional `mcp-remote` bridge.

**Is it free?**
Agenty has a free plan. See [pricing](https://agenty.com/pricing) for paid plans. Page tools and agent jobs use credits from your plan. Change detection agents on the free plan run once a day.

**Does it render JavaScript?**
Yes. Every page tool runs in a real Chromium browser by default, so single-page apps and dynamic content work.

**What is the difference between `scrape_page` and `create_scraping_agent`?**
`scrape_page` runs once and returns the result to your assistant. `create_scraping_agent` saves a reusable agent in your account that can run on many URLs, follow pagination and run on a schedule.

**How does change detection avoid false alerts?**
Give the agent a plain-English `goal`, such as "Alert when the Pro plan price changes". An AI judge then ignores noise like timestamps, counters and ads, and writes a one-line summary of each real change. A cooldown groups frequent changes into one digest.

**Can I switch from Firecrawl, Browserless or Cloudflare Browser Rendering?**
Yes. The Agenty request schema is compatible with these services. For the REST API, change the base URL and key. For MCP, point your client at `https://api.agenty.ai/mcp`. See [Agenty alternatives](https://agenty.com/alternatives) for comparisons.

| Provider | Migration |
|---|---|
| Browserless | Change base URL and API key. Parameters are compatible. |
| Firecrawl | Change base URL and API key. Scrape, markdown and crawl map directly. |
| Cloudflare Browser Rendering | Change base URL and auth header. Screenshot and content parameters are compatible. |
| Puppeteer HTTP APIs | Most `goToOptions` and page options map one to one. |

## Agent Skills

This repository also ships an [Agent Skill](skills/agenty/SKILL.md) that documents the Agenty REST API (`https://api.agenty.ai/v1/*`) for agents that call HTTP endpoints directly instead of using MCP.

## Resources

- [Agenty website](https://agenty.com/)
- [Agenty MCP server](https://agenty.com/mcp)
- [Agenty MCP server documentation](https://agenty.com/docs/mcp-server-web-scraping-automation-with-ai/536)
- [Products](https://agenty.com/products): [Web scraping](https://agenty.com/products/scraping-agent), [Web crawling](https://agenty.com/products/crawling-agent), [Change detection](https://agenty.com/products/change-detection-agent), [Data marketplace](https://agenty.com/marketplace), [Chrome extension](https://agenty.com/extension)
- [Solutions](https://agenty.com/solutions)
- [Pricing](https://agenty.com/pricing)
- [Documentation](https://agenty.com/docs) and [API reference](https://agenty.com/docs/api)
- [Integrations](https://agenty.com/integrations)
- [llms.txt](https://agenty.com/llms.txt)
- [Scraping Sandbox](https://scrapingsandbox.com/), a free site to practice scraping
- [Free online tools](https://agenty.com/tools): [Web scraper](https://agenty.com/tools/bulk-web-scraper), [AI web scraper](https://agenty.com/tools/ai-web-scraper), [URL to Markdown](https://agenty.com/tools/bulk-url-to-markdown), [Website screenshot](https://agenty.com/tools/bulk-website-screenshot), [URL to PDF](https://agenty.com/tools/bulk-url-to-pdf), [URL to HTML](https://agenty.com/tools/bulk-url-to-html), [Link extractor](https://agenty.com/tools/bulk-link-extractor), [Sitemap crawler](https://agenty.com/tools/sitemap-crawler), [Email scraper](https://agenty.com/tools/email-scraper), [Redirect checker](https://agenty.com/tools/bulk-redirect-checker)
- [Model Context Protocol](https://modelcontextprotocol.io)
- [Report an issue](https://github.com/Agenty/agenty-mcp/issues)

mcp-name: com.agenty/agenty

## License

[MIT](LICENSE)
