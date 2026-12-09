import hljs from "highlight.js/lib/common";

const MAX_DETECT_CHARS = 20_000;

// highlight.js language ids -> shiki language ids we support
const HLJS_TO_SHIKI: Record<string, string> = {
  bash: "shellscript",
  shell: "shellscript",
  c: "c",
  cpp: "cpp",
  csharp: "csharp",
  css: "css",
  go: "go",
  ini: "toml",
  java: "java",
  javascript: "javascript",
  json: "json",
  kotlin: "kotlin",
  less: "css",
  markdown: "markdown",
  php: "php",
  python: "python",
  ruby: "ruby",
  rust: "rust",
  scss: "scss",
  sql: "sql",
  swift: "swift",
  typescript: "typescript",
  xml: "xml",
  yaml: "yaml",
};

// A CSS rule needs a selector and a declaration block with `property: value`.
// Checking this keeps ordinary prose (which the statistical detector tends to
// label "css") from being highlighted as CSS.
function looksLikeCss(text: string): boolean {
  const rule =
    /(?:^|[}\n;{])\s*(?:[.#]?[\w-]+(?:\s*[,>+~]\s*[.#]?[\w-]+)*|@[\w-]+[^{}]*)\s*\{([^{}]*)\}/;
  const match = rule.exec(text);
  if (!match) return false;
  return /[-a-z]+\s*:\s*[^;{}]+/i.test(match[1]);
}

// Natural-language text (even with a stray brace) should stay unhighlighted.
function looksLikeProse(text: string): boolean {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length < 4) return false;
  const plainWords = words.filter((word) =>
    /^[A-Za-z][A-Za-z'’-]*[.,;:!?]?$/.test(word),
  );
  return plainWords.length / words.length >= 0.7;
}

// Deterministic checks for the languages people paste most often. These run
// before the statistical detector, which is unreliable on short snippets.
function fromHeuristics(code: string): string | null {
  const text = code.trim();
  if (!text) return null;
  const head = text.slice(0, 4000);

  if (head.startsWith("{") || head.startsWith("[")) {
    try {
      JSON.parse(text);
      return "json";
    } catch {
      // not JSON, keep going
    }
  }

  if (
    /^<!doctype html/i.test(head) ||
    /<(html|head|body|div|span|p|a|section|article|header|footer|ul|ol|li|table|tr|td|form|input|button|script|style)\b[^>]*>/i.test(
      head,
    )
  ) {
    return "html";
  }

  if (
    /^[ \t]*(def\s+\w+\s*\(|class\s+\w+[^\n]*:|from\s+\S+\s+import\s|import\s+[\w.]+(?:\s+as\s+\w+)?\s*$)/m.test(
      head,
    ) ||
    /^[ \t]*(print|len|range)\s*\(/m.test(head)
  ) {
    return "python";
  }

  if (
    /^[ \t]*(interface\s+\w+|type\s+\w+\s*=)/m.test(head) ||
    /:\s*(string|number|boolean|void|unknown|any)\b/.test(head)
  ) {
    return "typescript";
  }

  if (
    /=>|\bconsole\.(log|error|warn|info)\b|\b(const|let|var)\s+\w+\s*=|\bfunction\s+\w*\s*\(|\brequire\s*\(|^[ \t]*import\s+.+\s+from\s+['"]/m.test(
      head,
    )
  ) {
    return "javascript";
  }

  if (
    /^[ \t]*(select|insert\s+into|update|delete\s+from|create\s+(table|index|database)|alter\s+table|drop\s+table)\b/i.test(
      head,
    )
  ) {
    return "sql";
  }

  if (/^#!.*\b(bash|sh|zsh)\b/.test(head) || /^[ \t]*\$\s+\S/m.test(head)) {
    return "shellscript";
  }

  if (looksLikeCss(head)) {
    return "css";
  }

  return null;
}

export function detectLanguage(code: string): string {
  const heuristic = fromHeuristics(code);
  if (heuristic) return heuristic;

  const sample = code.slice(0, MAX_DETECT_CHARS);
  if (looksLikeProse(sample)) return "plaintext";

  try {
    const result = hljs.highlightAuto(sample);
    const detected = result.language
      ? HLJS_TO_SHIKI[result.language]
      : undefined;
    if (!detected) return "plaintext";
    if (detected === "css" && !looksLikeCss(sample)) return "plaintext";
    return detected;
  } catch {
    return "plaintext";
  }
}
