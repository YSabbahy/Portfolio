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
      "RaceCore is a full-stack motorcycle and racing gear e-commerce store pairing a React + TypeScript storefront with an Express 5 and PostgreSQL (Neon) API deployed on Vercel. Every link in the header, footer, mobile menu and product cards routes to a real page — with real database-backed products, accounts, orders and an admin dashboard (no real card payments).",
    type: "Full-stack E-commerce",
    technologies: ["React", "TypeScript", "Vite", "Tailwind CSS", "React Router", "Express", "PostgreSQL", "Zod", "Vitest", "Vercel"],
    experience: [
      "Shop (/shop) — 54 products across superbikes (5), riding gear (31) and parts (18), with category/subcategory filtering, search (?q=) and price sorting",
      "Build Your Kit (/kit) — pick a riding style and budget, get a matched gear set, swap any piece, track the total against your budget and add the entire kit to cart",
      "Product pages (/product/:slug) — gallery, quantity picker, add to cart, wishlist toggle and related products, keyed by slug so state resets cleanly between items",
      "Cart (/cart) & Wishlist (/wishlist) — persisted in localStorage with live totals and free shipping above $200",
      "Checkout (/checkout) → Order Confirmation — saves real orders to PostgreSQL with Idempotency-Key deduplication, server-side pricing and stock validation (card data is rejected)",
      "Account (/account) — real sign up, sign in and sign out using scrypt password hashing, DB-backed HttpOnly session cookies and account lockout after failed attempts",
      "Admin dashboard (/admin) — role-gated product CRUD (with soft delete) and order status management (pending, confirmed, shipped, delivered, cancelled)",
      "Contact, Newsletter, Events, Track Days, Warranty, searchable Dealers page, footer info pages (/info/:slug) and a custom 404 page",
    ],
    designDirection:
      "A black-and-red motorsport palette with bold condensed headline typography over full-bleed superbike photography — built around real end-to-end flows and zero dead links instead of static mockup screens.",
    keyFeatures: [
      "Build Your Kit budget gear builder powered by a pure, unit-tested function (src/lib/kit.ts)",
      "54-product catalog backed by PostgreSQL with category, subcategory, search and price sorting",
      "Transactional checkout with Idempotency-Key, sorted row locks, atomic stock checks and server-side prices in cents",
      "Authentication with scrypt hashes, SHA-256 session tokens, HttpOnly cookies, lockout and admin RBAC",
      "Hardened API: Zod strict schemas, Helmet headers, Origin allowlist and Postgres-backed rate limiting",
      "52 automated tests (41 frontend Vitest tests + 11 Supertest API integration tests) plus lazy-loaded routes",
    ],
    technicalImplementation:
      "The storefront runs on React 19, TypeScript, Vite, Tailwind CSS and React Router, with every route except Home lazy-loaded for fast initial paint. The backend in server/ is an Express 5 REST API connected to PostgreSQL (Neon pooled connection) deployed on Vercel. Prices and shipping are calculated strictly on the server inside a database transaction that locks products in sorted ID order to prevent deadlocks, enforces stock >= qty atomically, and compares a request hash per Idempotency-Key so retries return the original order rather than duplicating it. Passwords use Node's scrypt with timingSafeEqual, sessions expire after 7 days in Postgres, and form/auth rate limits are stored in Postgres. Note: this is an educational project with no real payment processing — card numbers are never accepted by the server.",
    challenges:
      "Moving RaceCore from a client-side demo to a safe full-stack store — ensuring concurrent checkouts can never oversell stock or deadlock, rejecting tampered client prices and card data, enforcing idempotent order retries, and keeping the initial frontend bundle lean across 16 routes.",
    result:
      "A live, deployed full-stack e-commerce build on Vercel (racecore.vercel.app) covering catalog browsing, a pure-function kit builder, real auth, order transactions, admin tooling and automated frontend + backend tests.",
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
