# VELQORA website

Source of the VELQORA site: AI agents and AI education.

This is a plain static site, HTML and CSS with a little vanilla JavaScript. There is no build step and no dependencies: what is in this repository is exactly what is served.

## Pages

- `index.html` - home, English
- `ar/` - the Arabic version of every page
- `lab/` - the VELQORA Lab episodes page
- `akama/` - the Akama app page
- `ai-automation-agency/` and `whatsapp-automation/` - service pages

## Run it locally

Open `index.html` in a browser, or serve the folder:

    python3 -m http.server 8080

## Deployment

The site is deployed on Cloudflare Pages and is live at https://velqora-b1r.pages.dev/

Pushing to the production branch publishes it. There is no compilation step, so the deployed files are the files in this repository.
