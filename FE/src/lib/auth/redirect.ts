const DEFAULT_REDIRECT_PATH = "/dashboard";
const APPLICATION_ORIGIN = "http://titiptin.local";

export function getSafeRedirectPath(destination: string | null): string {
  if (
    !destination ||
    !destination.startsWith("/") ||
    destination.startsWith("//") ||
    destination.startsWith("/\\")
  ) {
    return DEFAULT_REDIRECT_PATH;
  }

  try {
    const url = new URL(destination, APPLICATION_ORIGIN);

    if (url.origin !== APPLICATION_ORIGIN) {
      return DEFAULT_REDIRECT_PATH;
    }

    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return DEFAULT_REDIRECT_PATH;
  }
}
