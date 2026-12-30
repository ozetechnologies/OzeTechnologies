import type { ReactNode } from "react";

function safeHref(href: string) {
  if (href.startsWith("/") || href.startsWith("mailto:") || href.startsWith("tel:")) return href;
  if (href.startsWith("https://") || href.startsWith("http://")) return href;
  return null;
}

function renderInline(text: string, keyPrefix: string) {
  const nodes: ReactNode[] = [];
  const pattern = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\)|https?:\/\/[^\s]+|\/[a-z0-9\-_/]+)/gi;
  let last = 0;
  let index = 0;
  for (const match of text.matchAll(pattern)) {
    const start = match.index ?? 0;
    if (start > last) nodes.push(text.slice(last, start));
    const token = match[0];
    if (token.startsWith("**") && token.endsWith("**")) {
      nodes.push(<strong key={`${keyPrefix}-b-${index}`}>{token.slice(2, -2)}</strong>);
    } else if (token.startsWith("[")) {
      const parts = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      const href = parts?.[2] ? safeHref(parts[2]) : null;
      nodes.push(
        href ? (
          <a
            key={`${keyPrefix}-a-${index}`}
            href={href}
            className="text-primary-glow underline underline-offset-2"
          >
            {parts?.[1]}
          </a>
        ) : (
          token
        ),
      );
    } else {
      const href = safeHref(token);
      nodes.push(
        href ? (
          <a
            key={`${keyPrefix}-u-${index}`}
            href={href}
            className="text-primary-glow underline underline-offset-2"
          >
            {token}
          </a>
        ) : (
          token
        ),
      );
    }
    last = start + token.length;
    index += 1;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

export function ChatMarkdown({ text, caret = false }: { text: string; caret?: boolean }) {
  const blocks = text.split(/\n{2,}/);
  const lastIndex = Math.max(blocks.length - 1, 0);
  const caretNode = caret ? <span className="chat-caret" aria-hidden="true" /> : null;
  return (
    <div className="space-y-2 text-sm leading-relaxed">
      {blocks.map((block, blockIndex) => {
        const lines = block.split("\n");
        const list = lines.every((line) => /^[-*]\s+/.test(line));
        const showCaret = caret && blockIndex === lastIndex;
        if (list) {
          return (
            <ul key={blockIndex} className="list-disc space-y-1 pl-4">
              {lines.map((line, lineIndex) => (
                <li key={lineIndex}>
                  {renderInline(line.replace(/^[-*]\s+/, ""), `${blockIndex}-${lineIndex}`)}
                  {showCaret && lineIndex === lines.length - 1 ? caretNode : null}
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={blockIndex}>
            {renderInline(block.replace(/\n/g, " "), String(blockIndex))}
            {showCaret ? caretNode : null}
          </p>
        );
      })}
    </div>
  );
}
