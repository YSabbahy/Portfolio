const BASE = import.meta.env.BASE_URL;

export type Project = {
  id: string;
  name: string;
  liveUrl?: string;
  codeUrl?: string;
  video?: string;
  noCaseStudy?: boolean;
  image?: string;
  imageSrcSet?: string;
  imageAlt: string;
  width: number;
  height: number;
  description: string;
  tags: string[];
  placeholderClass?: string;
  placeholderGlyph?: string;
};

export const PROJECTS: Project[] = [
  {
    id: "essence",
    video: `${BASE}videos/essence.mp4`,
    name: "Essence",
    liveUrl: "https://essence-project.vercel.app/",
    codeUrl: "https://github.com/YSabbahy/Essence-project",
    image: `${BASE}images/essence-thumb-v3.webp`,
    imageSrcSet: `${BASE}images/essence-thumb-v3-720.webp 720w, ${BASE}images/essence-thumb-v3.webp 1365w`,
    imageAlt: "Essence — luxury fragrance e-commerce site",
    width: 1365,
    height: 627,
    description:
      "A demo luxury fragrance storefront — catalog with discounts, search, sorting and quick view, wishlist, My Signature, dark mode and order form, backed by a Node.js and PostgreSQL API with sign-in, atomic stock checks that prevent overselling, and idempotency keys that stop duplicate orders.",
    tags: ["React", "TypeScript", "Node.js", "PostgreSQL", "E-commerce", "Full-stack"],
  },
  {
    id: "racecore",
    video: `${BASE}videos/race-v2.mp4`,
    name: "RaceCore",
    liveUrl: "https://racecore.vercel.app",
    codeUrl: "https://github.com/YSabbahy/Racecore",
    image: `${BASE}images/racecore-thumb.webp`,
    imageSrcSet: `${BASE}images/racecore-thumb-720.webp 720w, ${BASE}images/racecore-thumb.webp 1365w`,
    imageAlt: "RaceCore — full-stack superbikes and racing gear e-commerce storefront",
    width: 1365,
    height: 627,
    description:
      "A full-stack motorcycle and racing gear storefront — 54 products, Build Your Kit budget gear builder, wishlist, cart, admin dashboard and checkout, backed by an Express 5 and PostgreSQL (Neon) API with session-cookie auth, atomic stock checks, idempotency keys and server-side pricing.",
    tags: ["React", "TypeScript", "Node.js", "PostgreSQL", "E-commerce", "Full-stack"],
  },
  {
    id: "kemet-protocol",
    video: `${BASE}videos/kemet.mp4`,
    name: "Kemet Protocol",
    liveUrl: "https://ysabbahy.github.io/Kemet_Protocol/",
    codeUrl: "https://github.com/YSabbahy/Kemet_Protocol",
    image: `${BASE}images/kemet-thumb.webp`,
    imageSrcSet: `${BASE}images/kemet-thumb-720.webp 720w, ${BASE}images/kemet-thumb.webp 1365w`,
    imageAlt: "Kemet Protocol — interactive ancient Egypt data archive",
    width: 1365,
    height: 627,
    description:
      'A sci-fi terminal interface over real Egyptian history — a searchable archive of 375 sites across 9 regions, with a name-entry intro, a bilingual FAQ assistant and background music.',
    tags: ["React", "TypeScript", "Vite", "Tailwind CSS", "Interactive"],
  },
  {
    id: "royal-checkers",
    video: `${BASE}videos/royal.mp4`,
    name: "Royal Checkers",
    liveUrl: "https://ysabbahy.github.io/royal-checkers/",
    codeUrl: "https://github.com/YSabbahy/royal-checkers",
    image: `${BASE}images/royal-checkers-thumb.webp`,
    imageSrcSet: `${BASE}images/royal-checkers-thumb-720.webp 720w, ${BASE}images/royal-checkers-thumb.webp 1365w`,
    imageAlt: "Royal Checkers — 3D checkers board and game panel",
    width: 1365,
    height: 626,
    description:
      "A 3D checkers game against a Minimax / Alpha-Beta AI — four difficulty levels, three themes, undo and hints, built with React, TypeScript and Three.js.",
    tags: ["React", "TypeScript", "Three.js", "Game"],
  },
];

// Has a case study but is not one of the four showcase projects in the grid.
export const WORKER_PROJECT: Project = {
  id: "assistant-worker",
  name: "Assistant Worker",
  codeUrl: "https://github.com/YSabbahy/Portfolio/tree/main/worker",
  imageAlt: "Assistant Worker",
  width: 1365,
  height: 627,
  description: "The Cloudflare Worker built to answer typed questions about Youssef.",
  tags: ["Cloudflare Workers", "Durable Objects", "JavaScript"],
  placeholderGlyph: "{ }",
};
