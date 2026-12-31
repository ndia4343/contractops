import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

const isPublicRoute = createRouteMatcher([
  "/",
  "/login(.*)",
  "/api/health",
  "/api/auth/(.*)",
]);

const isProtectedRoute = createRouteMatcher([
  "/workspace(.*)",
  "/dashboard(.*)",
  "/api/audit(.*)",
  "/api/audit-contract(.*)",
  "/api/margin-check(.*)",
  "/api/send-brief(.*)",
  "/api/tenant(.*)",
  "/api/construction/playbooks(.*)",
]);

export default clerkMiddleware(async (auth, req) => {
  if (isPublicRoute(req)) {
    return;
  }

  // Allow read-only playbook preset lookup on public workspace preview
  if (
    req.nextUrl.pathname.startsWith("/api/construction/playbooks") &&
    req.method === "GET"
  ) {
    return;
  }

  if (isProtectedRoute(req) || req.method !== "GET") {
    await auth.protect();
  }
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
