import { hexclaveServerApp } from "@/hexclave/server";

/**
 * Server-side auth for route handlers, built on Hexclave.
 *
 * The app ships with a zero-config guest mode: when Hexclave isn't configured
 * (`hexclaveServerApp` is null), there is no notion of a signed-in user, so
 * `configured` is false and callers should treat the request as allowed.
 * Once cloud keys are set, `configured` is true and `user` is the authenticated
 * Hexclave user (or null when the request carries no valid session).
 *
 * Auth is read from the incoming request (cookie/authorization header) via
 * `getUser({ tokenStore: request })` — the documented Hexclave pattern.
 */
export async function getAuthedUser(request: Request) {
  if (!hexclaveServerApp) {
    return { configured: false as const, user: null };
  }
  const user = await hexclaveServerApp.getUser({ tokenStore: request });
  return { configured: true as const, user };
}

/**
 * Gate a costly/anonymous-unsafe endpoint behind sign-in, but stay a no-op in
 * guest mode so the app still runs out of the box. Returns a 401 `Response`
 * when auth is configured and the request is unauthenticated, otherwise null.
 */
export async function requireSignIn(request: Request): Promise<Response | null> {
  const { configured, user } = await getAuthedUser(request);
  if (configured && !user) {
    return Response.json(
      {
        error: "Sign in required",
        code: "auth_required",
        message: "Sign in to use AI features.",
      },
      { status: 401, headers: { "Cache-Control": "private, no-store" } }
    );
  }
  return null;
}
