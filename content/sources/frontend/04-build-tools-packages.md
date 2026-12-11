# Frontend: What Runs in Your Browser: Build Tools & Packages

Topic: Frontend: What Runs in Your Browser. Step 4: Build Tools & Packages (Bundling).

> Written for the HTW project. Prices, free tiers and versions change, so confirm on the official page before relying on them.

## Simple explanation (ELI5)
Before your page goes live, a helper packs your files into small, fast bundles.

## Student explanation
A package manager like npm downloads libraries for you. A build tool such as Vite bundles your code, turns TypeScript and JSX into plain JavaScript, and minifies it so the browser downloads less.

## Engineer explanation
Dev servers serve source modules on demand with hot module replacement. Production builds bundle, tree-shake unused exports, split code by route, minify, and fingerprint assets so they can be cached for a long time.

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
