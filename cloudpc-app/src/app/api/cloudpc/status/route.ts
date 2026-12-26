import { NextResponse } from "next/server";
import { getGitHubConfig, githubFetch, verifyDashboardAuth } from "@/lib/github";

export async function GET(request: Request) {
  if (!verifyDashboardAuth(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { owner, repo, workflowFile } = getGitHubConfig();
    const res = await githubFetch(
      `/repos/${owner}/${repo}/actions/workflows/${workflowFile}/runs?per_page=10`
    );

    if (!res.ok) {
      const errText = await res.text();
      return NextResponse.json(
        { error: `Gagal mengambil status workflow (${res.status})`, details: errText },
        { status: res.status }
      );
    }

    const data = await res.json();
    const runs = (data.workflow_runs || []).map((run: Record<string, unknown>) => {
      let machineStatus = "Stopped";
      if (run.status === "queued" || run.status === "in_progress") {
        machineStatus = run.status === "queued" ? "Starting" : "Running";
      } else if (run.conclusion === "failure" || run.conclusion === "timed_out") {
        machineStatus = "Failed";
      }

      return {
        runId: String(run.id),
        name: run.name,
        status: run.status,
        conclusion: run.conclusion,
        machineStatus,
        htmlUrl: run.html_url,
        createdAt: run.created_at,
        updatedAt: run.updated_at,
      };
    });

    return NextResponse.json({ ok: true, runs });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Internal server error" },
      { status: 500 }
    );
  }
}
