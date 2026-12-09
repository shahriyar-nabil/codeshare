export type LanguageOption = {
  id: string;
  label: string;
};

export const LANGUAGES: LanguageOption[] = [
  { id: "plaintext", label: "Plain text" },
  { id: "javascript", label: "JavaScript" },
  { id: "typescript", label: "TypeScript" },
  { id: "jsx", label: "React (JSX)" },
  { id: "tsx", label: "React (TSX)" },
  { id: "json", label: "JSON" },
  { id: "html", label: "HTML" },
  { id: "css", label: "CSS" },
  { id: "scss", label: "SCSS" },
  { id: "python", label: "Python" },
  { id: "java", label: "Java" },
  { id: "c", label: "C" },
  { id: "cpp", label: "C++" },
  { id: "csharp", label: "C#" },
  { id: "go", label: "Go" },
  { id: "rust", label: "Rust" },
  { id: "php", label: "PHP" },
  { id: "ruby", label: "Ruby" },
  { id: "kotlin", label: "Kotlin" },
  { id: "swift", label: "Swift" },
  { id: "sql", label: "SQL" },
  { id: "shellscript", label: "Shell / Bash" },
  { id: "yaml", label: "YAML" },
  { id: "toml", label: "TOML" },
  { id: "markdown", label: "Markdown" },
  { id: "xml", label: "XML" },
  { id: "dockerfile", label: "Dockerfile" },
];

export function languageLabel(id: string | null | undefined): string {
  if (!id) return "Plain text";
  return LANGUAGES.find((language) => language.id === id)?.label ?? id;
}

/** Every paste expires 1 hour after it is created. */
export const PASTE_TTL_MS = 60 * 60 * 1000;
