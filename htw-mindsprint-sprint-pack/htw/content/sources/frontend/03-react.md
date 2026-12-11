# Frontend: What Runs in Your Browser: React

Topic: Frontend: What Runs in Your Browser. Step 3: React (UI Components).

> Written for the HTW project. Prices, free tiers and versions change, so confirm on the official page before relying on them.

## Simple explanation (ELI5)
React lets you build a page from small reusable Lego blocks that update by themselves when your data changes.

## Student explanation
A React component is a function that returns UI. When its state changes, React runs the function again, compares the new result with the old one, and updates only the parts of the page that changed.

## Engineer explanation
State updates are batched and scheduled. React re-renders the affected component tree, reconciles the new element tree against the previous one, and commits minimal DOM changes. Effects run after commit, and keys give list items a stable identity.

## Example code
```
function Counter() {
  const [n, setN] = useState(0);
  return <button onClick={() => setN(n + 1)}>Clicked {n}</button>;
}
```

## Free and paid tools
- React (open-source): The UI library, with official docs and tutorials. Link: https://react.dev
- Next.js (open-source): A React framework with routing, server rendering and an API layer. Link: https://nextjs.org
- React Developer Tools (free): Inspect components, props and state in the browser. Link: https://react.dev/learn/react-developer-tools
- Tailwind CSS (open-source): Utility classes for fast, consistent styling. Link: https://tailwindcss.com

## Learning resources
- React: Learn (docs): The official interactive tutorial and guides. Link: https://react.dev/learn
- Full Stack Open (course): A free university-level course on React and full-stack development. Link: https://fullstackopen.com
- Next.js Learn (course): A free guided course for building a Next.js app. Link: https://nextjs.org/learn
