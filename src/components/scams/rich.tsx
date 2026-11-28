import type { ReactNode } from "react";
import Link from "next/link";

/** Renders **bold**, *italic*, `code` and [text](href) inside a string (same mini-markup as the guides). */
export function rich(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g);
  return parts.map((part, i) => {
    const bold = part.match(/^\*\*([^*]+)\*\*$/);
    if (bold) return <strong key={i} className="font-semibold text-blue-900">{bold[1]}</strong>;
    const italic = part.match(/^\*([^*]+)\*$/);
    if (italic) return <em key={i}>{italic[1]}</em>;
    const code = part.match(/^`([^`]+)`$/);
    if (code)
      return (
        <code key={i} className="rounded-sm bg-gray-100 px-1.5 py-0.5 font-mono text-[0.88em] text-blue-900">
          {code[1]}
        </code>
      );
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) {
      const [, label, href] = link;
      const className =
        "font-medium text-blue-700 underline underline-offset-[3px] hover:text-blue-900";
      return href.startsWith("/") ? (
        <Link key={i} href={href} className={className}>
          {label}
        </Link>
      ) : (
        <a key={i} href={href} target="_blank" rel="noopener noreferrer" className={className}>
          {label}
        </a>
      );
    }
    return part;
  });
}
