// Case study content. Every line here is either drawn from the project's own
// README/source, or from facts Youssef gave directly about his own project.
// Nothing here should ever claim a client, a user base, real payments, or a
// business result — these are personal/demo builds, and are described as such.

export type CaseStudyData = {
  overview: string;
  type: string;
  technologies: string[];
  experience: string[];
  designDirection: string;
  keyFeatures: string[];
  technicalImplementation: string;
  challenges: string;
  result: string;
};

export const CASE_STUDIES: Record<string, CaseStudyData | undefined> = {
  "kemet-protocol": {
    overview:
      'Kemet Protocol (Kemet 2099) reframes Egyptian history as a sci-fi "data archive" — a terminal-style interface you explore. You enter your name, the system activates, and the doors open onto 375 sites across 9 regions, from the Sphinx and the Rosetta Stone to temples, mosques and churches.',
    type: "Interactive Experience",
    technologies: ["React", "TypeScript", "Vite", "Tailwind CSS"],
    experience: [
      "Enter your name in a terminal intro with a voice greeting and opening doors",
      "Browse the archive by region, or search it and open any site's file",
      "Ask the KEMET assistant: written questions and answers in English and Arabic",
      "Read the manifesto, the capabilities facts and a five-thousand-year timeline",
    ],
    designDirection:
      "A deliberate clash of two eras — futuristic terminal UI conventions layered over genuine ancient-Egyptian subject matter — carried through a dark, gold-accented palette rather than a generic museum-site look.",
    keyFeatures: [
      "Archive of 375 sites across 9 regions, with search and a region filter",
      "Bilingual (English / Arabic) FAQ assistant",
      "Capabilities page with category tabs and animated counters",
      "Contact page with WhatsApp, LinkedIn, GitHub and an email form",
      "Background music, a voice greeting and a canvas cursor trail",
    ],
    technicalImplementation:
      "Built with React, TypeScript, Vite and Tailwind CSS. The archive lives in typed data and JSON files, views are switched by the URL hash, and Python scripts fetch and prepare the site photos. The assistant answers from written entries rather than a live AI model.",
    challenges:
      "Keeping a heavily-themed, animation-and-audio-driven interface readable while organising a large amount of historical content.",
    result:
      "A live, deployed concept piece that's the most visually distinct project in the portfolio — built to prove that a personal project can look and feel like a shipped product, not a template.",
  },

  racecore: {
    overview:
      "RaceCore is a fully-wired React and TypeScript storefront demo for superbikes and racing gear. The README's own framing is the most honest way to put it: every link in the header, footer, mobile menu and product cards goes to a real page — nothing is a dead `#` link.",
    type: "React E-commerce (Frontend Demo)",
    technologies: ["React", "TypeScript", "Vite", "Tailwind CSS", "React Router", "Vitest"],
    experience: [
      "Shop (/shop) — a catalog of 12 products (superbikes, riding gear and parts) with category, subcategory, a search query (?q=) and price sorting",
      "Product pages (/product/:slug) — image gallery, quantity picker, add to cart, wishlist toggle, related products",
      "Cart (/cart) — persists in the browser via localStorage, with quantity editing and live totals",
      "Checkout (/checkout) → Order Confirmation — a validated form that generates an order ID",
      "Wishlist (/wishlist) — the heart icon on any product saves it here",
      "A search overlay from the header icon that filters the shop live",
      "Account (/account) — demo sign in / sign up, stored on-device only",
      "Contact, Events (with working Register buttons), Track Days, Warranty, a searchable Dealers page, and footer info pages (/info/:slug)",
      "A proper custom 404 page for any unknown route",
    ],
    designDirection:
      "A black-and-red motorsport palette with bold, condensed headline type over full-bleed bike photography — built around real navigation rather than mockup screens, so clicking anything in the site actually goes somewhere.",
    keyFeatures: [
      "Zero dead links across header, footer, mobile menu and product cards",
      "Full catalog with filtering, subcategories and price sorting",
      "Cart, wishlist and demo account state persisted client-side via localStorage",
      "Validated checkout flow that produces an order confirmation, with free shipping above $200",
      "23 Vitest tests covering cart totals, shop filtering and the error boundary",
    ],
    technicalImplementation:
      "Written in React and TypeScript. Routing is handled with React Router, and every page except Home is lazy-loaded. Cart, wishlist and account state live in a StoreContext and persist to localStorage. There is intentionally no backend: checkout does not charge a real card, and the account system is on-device only. The README notes that wiring in real payments, auth or an inventory database is a matter of swapping the demo logic in StoreContext.tsx, Checkout.tsx and Account.tsx for real API calls. A GitHub Actions workflow runs the tests and the build before deploying to GitHub Pages.",
    challenges:
      "Making a frontend-only demo feel complete — every navigational path (header, footer, mobile menu, product cards) had to lead to a real, working page instead of a placeholder, which is normally the first thing left unfinished in a portfolio e-commerce project.",
    result:
      "A demo storefront where the frontend is fully navigable end-to-end. By the project's own design, it's structured so a real backend (Stripe for payments, a proper auth provider, a database) could be wired in later without restructuring the frontend.",
  },

  essence: {
    overview:
      "Essence is a full luxury fragrance storefront — a cohesive, multi-page e-commerce experience from the product catalog to the order form.",
    type: "E-commerce",
    technologies: ["React", "TypeScript", "Vite", "Node.js", "Express", "PostgreSQL"],
    experience: [
      "A product catalog styled for a luxury fragrance brand",
      "Dark mode",
      "Wishlist",
      "Search, price sorting and quick view",
      "Men's, women's, discounts and My Signature collections",
      "Order, contact and newsletter forms",
      "Sign up, sign in and sign out (needs the API)",
    ],
    designDirection:
      "A premium, editorial presentation befitting a fragrance brand — the multi-page structure was built to feel like a cohesive site rather than a single scrolling landing page.",
    keyFeatures: [
      "Catalog of 15 perfumes with discount badges",
      "Dark mode toggle",
      "Wishlist, search, sorting and quick view",
      "Stock control: the last item can only be sold once",
      "Idempotency keys, so a retried order is saved once",
      "Accounts with hashed passwords, lockout and an admin role",
      "Rate limiting and API tests run in GitHub Actions",
    ],
    technicalImplementation:
      "The front end is React, TypeScript and Vite. The API is Node.js and Express with PostgreSQL: it handles products, orders, contact messages, newsletter sign-ups and accounts. Sessions use an HttpOnly cookie and passwords are hashed with scrypt. There is no payment processing.",
    challenges:
      "Keeping orders correct when many arrive at once: stock never goes below zero and a repeated request does not create a second order.",
    result:
      "A complete luxury e-commerce front end with its own API — every core page exists and is styled, not just the homepage.",
  },

  "assistant-worker": {
    overview:
      "A standalone serverless API prototype built on Cloudflare Workers to show how to serve LLM-powered Q&A safely — keeping API keys off the browser, serving common questions without model calls, and enforcing atomic rate limits under concurrent bursts. The live portfolio chat intentionally uses zero-latency preset Q&A so visitors get instant, deterministic answers.",
    type: "Back-end Architecture Study (Serverless API)",
    technologies: ["JavaScript", "Cloudflare Workers", "Durable Objects", "Workers AI"],
    experience: [
      "A common question gets a written answer with no model call",
      "A new question, in English or Arabic, goes to a model with a fixed set of facts",
      "Replies can suggest opening a project, a section or a contact link",
    ],
    designDirection:
      "Spend as little as possible and fail predictably: fixed answers first, strict limits next, and a model only when needed.",
    keyFeatures: [
      "Provider fallback: Gemini, then Groq, then Workers AI",
      "25 messages per hour per IP and 100 per day in total",
      "Model actions are checked against an allowlist before the site sees them",
      "Origin check, message trimming and a 12-second timeout on the Gemini and Groq calls",
      "Offline tests, including a burst of simultaneous requests",
    ],
    technicalImplementation:
      "The Worker trims the conversation, looks for a fixed answer, then asks a Durable Object for a slot. Only then does it call a model, with the facts about me in the system prompt and a small set of tools that become buttons.",
    challenges:
      "The first rate limiter read a counter from KV and then wrote it back, so requests arriving together could all read the same number and pass. I moved the counters into one Durable Object that reads and writes them with nothing in between.",
    result:
      "In a local test of 40 simultaneous requests from one address, 25 got through and 15 were refused.",
  },

  "royal-checkers": {
    overview:
      "Royal Checkers is a 3D checkers game in the browser: you play against the House on a marble board with a gold frame, with a side panel showing piece counts and who is ahead. It is a web port of a game first written in Python with Panda3D.",
    type: "3D Game",
    technologies: ["React", "TypeScript", "Vite", "Three.js"],
    experience: [
      "Play against the AI on four levels: Squire, Knight, Sovereign and Emperor",
      "Switch between three themes: Luxury, Velvet and Emerald",
      "Start a new game, undo a move or ask for a hint",
      "Orbit and zoom the camera around the board",
    ],
    designDirection:
      "A royal table-game look: procedurally built pieces and board, gold trim and a dark backdrop, with glowing markers for legal moves and particle bursts on captures.",
    keyFeatures: [
      "Negamax AI with alpha-beta pruning, iterative deepening and a transposition table",
      "The AI runs in a Web Worker so the interface stays responsive",
      "Mandatory captures, multi-jumps, kings and draw detection",
      "Live evaluation bar, keyboard shortcuts and animated moves",
    ],
    technicalImplementation:
      "Built with React, TypeScript and Vite, with Three.js for the 3D scene. The rules and AI live in their own engine module, separate from the rendering, and the React panel receives updates from the game.",
    challenges:
      "Porting a Python / Panda3D game to the web while keeping the same look, and letting the AI search without freezing the page.",
    result:
      "A playable 3D game that shows logic and algorithm work alongside interface design.",
  },
};
