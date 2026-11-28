/**
 * Returns the URL only when it is a path inside this app. Anything else ("https://evil.example",
 * "//evil.example", "/\evil") could send the user to another site after login (open redirect).
 */
export function safeReturnUrl(url: string | null | undefined): string | null {
  if (!url || !url.startsWith('/') || url.startsWith('//') || url.startsWith('/\\')) {
    return null;
  }

  if (url === '/login' || url.startsWith('/login?')) {
    return null;
  }

  return url;
}
