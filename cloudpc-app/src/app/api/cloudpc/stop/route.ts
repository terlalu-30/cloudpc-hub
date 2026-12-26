import { NextResponse } from "next/server";
import { getGitHubConfig, githubFetch, verifyDashboardAuth } from "@/lib/github";

export async function POST(request: Request) {
  if (!verifyDashboardAuth(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { runId } = await request.json();
    if (!runId) {
      return NextResponse.json({ error: "runId wajib diisi." }, { status: 400 });
    }

    const { owner, repo } = getGitHubConfig();
    const res = await githubFetch(
      `/repos/${owner}/${repo}/actions/runs/${encodeURIComponent(String(runId))}/cancel`,
      { method: "POST" }
    );

    if (!res.ok && res.status !== 202) {
      const errText = await res.text();
      return NextResponse.json(
        { error: `Gagal menghentikan sesi (${res.status})`, details: errText },
        { status: res.status }
      );
    }

    return NextResponse.json({
      ok: true,
      runId: String(runId),
      status: "Stopped",
      message: "Perintah penghentian sesi berhasil dikirim ke GitHub Actions.",
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Internal server error" },
      { status: 500 }
    );
  }
}
