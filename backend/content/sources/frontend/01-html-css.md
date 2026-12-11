# Frontend: What Runs in Your Browser: HTML & CSS

Topic: Frontend: What Runs in Your Browser. Step 1: HTML & CSS (Structure and Style).

> Written for the HTW project. Prices, free tiers and versions change, so confirm on the official page before relying on them.

## Simple explanation (ELI5)
HTML is the skeleton of a page, and CSS is its clothes and paint.

## Student explanation
HTML describes the elements on a page: headings, buttons, images, forms. CSS controls how they look and where they sit, using selectors, the box model, flexbox and grid.

## Engineer explanation
The browser parses HTML into the DOM and CSS into the CSSOM, combines them into a render tree, then runs layout, paint and compositing. Semantic elements and accessible names also feed the accessibility tree.

## How it works, step by step
1. The browser downloads the HTML and parses it, tag by tag, into a tree of elements called the DOM.
2. It downloads the CSS and parses it into rules (the CSSOM), then matches each rule to the elements it applies to.
3. When rules clash, specificity and source order decide the winner, and the result is each element's computed style.
4. The browser then lays out the boxes, paints them and shows the page. Changing a class later repeats part of this work.

## Why it matters
Every website, including React apps, ends up as HTML and CSS in the browser. Semantic HTML (headings, buttons, labels) is also what screen readers and search engines read, so good structure gives you accessibility almost for free.

## Common mistakes
- Using a div with a click handler instead of a button, which breaks keyboard and screen-reader use.
- Fighting specificity with !important instead of simplifying the selectors.
- Forgetting the viewport meta tag, so phones show a zoomed-out desktop layout.

## Try it yourself
Open any page, right-click an element, choose Inspect, and edit its text and a CSS colour live. The DOM changes, but the file on the server does not.

## Example code
```
<button class='btn' type='button'>Sign In</button>

.btn { padding: 8px 16px; border-radius: 12px; }
```

## Free and paid tools
- VS Code (free): Free code editor with extensions for HTML, CSS and JS. Link: https://code.visualstudio.com
- Chrome DevTools (free): Inspect and edit the DOM and CSS live in your browser. Link: https://developer.chrome.com/docs/devtools
- CodePen (free-tier): Try HTML, CSS and JS in the browser with no setup. Link: https://codepen.io
- Can I use (free): Check which browsers support a web feature. Link: https://caniuse.com

## Learning resources
- MDN Learn Web Development (course): Structured beginner path from the browser vendors’ own docs. Link: https://developer.mozilla.org/en-US/docs/Learn_web_development
- web.dev Learn (course): Free courses on HTML, CSS, accessibility and performance. Link: https://web.dev/learn
- freeCodeCamp (course): Free hands-on lessons and projects. Link: https://www.freecodecamp.org
- Flexbox Froggy (game): A game that teaches CSS flexbox. Link: https://flexboxfroggy.com
- CSS Grid Garden (game): A game that teaches CSS grid. Link: https://cssgridgarden.com
