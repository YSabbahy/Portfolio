import { useEffect, useState } from "react";
import Reveal from "./Reveal";

const GITHUB_USER = "YSabbahy";

type GitHubCommit = { message?: string };
type GitHubEvent = {
  id: string;
  type: string;
  created_at: string;
  repo?: { name: string };
  payload?: { commits?: GitHubCommit[]; ref_type?: string; size?: number };
};

type GroupedActivity = {
  key: string;
  repo: string;
  count: number;
  type: "push" | "create";
  latestAt: string;
  message?: string;
  commitsCount: number;
};

function timeAgo(dateStr: string) {
  const diffMs = Math.max(0, Date.now() - new Date(dateStr).getTime());
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  return `${months}mo ago`;
}

function groupEvents(raw: GitHubEvent[]): GroupedActivity[] {
  const relevant = raw
    .filter((e) => e.type === "PushEvent" || e.type === "CreateEvent")
    .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));

  const map = new Map<string, GroupedActivity>();
  for (const ev of relevant) {
    const repo = ev.repo?.name || GITHUB_USER;
    const isPush = ev.type === "PushEvent";
    const key = `${repo}:${isPush ? "push" : "create"}`;
    const firstMsg = ev.payload?.commits?.[ev.payload.commits.length - 1]?.message?.split("\n")[0];
    const size = ev.payload?.size ?? ev.payload?.commits?.length ?? 1;

    const existing = map.get(key);
    if (existing) {
      existing.count += 1;
      existing.commitsCount += isPush ? size : 0;
      if (!existing.message && firstMsg) existing.message = firstMsg;
    } else {
      map.set(key, {
        key,
        repo,
        count: 1,
        type: isPush ? "push" : "create",
        latestAt: ev.created_at,
        message: firstMsg,
        commitsCount: isPush ? size : 0,
      });
    }
  }
  return [...map.values()].slice(0, 5);
}

export default function BuildLog() {
  const [status, setStatus] = useState<"loading" | "ok" | "error" | "empty">("loading");
  const [items, setItems] = useState<GroupedActivity[]>([]);

  useEffect(() => {
    let cancelled = false;
    fetch(`https://api.github.com/users/${GITHUB_USER}/events/public?per_page=30`)
      .then((res) => {
        if (!res.ok) throw new Error(`GitHub API ${res.status}`);
        return res.json() as Promise<unknown>;
      })
      .then((data) => {
        if (cancelled) return;
        const grouped = groupEvents(Array.isArray(data) ? (data as GitHubEvent[]) : []);
        if (grouped.length === 0) {
          setStatus("empty");
        } else {
          setItems(grouped);
          setStatus("ok");
        }
      })
      .catch(() => {
        if (!cancelled) setStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section
      className="section-block px-6 md:px-16 max-w-7xl mx-auto relative z-10 py-14 sm:py-16 md:py-20"
      data-index="07"
      id="build-log"
    >
      <Reveal className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-2">
        <div>
          <span className="section-eyebrow">Live Pulse</span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mt-3">
            Recent GitHub activity.
          </h2>
        </div>
        <a
          className="inline-flex items-center gap-2 text-xs text-gray-400 hover:text-white transition-colors font-mono self-start md:self-auto pb-1 border-b border-white/10 hover:border-red-500"
          href={`https://github.com/${GITHUB_USER}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          @{GITHUB_USER} on GitHub ↗
        </a>
      </Reveal>
      <Reveal className="buildlog-panel">
        {status === "loading" && (
          <div className="buildlog-skeletons" aria-label="Loading GitHub activity">
            {[0, 1, 2].map((row) => (
              <div className="buildlog-skeleton-row" key={row}>
                <span className="buildlog-skeleton-dot" />
                <span className="buildlog-skeleton-bar" />
                <span className="buildlog-skeleton-time" />
              </div>
            ))}
          </div>
        )}
        {status === "error" && (
          <p className="buildlog-msg">
            Couldn't reach the GitHub API right now.{" "}
            <a
              href={`https://github.com/${GITHUB_USER}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              View the profile directly ↗
            </a>
          </p>
        )}
        {status === "empty" && (
          <p className="buildlog-msg">No recent public activity to show right now.</p>
        )}
        {status === "ok" && (
          <ul className="buildlog-list">
            {items.map((item) => {
              const shortRepo = item.repo.replace(`${GITHUB_USER}/`, "");
              const label =
                item.type === "push"
                  ? item.count > 1
                    ? `${item.count} pushes${item.commitsCount > item.count ? ` · ${item.commitsCount} commits` : ""}`
                    : item.commitsCount > 1
                      ? `${item.commitsCount} commits`
                      : "pushed"
                  : "created repository";
              return (
                <li className="buildlog-item" key={item.key}>
                  <span className="buildlog-dot" aria-hidden="true" />
                  <div className="buildlog-content">
                    <div className="buildlog-row-top">
                      <a
                        className="buildlog-repo"
                        href={`https://github.com/${item.repo}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {shortRepo}
                      </a>
                      <span className="buildlog-pill">{label}</span>
                    </div>
                    {item.message && (
                      <p className="buildlog-commit-msg">{item.message}</p>
                    )}
                  </div>
                  <span className="buildlog-time">{timeAgo(item.latestAt)}</span>
                </li>
              );
            })}
          </ul>
        )}
      </Reveal>
    </section>
  );
}
