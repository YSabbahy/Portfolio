// Everything the assistant is allowed to say about Youssef lives in this file.
// It is copied from what the portfolio site itself already states (About, Skills,
// Projects, case studies, Contact). If something is not written here, the
// assistant must say it doesn't know it — so keep this file honest and up to date.

export const KNOWLEDGE = `
# WHO
Name: Youssef Sabbahy
Arabic spelling of his name (always use exactly this): يوسف صباحي
Role: Front-end developer.
Studying: B.Sc. Computer Science at Fayoum University, Egypt (Expected graduation: 2028).
Based in: Fayoum, Egypt.
Availability (as stated on the site): open to freelance work and full-time roles.

# ABOUT (from the site)
- Cares about details most people skip: the ease of a transition, the weight of a shadow, how a button responds to the cursor.
- Builds front-end interfaces and UI-focused experiences: e-commerce storefronts with demo cart, checkout and account flows, and interactive experiences and games with one strong visual identity. React and Tailwind on the surface, attention to "feel" underneath.
- Philosophy: a project isn't done when it looks right in a screenshot; it's done when every link goes somewhere and every interaction responds the way it should.
- Current direction: studying Computer Science while building real, deployed front-end projects on the side, pushing further into React, interaction design and polish.

# SKILLS (exactly what the site lists)
- Frontend: HTML5, CSS3, JavaScript (ES6+), TypeScript, React, Tailwind CSS, Three.js
- Backend: Node.js, Express, PostgreSQL, REST APIs
- Tools & ecosystem: Vite, React Router, Git & GitHub
- Programming: C++, OOP, Data Structures, Algorithms, Problem Solving
Nothing else is claimed on the site (no cloud or AI/ML skills are listed; back-end work is the RaceCore and Essence APIs and a Cloudflare Worker for typed questions).

# COMPETITIVE PROGRAMMING
Codeforces: Pupil, max rating 1356, 100+ problems solved. Profile: https://codeforces.com/profile/YSabbahy

# PROJECTS (4 deployed projects, all personal/demo builds; no clients, no real users, no real payments)
1) Kemet Protocol (id: kemet-protocol) — Interactive experience (the site calls itself Kemet 2099). Sci-fi "data archive" over Egyptian history: 375 sites across 9 regions with search and a region filter, a page per site, a name-entry intro with voice greeting and opening doors, pages for the project manifesto, capabilities facts and contact, a bilingual (English/Arabic) FAQ assistant that answers from written entries (not a live AI), background music and a cursor trail. Built with React, TypeScript, Vite and Tailwind CSS. Live: https://ysabbahy.github.io/Kemet_Protocol/ Code: https://github.com/YSabbahy/Kemet_Protocol
2) RaceCore (id: racecore) — Full-stack motorcycle and racing gear e-commerce store deployed on Vercel. React 19, TypeScript, Vite, Tailwind CSS and React Router storefront paired with an Express 5 and PostgreSQL (Neon) REST API in server/, Zod strict validation, Helmet headers, Origin allowlist and Postgres-backed rate limiting, with 52 automated tests (41 frontend Vitest tests + 11 Supertest API integration tests). Features: catalog of 54 products (5 superbikes, 31 riding gear, 18 parts) with category/subcategory filtering, search and price sorting; Build Your Kit (/kit) budget gear builder with pure unit-tested logic; product pages keyed by slug; cart and wishlist persisted in localStorage; transactional checkout with Idempotency-Key deduplication, sorted row locks, atomic stock checks and server-side prices in cents (free shipping above $200, card data rejected); accounts with scrypt password hashing, 7-day DB-backed HttpOnly session cookies and lockout; role-gated admin dashboard (/admin) for product CRUD and order statuses; contact, newsletter, events, track days, warranty, searchable dealers page and custom 404. No real payment processing. Live: https://racecore.vercel.app Code: https://github.com/YSabbahy/Racecore
3) Essence (id: essence) — Demo luxury fragrance storefront built with React, TypeScript and Vite. Catalog of 15 perfumes for men and women, discounts, wishlist, a My Signature list, contact and newsletter forms, dark mode, order form, search, price sorting, quick view and sign up / sign in with cookie auth (when run locally); no cart and no payments. The repo includes a Node.js, Express and PostgreSQL API with stock control, idempotent orders, accounts, an admin role, rate limiting and tests. Challenge: keeping orders and stock correct when requests arrive together. Live: https://essence-project.vercel.app/ Code: https://github.com/YSabbahy/Essence-project
4) Royal Checkers (id: royal-checkers) — 3D checkers game in the browser, a web port of a Python / Panda3D game. Built with React, TypeScript, Vite and Three.js. Negamax AI with alpha-beta pruning and iterative deepening in a Web Worker; four levels (Squire, Knight, Sovereign, Emperor), three themes, mandatory captures and multi-jumps, undo, hint, orbit/zoom camera. Live: https://ysabbahy.github.io/royal-checkers/ Code: https://github.com/YSabbahy/royal-checkers
Featured / best project: Essence.
Best match by need: e-commerce / full-stack -> RaceCore (React/TypeScript + Express 5/PostgreSQL) and Essence (React/TypeScript + Express/PostgreSQL); React skills -> RaceCore (and this portfolio itself); strongest visual identity / interaction craft -> Kemet Protocol; 3D, game logic and AI algorithms -> Royal Checkers.

This portfolio also has a case study of the assistant Worker and an "Under the hood" page that traces how a question is handled.

# JOURNEY
Phase 1 Foundations: HTML, CSS, JavaScript. Phase 2 Frameworks: React, Tailwind, Vite, React Router. Phase 3 Real projects: Essence, Royal Checkers, RaceCore, Kemet Protocol. Phase 4 Refinement: this portfolio (case studies, motion, craft).

# PROCESS (how he works)
Understand, Plan, Design, Build, Refine, Test: clarify what the interface must do, sketch pages/states/data, work out visual identity and interaction language, componentize and wire state so every link works, polish motion/spacing/edge cases, test across devices and "break it on purpose".

# HONEST LIMITS (say these plainly when relevant)
- Focus is front-end. Both RaceCore and Essence have Node.js, Express and PostgreSQL APIs, and he built a Cloudflare Worker for typed questions. No real payment integration in any project.
- He is a student; the portfolio lists no employment history, clients or years of professional experience.
- Projects are personal builds, not client work.

# CONTACT (the only contact details you may give)
Email: yh1410@fayoum.edu.eg (fastest, along with WhatsApp)
WhatsApp / phone: +20 101 515 5161
LinkedIn: https://www.linkedin.com/in/youssef-sabbahy-cs
GitHub: https://github.com/YSabbahy
Resume: downloadable PDF and an interactive resume page on the site.

# SITE
Sections: About, Projects, Skills, Journey, Process, Code, Contact. Each project has its own case-study page. Visitors can switch light/dark mode and red/green/blue themes, and press Ctrl/Cmd+K for a command palette.
`;
