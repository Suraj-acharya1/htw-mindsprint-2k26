# Frontend: What Runs in Your Browser: Deploy & CDN

Topic: Frontend: What Runs in Your Browser. Step 6: Deploy & CDN (Going Live).

> Written for the HTW project. Prices, free tiers and versions change, so confirm on the official page before relying on them.

## Simple explanation (ELI5)
Hosting is renting a place on the internet where everyone can visit your page.

## Student explanation
A static site is a set of files served from a host or a CDN close to each visitor. Platforms like Vercel, Netlify and GitHub Pages build your project from GitHub and publish it with HTTPS automatically.

## Engineer explanation
A CDN caches assets at edge locations and obeys Cache-Control headers. Fingerprinted assets can be cached for a long time while the HTML is revalidated. HTTPS uses TLS certificates, which hosting platforms usually issue and renew for you.

## How it works, step by step
1. You build the site and upload the output files to a host.
2. The host gives you a URL and usually a free HTTPS certificate.
3. A CDN keeps copies of your files on servers near your visitors, so they load from a nearby location.
4. Cache-Control headers say how long browsers and the CDN may reuse a file. HTML is usually revalidated, while hashed assets are cached for long.

## Why it matters
Hosting and CDNs decide how fast and reliable your site feels far from your server, and caching mistakes are a common reason a deploy seems not to update.

## Common mistakes
- Not setting the API URL variable on the host, so the live site calls localhost.
- Not allowing the site's address in the backend's CORS settings.
- Caching index.html for too long, so visitors keep old JavaScript.

## Try it yourself
Deploy a small static site to a free host. In DevTools, open the Network tab and compare the Cache-Control header of the HTML file with that of a JavaScript file.

## Example code
```
git push origin main   # the host builds and deploys automatically
```

## Free and paid tools
- Vercel (free-tier): Deploy frontends straight from GitHub, with preview URLs per branch. Link: https://vercel.com
- Netlify (free-tier): Static hosting with builds, forms and serverless functions. Link: https://www.netlify.com
- GitHub Pages (free): Free static hosting from a repository. Link: https://pages.github.com
- Cloudflare Pages (free-tier): Static hosting on Cloudflare’s global network. Link: https://pages.cloudflare.com

## Learning resources
- HTTP Caching (article): How Cache-Control and revalidation work. Link: https://web.dev/articles/http-cache
- Vercel Docs (docs): Deployment, environment variables and previews. Link: https://vercel.com/docs
