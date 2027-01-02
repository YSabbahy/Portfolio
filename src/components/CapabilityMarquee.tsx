import Reveal from "./Reveal";

const CAPABILITIES = [
  "React & TypeScript",
  "Full-Stack E-Commerce",
  "Three.js & 3D Web",
  "Express & PostgreSQL",
  "Cloudflare Workers",
  "60fps Motion Craft",
  "Zero-CLS Architecture",
  "Interactive Case Studies",
];

function MarqueeTrack({ hidden = false }: { hidden?: boolean }) {
  return (
    <div className="marquee-track" aria-hidden={hidden || undefined}>
      {CAPABILITIES.map((item) => (
        <span className="marquee-item" key={`${hidden ? "dup-" : ""}${item}`}>
          <span className="marquee-dot" aria-hidden="true" />
          {item}
        </span>
      ))}
    </div>
  );
}

export default function CapabilityMarquee() {
  return (
    <Reveal className="marquee-band" aria-label="Core engineering capabilities">
      <div className="marquee-viewport">
        <MarqueeTrack />
        <MarqueeTrack hidden />
      </div>
    </Reveal>
  );
}
