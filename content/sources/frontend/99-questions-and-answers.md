# Frontend: What Runs in Your Browser: questions and answers

> Written for the HTW project. Prices, free tiers and versions change, so confirm on the official page before relying on them.

## Question: What does the browser build from your HTML?
Answer: The DOM
Why: The browser parses HTML into the Document Object Model (DOM), a tree of elements that CSS and JavaScript then act on.

## Question: After the current script finishes, which of these runs first in the JavaScript event loop?
Answer: Promise callbacks (microtasks)
Why: Microtasks, such as promise callbacks, run as soon as the call stack is empty, before the next task like a setTimeout callback.

## Question: What does React do when a component’s state changes?
Answer: Re-renders the component and updates only the DOM parts that changed
Why: React re-runs the component, compares the new output with the previous one, and commits only the necessary DOM changes.

## Question: What does a production build with a tool like Vite mainly do?
Answer: Bundles and minifies your code so the browser downloads less
Why: Build tools bundle modules, compile TypeScript and JSX, remove unused code and minify, which makes pages smaller and faster.

## Question: Which CSS properties can often be animated without triggering layout?
Answer: transform and opacity
Why: Transform and opacity can usually be handled by the compositor, so the browser can skip layout and often paint.
