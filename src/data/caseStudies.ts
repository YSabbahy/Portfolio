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
    technologies: ["React", "TypeScript", "Vite", ".NET API (not hosted)"],
    experience: [
      "A product catalog styled for a luxury fragrance brand",
      "Dark mode",
      "Wishlist",
      "Search, price sorting and quick view",
      "Men's, women's, discounts and My Signature collections",
      "Order, contact and newsletter forms",
      "Sign up, sign in and sign out (when run locally)",
    ],
    designDirection:
      "A premium, editorial presentation befitting a fragrance brand — the multi-page structure was built to feel like a cohesive site rather than a single scrolling landing page.",
    keyFeatures: [
      "Catalog of 15 perfumes with discount badges",
      "Dark mode toggle",
      "Wishlist, search, sorting and quick view",
      "Cookie authentication with ASP.NET Identity (local run)",
    ],
    technicalImplementation:
      "The whole site is built with React, TypeScript and Vite. The repository includes an ASP.NET Core API (.NET 10, Entity Framework Core, SQLite) for products, orders, contact messages, newsletter sign-ups and accounts, which is not hosted, so the live demo shows a built-in product list. Sign-in uses ASP.NET Identity with an HttpOnly cookie and works when the project is run locally. There is no payment processing.",
    challenges:
      "Moving a multi-page plain JavaScript site to typed React components with client-side routing.",
    result:
      "A complete, browsable luxury e-commerce front end — every core page exists and is styled, not just the homepage.",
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
