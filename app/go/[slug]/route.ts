import { NextRequest, NextResponse } from "next/server";
import { resolveAffiliateTarget } from "@/data/affiliates";

export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const target = resolveAffiliateTarget(slug);

  if (!target) {
    return NextResponse.redirect(new URL("/", request.url), {
      status: 302,
      headers: {
        "X-Robots-Tag": "noindex, nofollow",
        "Cache-Control": "no-store",
      },
    });
  }

  return NextResponse.redirect(target.url, {
    status: 302,
    headers: {
      "X-Robots-Tag": "noindex, nofollow",
      "Cache-Control": "no-store",
    },
  });
}
