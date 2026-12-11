# Frontend: What Runs in Your Browser: JavaScript

Topic: Frontend: What Runs in Your Browser. Step 2: JavaScript (Behaviour and Events).

> Written for the HTW project. Prices, free tiers and versions change, so confirm on the official page before relying on them.

## Simple explanation (ELI5)
JavaScript is the part that makes things happen when you click, type or scroll.

## Student explanation
JavaScript runs in the browser, listens for events like clicks, changes the page, and talks to servers with fetch. It does one thing at a time but handles waiting through async code such as promises and async/await.

## Engineer explanation
A single-threaded event loop runs callbacks from the task queue and microtask queue when the call stack is empty. Promise continuations run as microtasks before the next rendering opportunity, so long synchronous work blocks input and painting.

## How it works, step by step
1. JavaScript runs on one main thread with a call stack that runs one function at a time.
2. Slow work such as network requests and timers is handed to the browser, which queues a callback when it finishes.
3. When the stack is empty, the event loop takes the next callback. Promise callbacks (microtasks) run before the next task.
4. A long synchronous loop blocks the stack, so clicks and painting must wait.

## Why it matters
The event loop explains why a page freezes during heavy work and why async and await code runs in the order it does.

## Common mistakes
- Using the result of fetch before its promise has resolved.
- Running heavy loops on the main thread instead of splitting the work or using a Web Worker.
- Mutating shared objects and arrays, then wondering why other code sees the change.

## Try it yourself
In the browser console run: console.log('A'); setTimeout(() => console.log('B'), 0); Promise.resolve().then(() => console.log('C')); console.log('D'). Predict the order first, then check it.

## Example code
```
button.addEventListener('click', async () => {
  const res = await fetch('/api/login', { method: 'POST' });
  console.log(res.status);
});
```

## Free and paid tools
- Node.js (open-source): Run JavaScript outside the browser and use the npm ecosystem. Link: https://nodejs.org
- TypeScript (open-source): JavaScript with types that catch bugs before you run the code. Link: https://www.typescriptlang.org
- ESLint (open-source): Finds common mistakes in your JavaScript. Link: https://eslint.org
- Prettier (open-source): Formats your code automatically. Link: https://prettier.io

## Learning resources
- javascript.info (tutorial): A clear, modern JavaScript tutorial from basics to advanced. Link: https://javascript.info
- MDN JavaScript Guide (docs): Reference-quality guide and API docs. Link: https://developer.mozilla.org/en-US/docs/Web/JavaScript
- Eloquent JavaScript (book): A free online book with exercises. Link: https://eloquentjavascript.net
- The Odin Project (course): A free full-stack curriculum with projects. Link: https://www.theodinproject.com
