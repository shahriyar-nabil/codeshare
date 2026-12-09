export const SLUG_MIN_LENGTH = 3;
export const SLUG_MAX_LENGTH = 40;

/** Lowercase, replace invalid runs with dashes, collapse and trim dashes. */
export function cleanSlug(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Normalize as the user types, keeping trailing dashes so they can continue. */
export function normalizeSlugInput(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-{2,}/g, "-")
    .slice(0, SLUG_MAX_LENGTH);
}

export function slugProblem(input: string): string | null {
  const slug = cleanSlug(input);

  if (!slug) {
    return "Use letters, numbers and dashes for the link ending.";
  }

  if (slug.length < SLUG_MIN_LENGTH) {
    return `The link ending must be at least ${SLUG_MIN_LENGTH} characters.`;
  }

  if (slug.length > SLUG_MAX_LENGTH) {
    return `The link ending must be ${SLUG_MAX_LENGTH} characters or fewer.`;
  }

  if (!/^[a-z0-9][a-z0-9-]*[a-z0-9]$/.test(slug)) {
    return "Start and end the link ending with a letter or number.";
  }

  return null;
}
