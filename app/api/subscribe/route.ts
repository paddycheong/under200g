import fs from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { email?: string; source?: string };
    const email = (body.email ?? "").trim().toLowerCase();
    const source = (body.source ?? "site").trim();

    if (!EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        {
          ok: false,
          error: "Enter a valid email address with @ and a domain (e.g. you@store.com).",
        },
        { status: 400 }
      );
    }

    const apiKey = process.env.BEEHIIV_API_KEY?.trim();
    const publicationId = process.env.BEEHIIV_PUBLICATION_ID?.trim();

    if (apiKey && publicationId) {
      const response = await fetch(
        `https://api.beehiiv.com/v2/publications/${encodeURIComponent(
          publicationId
        )}/subscriptions`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            reactivate_existing: true,
            send_welcome_email: true,
            utm_source: "under200g_web",
            utm_medium: source,
          }),
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        console.error("[Under200g] Beehiiv subscribe error:", response.status, errorText);
        return NextResponse.json(
          {
            ok: false,
            error: "Subscription service is temporarily busy. Please try again in a minute.",
          },
          { status: 502 }
        );
      }

      return NextResponse.json({
        ok: true,
        mode: "live",
        message: "You're subscribed to the Friday Radar. Check your inbox for confirmation.",
      });
    }

    // In local/writable environments without Beehiiv configured, persist durably to a gitignored JSONL file
    if (process.env.NODE_ENV === "development") {
      try {
        const waitlistPath = path.join(process.cwd(), "data", "waitlist-local.jsonl");
        const entry = JSON.stringify({
          email,
          source,
          recordedAt: new Date().toISOString(),
        });
        fs.appendFileSync(waitlistPath, `${entry}\n`, "utf-8");
      } catch (fsErr) {
        console.warn("[Under200g] Local waitlist file write skipped:", fsErr);
      }
      return NextResponse.json({
        ok: true,
        mode: "local_waitlist",
        message:
          "Saved to the local Friday Radar list. Explore the live teardowns anytime.",
      });
    }

    // In production without Beehiiv configured, never pretend to reserve an unpersisted signup
    console.error(
      `[Under200g] Newsletter signup rejected: BEEHIIV_API_KEY / BEEHIIV_PUBLICATION_ID missing (${email})`
    );
    return NextResponse.json(
      {
        ok: false,
        error:
          "Email delivery is currently undergoing maintenance. Bookmark the Fresh Drops directory and check back shortly.",
      },
      { status: 503 }
    );
  } catch (error) {
    console.error("[Under200g] Subscribe route error:", error);
    return NextResponse.json(
      {
        ok: false,
        error: "Could not read your request. Please re-enter your email and try again.",
      },
      { status: 400 }
    );
  }
}
