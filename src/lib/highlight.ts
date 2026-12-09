import {
  createHighlighter,
  type BundledLanguage,
  type Highlighter,
} from "shiki";
import { LANGUAGES } from "./languages";

const THEME = "github-light";

declare global {
  var __shikiHighlighter: Promise<Highlighter> | undefined;
}

function getHighlighter(): Promise<Highlighter> {
  globalThis.__shikiHighlighter ??= createHighlighter({
    themes: [THEME],
    langs: LANGUAGES.map((language) => language.id as BundledLanguage),
  });
  return globalThis.__shikiHighlighter;
}

export async function highlightCode(
  code: string,
  language: string | null,
): Promise<string> {
  const highlighter = await getHighlighter();
  const loaded = highlighter.getLoadedLanguages();
  const requested = language as BundledLanguage | null;
  const lang = (
    requested && loaded.includes(requested) ? requested : "plaintext"
  ) as BundledLanguage;

  return highlighter.codeToHtml(code, { lang, theme: THEME });
}
