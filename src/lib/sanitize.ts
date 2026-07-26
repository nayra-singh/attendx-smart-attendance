const ENTITY_MAP: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#x27;",
};

const ENTITY_REGEX = /[&<>"']/g;

export function escapeHtml(str: string): string {
  return str.replace(ENTITY_REGEX, (ch) => ENTITY_MAP[ch] || ch);
}

export function stripTags(str: string): string {
  return str.replace(/<[^>]*>/g, "");
}

export function sanitize(str: string): string {
  return escapeHtml(stripTags(str)).trim();
}
