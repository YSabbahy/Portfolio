import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { ASSISTANT_URL } from "../config/assistant";
import "./assistant.css";

// The chat panel (and everything it needs) is a separate chunk that only loads
// the first time someone opens the assistant, so it costs nothing on first paint.
const AssistantPanel = lazy(() => import("./AssistantPanel"));


export default function Assistant() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  const openPanel = useCallback(() => {
    setMounted(true);
    setOpen(true);
  }, []);
  const closePanel = useCallback(() => setOpen(false), []);

  useEffect(() => {
    window.addEventListener("open-assistant", openPanel);
    return () => window.removeEventListener("open-assistant", openPanel);
  }, [openPanel]);

  // Warm the chunk once the browser is idle so the first open feels instant.
  useEffect(() => {
    if (!ASSISTANT_URL) return undefined;
    const warm = () => import("./AssistantPanel");
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(warm, { timeout: 6000 });
      return () => window.cancelIdleCallback(id);
    }
    const t = setTimeout(warm, 4000);
    return () => clearTimeout(t);
  }, []);

  // Feature stays dormant until the Worker URL is configured (see .env.production).
  if (!ASSISTANT_URL) return null;

  return (
    <>
      {!open && (
        <button
          type="button"
          className="ai-launcher"
          onClick={openPanel}
          aria-label="Ask Youssef's AI assistant"
        >
          <span className="ai-launcher-dot" aria-hidden="true" />
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8L12 3zM18.5 15l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9.9-2.1z"
              fill="currentColor"
            />
          </svg>
          <span className="ai-launcher-label">Ask AI</span>
        </button>
      )}
      {mounted && (
        <Suspense fallback={null}>
          <AssistantPanel open={open} onClose={closePanel} />
        </Suspense>
      )}
    </>
  );
}
