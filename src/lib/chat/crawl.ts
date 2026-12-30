import type { SourceDocument } from "./knowledge";

const BLOCKED = [/^\/api\b/, /^\/admin\b/];

function sameOrigin(base: URL, href: string) {
  try {
    const url = new URL(href, base);
    return url.origin === base.origin ? url : null;
  } catch {
    return null;
  }
}

function allowedPath(pathname: string) {
  return !BLOCKED.some((pattern) => pattern.test(pathname));
}

function decode(html: string) {
  return html
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

export function extractPage(html: string, url: string): SourceDocument {
  const title = decode(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? url).trim();
  const cleaned = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<nav[\s\S]*?<\/nav>/gi, " ")
    .replace(/<footer[\s\S]*?<\/footer>/gi, " ")
    .replace(/<header[\s\S]*?<\/header>/gi, " ");
  const headings = [...cleaned.matchAll(/<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/gi)].map((match) =>
    decode(match[1]?.replace(/<[^>]+>/g, " ") ?? "")
      .replace(/\s+/g, " ")
      .trim(),
  );
  const text = decode(cleaned.replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 8000);
  return {
    title: title || url,
    url,
    text: [headings.join(". "), text].filter(Boolean).join("\n"),
  };
}

async function readRobots(base: URL) {
  try {
    const response = await fetch(new URL("/robots.txt", base), { redirect: "follow" });
    if (!response.ok) return "";
    return await response.text();
  } catch {
    return "";
  }
}

function robotsAllows(robots: string, pathname: string) {
  if (!robots.trim()) return true;
  const lines = robots.split(/\r?\n/).map((line) => line.trim());
  let applies = false;
  const disallows: string[] = [];
  for (const line of lines) {
    if (/^user-agent:\s*\*/i.test(line)) applies = true;
    else if (/^user-agent:/i.test(line)) applies = false;
    else if (applies && /^disallow:\s*(.*)$/i.test(line)) {
      const rule = line.split(":")[1]?.trim() ?? "";
      if (rule) disallows.push(rule);
    }
  }
  return !disallows.some((rule) => pathname.startsWith(rule));
}

export async function crawlSite(origin: string, seedPaths: string[]) {
  const base = new URL(origin);
  const robots = await readRobots(base);
  const queue = [...new Set(seedPaths)];
  const seen = new Set<string>();
  const docs: SourceDocument[] = [];
  const errors: string[] = [];

  while (queue.length && docs.length < 40) {
    const path = queue.shift();
    if (!path || seen.has(path) || !allowedPath(path) || !robotsAllows(robots, path)) continue;
    seen.add(path);
    const url = new URL(path, base);
    try {
      const response = await fetch(url, {
        headers: { accept: "text/html", "user-agent": "OZE-Knowledge-Indexer/1.0" },
        redirect: "follow",
      });
      if (!response.ok) {
        errors.push(`${path} ${response.status}`);
        continue;
      }
      const html = await response.text();
      docs.push(extractPage(html, url.pathname));
      for (const match of html.matchAll(/href=["']([^"']+)["']/gi)) {
        const next = sameOrigin(base, match[1] ?? "");
        if (!next) continue;
        const nextPath = next.pathname;
        if (!seen.has(nextPath) && allowedPath(next.pathname)) queue.push(nextPath);
      }
    } catch (error) {
      errors.push(`${path} ${error instanceof Error ? error.message : "crawl-failed"}`);
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }

  return { docs, errors, crawled: [...seen] };
}
