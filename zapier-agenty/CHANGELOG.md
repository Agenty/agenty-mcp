# Changelog

## 1.2.0 (2026-12-17, pushed, not yet promoted)

### Added

- **Website monitoring.** The **Create Website Monitor** action watches a page or part of it on a schedule, with an AI filter and an alert rule in plain English. The **Change Detected** trigger fires on every meaningful change, with the AI summary, the new content and a screenshot.
- **Four ready-made monitors:** **Create Price Change Alert**, **Monitor Competitor Prices** (up to 10 sites), **Create Tender & RFP Watch** and **Create Policy & Terms Change Alert**.

## 1.1.0 (2026-12-17, pushed, not yet promoted)

### Added

- **Extract Data With AI**, **Scrape Fields With CSS Selectors**, **Generate PDF From Web Page**, **Get Page HTML**, **Find Emails on Web Pages**, **Get Sitemap URLs** and **Trace URL Redirects** actions.
- **Start Agent Job**, **Get Job Result** and **Stop Job** actions, the **Job Finished** and **New Agent** triggers, and the **Find Agent** and **Find Job** searches.
- Agent and job dropdowns, so users pick from their own agents and recent jobs.

### Changed

- **The integration moved from the Zapier visual builder to code**, kept in this repository with live tests.
- **Screenshot, Markdown and Links** accept the browser options (wait for, proxy country, user agent, timeout). Links can be filtered to internal or external links.
- **Clearer errors**: a wrong API key asks you to reconnect, and Agenty's error message is shown as is.
