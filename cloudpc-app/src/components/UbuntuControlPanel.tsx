"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Play, Square, RefreshCw, Terminal, KeyRound, ExternalLink, AlertCircle } from "lucide-react";

interface WorkflowRun {
  runId: string;
  name: string;
  status: string;
  conclusion: string | null;
  machineStatus: "Starting" | "Running" | "Stopped" | "Failed";
  htmlUrl: string;
  createdAt: string;
  updatedAt: string;
}

export default function UbuntuControlPanel() {
  const [accessKey, setAccessKey] = useState("");
  const [rdpUser, setRdpUser] = useState("cloudpc");
  const [runs, setRuns] = useState<WorkflowRun[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const fetchStatus = useCallback(async () => {
    if (!accessKey) return;
    try {
      const res = await fetch("/api/cloudpc/status", {
        headers: { "x-cloudpc-key": accessKey },
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal memuat status runner.");
        return;
      }
      setError(null);
      setRuns(data.runs || []);
    } catch {
      setError("Tidak dapat terhubung ke API backend.");
    }
  }, [accessKey]);

  useEffect(() => {
    if (!accessKey) return;
    fetchStatus();
    const id = setInterval(fetchStatus, 10000);
    return () => clearInterval(id);
  }, [accessKey, fetchStatus]);

  const handleStart = async () => {
    setLoading(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch("/api/cloudpc/start", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-cloudpc-key": accessKey,
        },
        body: JSON.stringify({ username: rdpUser }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal membuat Cloud PC.");
      setNotice(data.message);
      setTimeout(fetchStatus, 3000);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Terjadi kesalahan.");
    } finally {
      setLoading(false);
    }
  };

  const handleStop = async (runId: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/cloudpc/stop", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-cloudpc-key": accessKey,
        },
        body: JSON.stringify({ runId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menghentikan sesi.");
      setNotice(data.message);
      setTimeout(fetchStatus, 2000);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Terjadi kesalahan.");
    } finally {
      setLoading(false);
    }
  };

  const activeRun = runs.find(
    (r) => r.machineStatus === "Running" || r.machineStatus === "Starting"
  );

  return (
    <div className="rounded-2xl border border-indigo-500/30 bg-slate-900/70 p-6 text-slate-100 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Terminal className="w-5 h-5 text-indigo-400" />
            Ubuntu Cloud PC Control (Live Backend)
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Runner sementara via GitHub Actions + XFCE + XRDP + Tailscale (maks. 4 jam/sesi).
          </p>
        </div>
        <button
          onClick={fetchStatus}
          disabled={!accessKey}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs hover:bg-slate-800 disabled:opacity-40"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <label className="text-xs space-y-1">
          <span className="text-slate-300 flex items-center gap-1">
            <KeyRound className="w-3.5 h-3.5" /> Dashboard Access Key (ADMIN_ACCESS_KEY)
          </span>
          <input
            type="password"
            value={accessKey}
            onChange={(e) => setAccessKey(e.target.value)}
            placeholder="Masukkan access key dari .env.local"
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </label>
        <label className="text-xs space-y-1">
          <span className="text-slate-300">Username RDP</span>
          <input
            type="text"
            value={rdpUser}
            onChange={(e) => setRdpUser(e.target.value)}
            placeholder="cloudpc"
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </label>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-200">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {notice && (
        <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-200">
          {notice}
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          onClick={handleStart}
          disabled={loading || !accessKey || Boolean(activeRun)}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium hover:bg-indigo-500 disabled:opacity-40"
        >
          <Play className="w-4 h-4" />
          {activeRun ? "Sesi Sedang Aktif" : "Create Cloud PC (Ubuntu)"}
        </button>

        {activeRun && (
          <button
            onClick={() => handleStop(activeRun.runId)}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-sm font-medium hover:bg-red-500 disabled:opacity-40"
          >
            <Square className="w-4 h-4" />
            Stop Session ({activeRun.runId})
          </button>
        )}
      </div>

      <div className="space-y-2 pt-2">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Riwayat Sesi GitHub Actions
        </h4>
        {runs.length === 0 ? (
          <p className="text-xs text-slate-500">
            Masukkan Access Key untuk memuat riwayat sesi nyata dari GitHub Actions.
          </p>
        ) : (
          <div className="divide-y divide-slate-800 rounded-xl border border-slate-800 bg-slate-950/60">
            {runs.map((run) => (
              <div
                key={run.runId}
                className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`rounded-full px-2 py-0.5 font-medium ${
                      run.machineStatus === "Running"
                        ? "bg-emerald-500/20 text-emerald-300"
                        : run.machineStatus === "Starting"
                        ? "bg-amber-500/20 text-amber-300"
                        : run.machineStatus === "Failed"
                        ? "bg-red-500/20 text-red-300"
                        : "bg-slate-800 text-slate-400"
                    }`}
                  >
                    {run.machineStatus}
                  </span>
                  <span className="font-mono text-slate-300">Run #{run.runId}</span>
                </div>
                <a
                  href={run.htmlUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-indigo-400 hover:underline"
                >
                  Logs <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
