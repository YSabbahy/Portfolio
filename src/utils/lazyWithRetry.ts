import { lazy, type ComponentType } from "react";

const RETRY_DELAY_MS = 350;

function readReloadFlag(key: string): boolean {
  try {
    return sessionStorage.getItem(key) === "1";
  } catch {
    return true; // storage blocked — avoid reload loops
  }
}

function writeReloadFlag(key: string, value: boolean) {
  try {
    if (value) sessionStorage.setItem(key, "1");
    else sessionStorage.removeItem(key);
  } catch {
    /* storage blocked */
  }
}

// Wraps React.lazy so a transient network drop or stale chunk after a new deploy
// retries once, and if needed reloads the page a single time before bubbling to ErrorBoundary.
export function lazyWithRetry<T extends ComponentType<unknown>>(
  importer: () => Promise<{ default: T }>,
  key: string
) {
  const storageKey = `chunk-reload:${key}`;
  return lazy(async () => {
    try {
      const mod = await importer();
      writeReloadFlag(storageKey, false);
      return mod;
    } catch (firstErr) {
      await new Promise((resolve) => window.setTimeout(resolve, RETRY_DELAY_MS));
      try {
        const mod = await importer();
        writeReloadFlag(storageKey, false);
        return mod;
      } catch (secondErr) {
        if (!readReloadFlag(storageKey)) {
          writeReloadFlag(storageKey, true);
          window.location.reload();
          return new Promise<{ default: T }>(() => {});
        }
        throw secondErr ?? firstErr;
      }
    }
  });
}
