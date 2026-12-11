# Frontend: What Runs in Your Browser: Rendering & DevTools

Topic: Frontend: What Runs in Your Browser. Step 5: Rendering & DevTools (Browser Pipeline).

> Written for the HTW project. Prices, free tiers and versions change, so confirm on the official page before relying on them.

## Simple explanation (ELI5)
The browser turns your code into pixels, like a printer turning a file into a page.

## Student explanation
The browser builds the DOM and CSSOM, works out the size and position of every element (layout), paints pixels, and composites layers on screen. DevTools lets you inspect and measure each step.

## Engineer explanation
Style recalculation, layout, paint, composite. Changing layout properties triggers reflow, while transform and opacity can often be composited without layout. Core Web Vitals (LCP, INP, CLS) measure loading, responsiveness and visual stability.

## How it works, step by step
1. After parsing, the browser builds a render tree of the elements that are visible.
2. Layout works out the size and position of every box. Paint draws the pixels for each layer.
3. Compositing combines the layers, often on the GPU, into the final frame.
4. Changing width or top forces layout again (a reflow). Changing transform or opacity can often skip layout and paint.

## Why it matters
The pipeline explains why some animations are smooth and others stutter, and what Core Web Vitals (LCP, INP, CLS) are measuring.

## Common mistakes
- Animating width, height or top instead of transform.
- Reading layout values and writing styles in a loop, which forces repeated reflows.
- Loading images without dimensions, so the page jumps as they arrive (layout shift).

## Try it yourself
In DevTools, open the Performance tab, record a page load and find the long layout and paint tasks. Then run Lighthouse and read the LCP and CLS results.

## Example code
```
// Slow: reading and writing layout in a loop forces repeated reflow
for (const el of items) el.style.width = el.offsetWidth + 10 + 'px';
```

## Free and paid tools
- Lighthouse (free): Audits performance, accessibility and best practices. Link: https://developer.chrome.com/docs/lighthouse
- Chrome DevTools Performance panel (free): Record and inspect what the browser does frame by frame. Link: https://developer.chrome.com/docs/devtools
- WebPageTest (free-tier): Test page speed from different locations and networks. Link: https://www.webpagetest.org
- Firefox Developer Tools (free): Another strong set of inspection and debugging tools. Link: https://firefox-source-docs.mozilla.org/devtools-user/

## Learning resources
- web.dev Learn Performance (course): A free course on making pages load and respond quickly. Link: https://web.dev/learn/performance
- Core Web Vitals (docs): What LCP, INP and CLS measure and how to improve them. Link: https://web.dev/articles/vitals
- How Browsers Work (article): A deep walkthrough of the rendering pipeline. Link: https://web.dev/articles/howbrowserswork
