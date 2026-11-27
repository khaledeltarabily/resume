import { cn } from "@/lib/utils";
import type { CodeSnippet } from "@/types/resume";

const KEYWORDS: Record<CodeSnippet["language"], ReadonlySet<string>> = {
  swift: new Set(["struct", "class", "var", "let", "some", "private", "await", "async", "func", "return", "import", "in"]),
  kotlin: new Set(["fun", "val", "var", "by", "return", "class", "import", "it", "object"]),
  dart: new Set(["class", "extends", "final", "return", "const", "async", "await", "void"]),
};

// comment | string | @annotation | Type | identifier
const TOKEN = /(\/\/.*$)|("(?:[^"\\]|\\.)*")|(@\w+)|(\b[A-Z]\w*\b)|(\b[a-z_]\w*\b)/gm;

/**
 * A tiny, build-time syntax highlighter: enough to make three short snippets
 * read like an editor, without shipping a highlighting library.
 */
function highlight(code: string, language: CodeSnippet["language"]): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;

  for (const match of code.matchAll(TOKEN)) {
    const index = match.index ?? 0;
    if (index > lastIndex) nodes.push(code.slice(lastIndex, index));
    const [token, comment, string, annotation, type, identifier] = match;

    let className: string | undefined;
    if (comment) className = "text-subtle italic";
    else if (string) className = "text-android";
    else if (annotation) className = "text-tooling";
    else if (type) className = "text-[var(--tag)]";
    else if (identifier && KEYWORDS[language].has(identifier)) className = "text-accent";

    nodes.push(
      className ? (
        <span key={index} className={className}>
          {token}
        </span>
      ) : (
        token
      ),
    );
    lastIndex = index + token.length;
  }

  if (lastIndex < code.length) nodes.push(code.slice(lastIndex));
  return nodes;
}

/** Editor-style window with traffic lights, a filename tab and highlighted code. */
export function CodeWindow({ snippet, className }: { snippet: CodeSnippet; className?: string }) {
  return (
    <figure
      className={cn(
        "overflow-hidden rounded-2xl border border-border bg-[color-mix(in_oklab,var(--bg)_70%,transparent)]",
        className,
      )}
    >
      <figcaption className="flex items-center gap-3 border-b border-border px-4 py-2.5">
        <span aria-hidden className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-fg/15" />
          <span className="size-2.5 rounded-full bg-fg/15" />
          <span className="size-2.5 rounded-full bg-fg/15" />
        </span>
        <span className="font-mono text-[0.7rem] text-subtle">{snippet.filename}</span>
      </figcaption>
      <pre className="no-scrollbar overflow-x-auto p-4 font-mono text-[0.72rem] leading-[1.7] text-muted [mask-image:linear-gradient(to_right,black_90%,transparent)]">
        <code>{highlight(snippet.code, snippet.language)}</code>
      </pre>
    </figure>
  );
}
