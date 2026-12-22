const PROFILE_PATH = /^\/in\/([^/]+)\/?$/i;

export function isLinkedInProfileUrl(input: string): boolean {
  const trimmed = input.trim();
  if (!trimmed) {
    return false;
  }

  const withProtocol = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  try {
    const parsed = new URL(withProtocol);
    const host = parsed.hostname.toLowerCase();
    if (host !== 'linkedin.com' && !host.endsWith('.linkedin.com')) {
      return false;
    }

    return PROFILE_PATH.test(parsed.pathname);
  } catch {
    return false;
  }
}
