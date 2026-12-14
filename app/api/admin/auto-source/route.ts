import { execFile } from "node:child_process";
import path from "node:path";
import { promisify } from "node:util";
import { NextRequest, NextResponse } from "next/server";
import { isAuthorizedAdminRequest } from "@/lib/admin-guard";

const execFileAsync = promisify(execFile);

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  if (!isAuthorizedAdminRequest(request)) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = (await request.json().catch(() => ({}))) as {
      dryRun?: boolean;
      limit?: number;
    };

    const scriptPath = path.join(process.cwd(), "scripts", "auto-source-cj.mjs");
    const args = [scriptPath];
    if (body.dryRun) {
      args.push("--dry-run");
    }
    if (body.limit && Number.isFinite(body.limit)) {
      args.push("--limit", String(Math.min(5, Math.max(1, Math.round(body.limit)))));
    }

    const { stdout, stderr } = await execFileAsync(process.execPath, args, {
      cwd: process.cwd(),
      timeout: 120_000,
      env: process.env,
    });

    return NextResponse.json({
      ok: true,
      output: stdout.trim(),
      stderr: stderr.trim() || undefined,
    });
  } catch (error) {
    const err = error as { stdout?: string; stderr?: string; message?: string };
    return NextResponse.json(
      {
        ok: false,
        error: err.stderr?.trim() || err.message || "Auto-sourcing script failed.",
        output: err.stdout?.trim() || undefined,
      },
      { status: 500 }
    );
  }
}
