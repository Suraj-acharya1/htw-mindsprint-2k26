# Frontend: What Runs in Your Browser: Build Tools & Packages

Topic: Frontend: What Runs in Your Browser. Step 4: Build Tools & Packages (Bundling).

> Written for the HTW project. Prices, free tiers and versions change, so confirm on the official page before relying on them.

## Simple explanation (ELI5)
Before your page goes live, a helper packs your files into small, fast bundles.

## Student explanation
A package manager like npm downloads libraries for you. A build tool such as Vite bundles your code, turns TypeScript and JSX into plain JavaScript, and minifies it so the browser downloads less.

## Engineer explanation
Dev servers serve source modules on demand with hot module replacement. Production builds bundle, tree-shake unused exports, split code by route, minify, and fingerprint assets so they can be cached for a long time.

## How it works, step by step
1. You write modules that import each other, plus TypeScript, JSX and CSS that the browser cannot run as written.
2. In development, a dev server transforms files on demand and updates the page without a full reload.
3. For production, the build tool bundles modules, removes unused code (tree-shaking), minifies and splits code so each page loads less.
4. Output files get a content hash in their name, so browsers can cache them for a long time safely.

## Why it matters
Build tools are why you can use modern syntax and npm packages and still ship small, fast pages.

## Common mistakes
- Ignoring the lockfile, so installs differ between machines.
- Importing a huge library for one small function and bloating the bundle.
- Putting secrets in variables the bundler exposes to the browser, such as those with a NEXT_PUBLIC_ or VITE_ prefix.

## Try it yourself
Run npm run build in a project and look at the size of each output file. Remove one heavy import, rebuild and compare.

## Example code
```
npm create vite@latest my-app -- --template react-ts
cd my-app && npm install && npm run dev
```

## Free and paid tools
- Vite (open-source): Fast dev server and production bundler. Link: https://vite.dev
- npm (free): The default package manager that comes with Node.js. Link: https://www.npmjs.com
- pnpm (open-source): A faster, disk-efficient alternative to npm. Link: https://pnpm.io
- GitHub (free-tier): Host your code and connect it to deployment tools. Link: https://github.com

## Learning resources
- Vite Guide (docs): Official guide to getting started and building for production. Link: https://vite.dev/guide
- npm Docs (docs): How packages, versions and scripts work. Link: https://docs.npmjs.com
- roadmap.sh Frontend (roadmap): A visual roadmap of what to learn and in which order. Link: https://roadmap.sh/frontend
