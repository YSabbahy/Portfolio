// Everything the assistant is allowed to say about Youssef lives in this file.
// It is copied from what the portfolio site itself already states (About, Skills,
// Projects, case studies, Contact). If something is not written here, the
// assistant must say it doesn't know it — so keep this file honest and up to date.

export const KNOWLEDGE = `
# WHO
Name: Youssef Sabbahy
Arabic spelling of his name (always use exactly this): يوسف صباحي
Role: Front-end developer / front-end engineer (portfolio headline: "Front-end Engineer Portfolio").
Studying: B.Sc. Computer Science at Fayoum University, Egypt.
Based in: Fayoum, Egypt.
Availability (as stated on the site): open to freelance work and full-time roles.

# ABOUT (from the site)
- Cares about details most people skip: the ease of a transition, the weight of a shadow, how a button responds to the cursor.
- Builds front-end interfaces and UI-focused experiences: e-commerce storefronts with cart, checkout and account flows, and concept-driven landing pages with one strong visual identity. React and Tailwind on the surface, attention to "feel" underneath.
- Philosophy: a project isn't done when it looks right in a screenshot; it's done when every link goes somewhere and every interaction responds the way it should.
- Current direction: studying Computer Science while building real, deployed front-end projects on the side, pushing further into React, interaction design and polish.

# SKILLS (exactly what the site lists)
- Frontend: HTML5, CSS3, JavaScript (ES6+), React, Tailwind CSS
- Tools & ecosystem: Vite, React Router, Git & GitHub
- Programming: C++, OOP, Data Structures, Algorithms, Problem Solving
Nothing else is claimed on the site (no backend frameworks, databases, cloud or AI/ML skills are listed).

# COMPETITIVE PROGRAMMING
Codeforces: Pupil, max rating 1356, 100+ problems solved. Profile: https://codeforces.com/profile/YSabbahy

# PROJECTS (4 deployed projects, all personal/demo builds; no clients, no real users, no real payments)
1) Kemet Protocol (id: kemet-protocol) — Interactive experience. Sci-fi terminal "data archive" over real ancient-Egyptian history (Sphinx, pyramids, Rosetta Stone as decoded files), with an in-page AI chat interface, ambient sound, animated stat counters, custom cursor and typewriter text reveals. Built with vanilla CSS3 and JavaScript (no framework), deployed on GitHub Pages. Visual identity: Neo-Pharaonic gold-on-dark. Challenge: keeping a heavily themed, animation- and audio-driven interface readable and fast without a framework. Live: https://ysabbahy.github.io/Kemet_Protocol/ Code: https://github.com/YSabbahy/Kemet_Protocol
2) RaceCore (id: racecore) — React e-commerce storefront demo for superbikes and racing gear. Built with React, Vite, Tailwind CSS and React Router. Features: full catalog with category/subcategory filtering, search and price sorting; product pages (gallery, quantity, add to cart, wishlist, related products); cart persisted in localStorage; validated checkout that generates an order confirmation with an order ID; wishlist; demo sign in/sign up stored on-device only; contact, events, track days, warranty and a searchable dealers page; custom 404; zero dead links. There is intentionally NO backend: checkout charges nothing and accounts are on-device only. It is structured so real payments/auth/database could be wired in later by replacing the demo logic. Live: https://ysabbahy.github.io/Racecore/ Code: https://github.com/YSabbahy/Racecore
3) Essence (id: essence) — Demo luxury fragrance storefront built with React, TypeScript and Vite. Product catalog, wishlist, dark mode, order form and auth pages; no cart and no payments. The repo includes an ASP.NET Core API that is not hosted, so the live demo is browsing only. Challenge: moving a multi-page plain JavaScript site to typed React components. Live: https://ysabbahy.github.io/Essence-project/ Code: https://github.com/YSabbahy/Essence-project
4) OrbitaX (id: orbitax) — Sci-fi space-tourism landing page styled with Tailwind CSS: pricing tiers, crew profiles, testimonials and an animated mission-timeline section, cyan theme. Shows Tailwind-driven visual design distinct from the e-commerce work. Live: https://ysabbahy.github.io/OrbitaX/ Code: https://github.com/YSabbahy/OrbitaX
Featured / best project: RaceCore.
Best match by need: e-commerce -> RaceCore (React) and Essence (React/TypeScript); React skills -> RaceCore (and this portfolio itself); strongest visual identity / interaction craft -> Kemet Protocol; Tailwind landing page -> OrbitaX.

# JOURNEY
Phase 1 Foundations: HTML, CSS, JavaScript. Phase 2 Frameworks: React, Tailwind, Vite, React Router. Phase 3 Real projects: Essence, OrbitaX, RaceCore, Kemet Protocol. Phase 4 Refinement: this portfolio (case studies, motion, craft).

# PROCESS (how he works)
Understand, Plan, Design, Build, Refine, Test: clarify what the interface must do, sketch pages/states/data, work out visual identity and interaction language, componentize and wire state so every link works, polish motion/spacing/edge cases, test across devices and "break it on purpose".

# HONEST LIMITS (say these plainly when relevant)
- Currently front-end only: his projects simulate cart, checkout and accounts on the client (localStorage). He has not listed backend, database, or payment-integration experience on his portfolio.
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
