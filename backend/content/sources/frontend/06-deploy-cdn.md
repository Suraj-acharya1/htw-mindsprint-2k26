# Frontend: What Runs in Your Browser: Deploy & CDN

Topic: Frontend: What Runs in Your Browser. Step 6: Deploy & CDN (Going Live).

> Written for the HTW project. Prices, free tiers and versions change, so confirm on the official page before relying on them.

## Simple explanation (ELI5)
Hosting is renting a place on the internet where everyone can visit your page.

## Student explanation
A static site is a set of files served from a host or a CDN close to each visitor. Platforms like Vercel, Netlify and GitHub Pages build your project from GitHub and publish it with HTTPS automatically.

## Engineer explanation
A CDN caches assets at edge locations and obeys Cache-Control headers. Fingerprinted assets can be cached for a long time while the HTML is revalidated. HTTPS uses TLS certificates, which hosting platforms usually issue and renew for you.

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
