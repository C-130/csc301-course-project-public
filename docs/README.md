# HKFR Documentation

This directory contains the comprehensive documentation for the HKFR (Hong Kong Financial Reporting) platform, built using MkDocs with the Material theme.

## Quick Start

### Prerequisites

- Python 3.8 or higher
- pip package manager


### Run locally

Ensure you have python and uv installed, under this folder, run

```
uv run mkdocs server
```

### Deploy to Cloudflare Pages

Since the UofT CSC301 organization has restrictions on private repos, there is no way to use static site host like vercel or github pages to host our documentation. Instead, we use Cloudflare Pages(https://pages.cloudflare.com/) and the documentation is hosted on (doc.hkfr.live)

To host your own version of documentation, do following:

1. Register a cloudflare account
2. Go to pages.cloudflare.com create a new proejct
3. run `uv run mkdocs build` in this fodler
4. Manually upload the built `site` directory to cloudflare pages

Also, we created a domain `doc.hkfr.live` that is CNAME linked to the cloudflare pages, this makes us be able to access documentation in our main hkfr.live domain