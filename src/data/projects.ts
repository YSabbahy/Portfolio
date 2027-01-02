const BASE = import.meta.env.BASE_URL;

export type Project = {
  id: string;
  index?: string;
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
  highlights?: string[];
  tags: string[];
  placeholderClass?: string;
  placeholderGlyph?: string;
};

export const PROJECTS: Project[] = [
  {
    id: "essence",
    index: "01",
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
      "Luxury fragrance storefront with live search, quick view, wishlist, My Signature quiz, and checkout — backed by a Node.js & PostgreSQL API with atomic stock checks and idempotent orders.",
    highlights: ["Full-Stack", "Atomic Stock", "Idempotent API"],
    tags: ["React", "TypeScript", "Node.js", "PostgreSQL", "E-commerce", "Full-stack"],
  },
  {
    id: "racecore",
    index: "02",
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
      "Full-stack motorsport store with 54 products, a Build Your Kit builder, admin dashboard, and Express 5 + PostgreSQL API.",
    highlights: ["54 Products", "Kit Builder", "Neon Postgres"],
    tags: ["React", "TypeScript", "Node.js", "PostgreSQL", "E-commerce", "Full-stack"],
  },
  {
    id: "kemet-protocol",
    index: "03",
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
      "Sci-fi terminal archive over 375 real Egyptian sites across 9 regions, with bilingual FAQ and ambient audio.",
    highlights: ["375 Sites", "Bilingual FAQ", "Sci-Fi UI"],
    tags: ["React", "TypeScript", "Vite", "Tailwind CSS", "Interactive"],
  },
  {
    id: "royal-checkers",
    index: "04",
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
      "3D checkers powered by Three.js against a Minimax / Alpha-Beta AI — four levels, three themes, undo and hints.",
    highlights: ["Three.js 3D", "Alpha-Beta AI", "4 Levels"],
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
