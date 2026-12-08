<p align="center">
  <img src="https://raw.githubusercontent.com/MazenMohamed20/MazenMohamed20/main/assets/34-repo-velqora-site.png" alt="velqora-site" width="100%">
</p>

<p align="center">
  <img src="1-velqora-home.png" alt="VELQORA website home page" width="100%">
</p>

# VELQORA website

Source of the VELQORA site: practical AI agents for business, and open lessons on how AI works. English and Arabic.

Live: <https://velqora-b1r.pages.dev/>

## What it is

A plain static site: HTML, CSS and a little vanilla JavaScript. No framework, no build step, no dependencies. What is in this repository is exactly what is served.

## Pages

| Path | Content |
| --- | --- |
| `index.html` | Home (English): services, about, process |
| `ar/` | Arabic version of every page (right-to-left) |
| `ai-automation-agency/` | AI automation service page |
| `whatsapp-automation/` | WhatsApp automation service page |
| `lab/` | VELQORA Lab episodes page |
| `akama/` | Page for the Akama app |

Shared files: `styles.css`, `app.js` (navigation, sticky header, scroll animations; add `?static` to the URL to turn animations off), `theme.js`, `intro.js`, `404.html`, `favicon.ico`, `robots.txt`, `sitemap.xml`, and `assets/`.

## Security headers

`_headers` sets a strict Content-Security-Policy (same-origin scripts, styles, images and fonts only, no outbound connections, no framing) plus `nosniff`, `X-Frame-Options: DENY`, a restrictive Permissions-Policy and cross-origin isolation headers. Cloudflare Pages applies this file at the edge.

## Run it locally

```bash
git clone https://github.com/MazenMohamed20/velqora-site.git
cd velqora-site
python3 -m http.server 8080
```

Open `http://localhost:8080`. Opening `index.html` directly also works for a quick look.

## Deployment

Deployed on Cloudflare Pages. Pushing to the production branch publishes it. There is no compile step, so the deployed files are the files in this repository.

## بالعربية

كود موقع VELQORA: وكلاء ذكاء اصطناعي للأعمال ودروس مفتوحة عن كيف يعمل الذكاء الاصطناعي. موقع ثابت بلغتين (الإنجليزية والعربية)، بلا إطار عمل وبلا خطوة بناء، ومنشور على Cloudflare Pages. النسخة العربية لكل صفحة داخل مجلد `ar/`.

## Author

Mazen Mohamed Fayez, [@MazenMohamed20](https://github.com/MazenMohamed20)


