# Changelog

## 0.2.0 (unreleased)

### Added

- **Website monitoring.** A new **Monitor** resource creates website monitors with an AI alert rule (**Create**), plus four ready-made ones: **Create Price Change Alert**, **Monitor Competitor Price**, **Create Tender Watch** and **Create Policy Change Alert**. **Get Changes** lists a monitor's alerts.
- **Agenty Trigger node** with a **Change Detected** event: starts a workflow on every meaningful change, with the AI summary, the new content and a screenshot.
- **AI docs in the README.** How Extract Data With AI works and what it costs, how to use the node as a tool for the n8n AI Agent, and how to connect the Agenty MCP server with the MCP Client Tool.

### Fixed

- **README examples use scrapingsandbox.com pages that exist.** The /products, /pricing, /contact and /team examples returned 404.

## 0.1.0 (2026-12-16)

### Added

- **First release of the Agenty node for n8n.** Page operations (extract with AI, emails, PDF, HTML, links, Markdown, sitemap URLs, scrape fields, screenshot, redirects), agent operations (get, get many) and job operations (start, get, get many, get result, stop). The node can be used as an AI Agent tool.
- **Agenty API credential**, checked against the Agenty API when saved.
