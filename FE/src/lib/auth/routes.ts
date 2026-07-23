const PROTECTED_ROUTE_PREFIXES = [
  "/dashboard",
  "/sessions",
  "/history",
  "/reminders",
  "/profile",
] as const;

const AUTH_FORM_ROUTES = ["/login", "/register"] as const;

function matchesRoutePrefix(pathname: string, prefix: string) {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

export function isProtectedRoute(pathname: string): boolean {
  return PROTECTED_ROUTE_PREFIXES.some((prefix) =>
    matchesRoutePrefix(pathname, prefix),
  );
}

export function isAuthRoute(pathname: string): boolean {
  return AUTH_FORM_ROUTES.some((route) => pathname === route);
}
