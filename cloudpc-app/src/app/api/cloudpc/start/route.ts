import { NextResponse } from "next/server";
import crypto from "crypto";
import { getGitHubConfig, githubFetch, verifyDashboardAuth } from "@/lib/github";

export async function POST(request: Request) {
  if (!verifyDashboardAuth(request)) {
    return NextResponse.json({ error: "Unauthorized: Invalid access key." }, { status: 401 });
  }

  try {
    const body = await request.json().catch(() => ({}));
    const rawUser = typeof body.username === "string" ? body.username : "cloudpc";
    const rdpUser = rawUser.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 20) || "cloudpc";
    const sessionId = `ubuntu-${crypto.randomBytes(6).toString("hex")}`;
    const { owner, repo, workflowFile } = getGitHubConfig();

    const res = await githubFetch(
      `/repos/${owner}/${repo}/actions/workflows/${workflowFile}/dispatches`,
      {
        method: "POST",
        body: JSON.stringify({
          ref: "main",
          inputs: { session_id: sessionId, rdp_user: rdpUser },
        }),
      }
    );

    if (!res.ok) {
      const errText = await res.text();
      return NextResponse.json(
        { error: `Gagal memicu GitHub Actions (${res.status})`, details: errText },
        { status: res.status }
      );
    }

    return NextResponse.json({
      ok: true,
      sessionId,
      status: "Starting",
      message: "Workflow Ubuntu Cloud PC berhasil dipicu. Menunggu runner siap...",
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Internal server error" },
      { status: 500 }
    );
  }
}
