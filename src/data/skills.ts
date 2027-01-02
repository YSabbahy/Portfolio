export const SKILL_GROUPS = [
  {
    id: "frontend",
    title: "Frontend",
    items: ["HTML5", "CSS3", "JavaScript (ES6+)", "TypeScript", "React", "Tailwind CSS", "Three.js"],
  },
  {
    id: "backend",
    title: "Backend",
    items: ["Node.js", "Express", "PostgreSQL", "REST APIs"],
  },
  {
    id: "tools",
    title: "Tools & Ecosystem",
    items: ["Vite", "React Router", "Git & GitHub"],
  },
  {
    id: "programming",
    title: "Programming",
    items: ["C++", "OOP", "Data Structures", "Algorithms", "Problem Solving"],
  },
];

export const ALL_SKILLS = SKILL_GROUPS.flatMap((group) => group.items);
