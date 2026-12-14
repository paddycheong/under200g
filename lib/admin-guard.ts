import type { NextRequest } from "next/server";

/**
 * Strictly restricts `/admin` and `/api/admin/*` to:
 *  1) Local development (`NODE_ENV === "development"`), OR
 *  2) Explicit `ADMIN_SECRET` match via `x-admin-secret` header.
 *
 * On Vercel production (where `ADMIN_SECRET` is unset), `/admin` returns 404
 * and `/api/admin/*` returns 403 — zero public exposure of internal tools.
 */
export function isLocalAdminEnabled(): boolean {
  return process.env.NODE_ENV === "development";
}

export function isAuthorizedAdminRequest(request?: NextRequest): boolean {
  if (isLocalAdminEnabled()) {
    return true;
  }

  const secret = process.env.ADMIN_SECRET?.trim();
  if (!secret || !request) {
    return false;
  }

  const provided =
    request.headers.get("x-admin-secret")?.trim() ??
    request.cookies.get("under200g_admin_secret")?.value?.trim();

  return Boolean(provided && provided === secret);
}
