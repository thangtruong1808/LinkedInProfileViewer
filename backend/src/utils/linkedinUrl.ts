export type LinkedInProfileUrl = {
  slug: string;
  canonicalUrl: string;
};

const PROFILE_PATH = /^\/in\/([^/]+)\/?$/i;

export function parseLinkedInProfileUrl(
  input: string,
): LinkedInProfileUrl | null {
  const trimmed = input.trim();
  if (!trimmed) {
    return null;
  }

  const withProtocol = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  let parsed: URL;
  try {
    parsed = new URL(withProtocol);
  } catch {
    return null;
  }

  const host = parsed.hostname.toLowerCase();
  if (host !== 'linkedin.com' && !host.endsWith('.linkedin.com')) {
    return null;
  }

  const match = parsed.pathname.match(PROFILE_PATH);
  if (!match?.[1]) {
    return null;
  }

  let slug: string;
  try {
    slug = decodeURIComponent(match[1]).trim();
  } catch {
    return null;
  }

  if (!slug || slug.includes('/')) {
    return null;
  }

  return {
    slug,
    canonicalUrl: `https://www.linkedin.com/in/${encodeURIComponent(slug)}`,
  };
}
