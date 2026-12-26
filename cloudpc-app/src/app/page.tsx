 "use client";

import { useMemo, useState } from "react";
import {
  Apple, ArrowUpRight, Clock3, Cloud, Cpu, Gamepad2, LayoutDashboard,
  LifeBuoy, Menu, Monitor, Server, Settings, ShieldCheck,
  TerminalSquare, X, Zap
} from "lucide-react";

type Machine = {
  id: string; name: string; subtitle: string; icon: typeof Monitor;
  accent: string; description: string; status: "Preview";
};

const machines: Machine[] = [
  { id: "windows", name: "Windows", subtitle: "Remote desktop", icon: Monitor, accent: "blue", description: "Windows desktop environment. A compatible Windows host and remote-access provider must be connected before deployment." , status: "Preview" },
  { id: "ubuntu", name: "Ubuntu", subtitle: "Linux workspace", icon: TerminalSquare, accent: "orange", description: "Linux environment for development and terminal workloads. Connect an authorized Linux host to enable sessions.", status: "Preview" },
  { id: "macos", name: "macOS", subtitle: "Apple desktop", icon: Apple, accent: "slate", description: "Requires eligible Apple hardware and compliant macOS hosting. This demo does not create macOS machines.", status: "Preview" },
  { id: "games", name: "Cloud Games", subtitle: "Game streaming", icon: Gamepad2, accent: "purple", description: "Cloud gaming requires a suitable GPU host, streaming software, and game licences. Not enabled in this demo.", status: "Preview" },
];

export default function Home() {
  const [active, setActive] = useState("Overview");
  const [selected, setSelected] = useState<Machine | null>(null);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => machines.filter(m => (m.name + m.subtitle).toLowerCase().includes(search.toLowerCase())), [search]);

  function requestDemo(machine: Machine) {
    setSelected(machine);
    setNotice("");
  }

  const nav = [
    { label: "Overview", icon: LayoutDashboard },
    { label: "My Machines", icon: Server },
    { label: "Settings", icon: Settings },
    { label: "Help & Support", icon: LifeBuoy },
  ];

  return (
    <main className="min-h-screen bg-[#070b14] text-slate-100">
      <div className="flex min-h-screen">
        <aside className={`${mobileMenu ? "fixed inset-y-0 left-0 z-40 flex" : "hidden"} w-64 shrink-0 flex-col border-r border-white/[0.07] bg-[#0b1120] p-5 md:sticky md:top-0 md:flex md:h-screen`}>
          <div className="flex items-center justify-between gap-3 px-1">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 shadow-lg shadow-blue-950/40"><Cloud size={22}/></div>
              <div><div className="font-bold tracking-tight">CloudPC <span className="text-blue-400">Hub</span></div><div className="text-[11px] text-slate-500">CLOUD WORKSPACE</div></div>
            </div>
            <button className="md:hidden rounded-lg p-2 text-slate-400 hover:bg-white/5" onClick={() => setMobileMenu(false)} aria-label="Close menu"><X size={18}/></button>
          </div>

          <div className="mt-10 text-[10px] font-bold uppercase tracking-[.2em] text-slate-600">Workspace</div>
          <nav className="mt-3 space-y-1">
            {nav.map(item => {
              const Icon = item.icon;
              return <button key={item.label} onClick={() => { setActive(item.label); setMobileMenu(false); }} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm transition ${active === item.label ? "bg-blue-500/10 text-blue-300 ring-1 ring-blue-400/20" : "text-slate-400 hover:bg-white/[0.04] hover:text-white"}`}><Icon size={17}/>{item.label}</button>;
            })}
          </nav>

          <div className="mt-auto rounded-2xl border border-blue-400/15 bg-gradient-to-br from-blue-500/10 to-violet-500/5 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold"><ShieldCheck size={16} className="text-blue-300"/> Safe preview mode</div>
            <p className="mt-2 text-xs leading-5 text-slate-400">No machines are provisioned yet. Connect a trusted compute provider before enabling public sessions.</p>
          </div>
          <div className="mt-5 flex items-center gap-3 border-t border-white/[0.07] pt-5">
            <div className="grid h-9 w-9 place-items-center rounded-full bg-slate-800 text-sm font-bold">G</div>
            <div><div className="text-sm font-medium">Guest user</div><div className="text-xs text-slate-500">Demo workspace</div></div>
            <span className="ml-auto rounded-md bg-white/5 px-2 py-1 text-[10px] text-slate-400">DEMO</span>
          </div>
        </aside>

        {mobileMenu && <button aria-label="Close navigation overlay" className="fixed inset-0 z-30 bg-black/60 md:hidden" onClick={() => setMobileMenu(false)}/>}

        <section className="min-w-0 flex-1">
          <header className="sticky top-0 z-20 flex h-[72px] items-center justify-between border-b border-white/[0.07] bg-[#070b14]/90 px-4 backdrop-blur-xl sm:px-7">
            <div className="flex items-center gap-3">
              <button className="rounded-lg border border-white/10 p-2 text-slate-300 md:hidden" onClick={() => setMobileMenu(true)} aria-label="Open menu"><Menu size={18}/></button>
              <div><div className="text-sm font-semibold">{active}</div><div className="text-xs text-slate-500">Manage your cloud environment</div></div>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              <span className="hidden items-center gap-2 rounded-full border border-emerald-400/15 bg-emerald-400/[0.06] px-3 py-1.5 text-xs text-emerald-300 sm:flex"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400"/> Platform preview</span>
              <button onClick={() => setNotice("Account login will be added when authentication is connected.")} className="rounded-xl border border-white/10 px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-white/5">Sign in</button>
            </div>
          </header>

          <div className="mx-auto max-w-6xl px-4 py-8 sm:px-7 sm:py-10">
            <div className="relative overflow-hidden rounded-3xl border border-blue-400/15 bg-gradient-to-br from-[#14264a] via-[#101a33] to-[#17132e] p-6 sm:p-9">
              <div className="absolute -right-16 -top-24 h-72 w-72 rounded-full bg-blue-500/15 blur-3xl"/>
              <div className="absolute bottom-[-90px] right-1/3 h-48 w-48 rounded-full bg-violet-500/10 blur-3xl"/>
              <div className="relative max-w-2xl">
                <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-300/20 bg-blue-300/10 px-3 py-1.5 text-[11px] font-semibold text-blue-200"><Zap size={13}/> YOUR CLOUD WORKSPACE</div>
                <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-5xl">Your computer.<br/><span className="bg-gradient-to-r from-blue-300 to-violet-300 bg-clip-text text-transparent">Anywhere.</span></h1>
                <p className="mt-4 max-w-lg text-sm leading-6 text-slate-300/75 sm:text-base">Explore virtual workspaces from one simple dashboard. Choose an environment to learn what is needed to bring it online.</p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <button onClick={() => document.getElementById("machines")?.scrollIntoView({ behavior: "smooth" })} className="inline-flex items-center gap-2 rounded-xl bg-blue-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-950/40 transition hover:bg-blue-400">Explore machines <ArrowUpRight size={16}/></button>
                  <span className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-xs text-slate-300"><Clock3 size={15}/> Session limit: planned 6 hours</span>
                </div>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
              {[
                { label: "Machine types", value: "04", icon: Cpu, color: "text-blue-300" },
                { label: "Active sessions", value: "00", icon: Monitor, color: "text-emerald-300" },
                { label: "Compute status", value: "Not connected", icon: Server, color: "text-amber-300" },
                { label: "Your plan", value: "Preview", icon: ShieldCheck, color: "text-violet-300" },
              ].map(stat => { const Icon = stat.icon; return <div key={stat.label} className="rounded-2xl border border-white/[0.07] bg-[#0d1422] p-4 sm:p-5"><Icon size={18} className={stat.color}/><div className="mt-4 text-xl font-bold sm:text-2xl">{stat.value}</div><div className="mt-1 text-xs text-slate-500">{stat.label}</div></div>; })}
            </div>

            <div id="machines" className="mt-10 scroll-mt-24">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div><div className="text-xs font-semibold uppercase tracking-[.18em] text-blue-300">Choose your environment</div><h2 className="mt-2 text-2xl font-bold">Available machines</h2><p className="mt-1 text-sm text-slate-500">Select a machine to view requirements.</p></div>
                <div className="relative"><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search machines..." className="w-full rounded-xl border border-white/10 bg-[#0d1422] px-4 py-2.5 text-sm text-white outline-none placeholder:text-slate-600 focus:border-blue-400/50 sm:w-56"/></div>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {filtered.map(machine => {
                  const Icon = machine.icon;
                  const accent = machine.accent === "blue" ? "text-blue-300 bg-blue-400/10" : machine.accent === "orange" ? "text-orange-300 bg-orange-400/10" : machine.accent === "purple" ? "text-purple-300 bg-purple-400/10" : "text-slate-200 bg-slate-400/10";
                  return <article key={machine.id} className="group rounded-2xl border border-white/[0.08] bg-[#0d1422] p-5 transition hover:-translate-y-0.5 hover:border-blue-400/30 hover:bg-[#101a2c]">
                    <div className="flex items-center justify-between"><div className={`grid h-12 w-12 place-items-center rounded-2xl ${accent}`}><Icon size={23}/></div><span className="rounded-full border border-white/10 px-2.5 py-1 text-[10px] text-slate-500">PREVIEW</span></div>
                    <h3 className="mt-5 text-lg font-bold">{machine.name}</h3><p className="mt-1 text-xs text-slate-500">{machine.subtitle}</p>
                    <button onClick={() => requestDemo(machine)} className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] py-3 text-xs font-semibold text-slate-200 transition hover:border-blue-400/30 hover:bg-blue-500/10 hover:text-blue-200">View requirements <ArrowUpRight size={14}/></button>
                  </article>;
                })}
                {filtered.length === 0 && <div className="col-span-full rounded-xl border border-dashed border-white/10 p-8 text-center text-sm text-slate-500">No matching machines.</div>}
              </div>
            </div>

            <div className="mt-8 rounded-2xl border border-amber-400/15 bg-amber-400/[0.04] p-5">
              <div className="flex gap-3"><ShieldCheck className="mt-0.5 shrink-0 text-amber-300" size={19}/><div><h3 className="text-sm font-semibold text-amber-100">Important: preview only</h3><p className="mt-1 text-xs leading-5 text-slate-400">This project is a frontend starter. It does not provide free VPS resources or create remote desktops yet. Public deployment needs an authorized compute provider, authentication, per-user quotas, abuse prevention, and secure credential handling.</p></div></div>
            </div>
            <footer className="mt-10 flex flex-col justify-between gap-2 border-t border-white/[0.07] pt-6 text-xs text-slate-600 sm:flex-row"><span>© 2026 CloudPC Hub</span><span>Built for learning and responsible cloud computing.</span></footer>
          </div>
        </section>
      </div>

      {selected && <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-4" onClick={() => setSelected(null)}>
        <div role="dialog" aria-modal="true" aria-labelledby="machine-title" className="w-full max-w-md rounded-t-3xl border border-white/10 bg-[#101827] p-6 shadow-2xl sm:rounded-3xl" onClick={e => e.stopPropagation()}>
          <div className="flex items-start justify-between"><div><div className="text-xs font-semibold uppercase tracking-widest text-blue-300">Machine details</div><h2 id="machine-title" className="mt-2 text-2xl font-bold">{selected.name}</h2></div><button onClick={() => setSelected(null)} className="rounded-lg p-2 text-slate-400 hover:bg-white/5" aria-label="Close"><X size={18}/></button></div>
          <p className="mt-4 text-sm leading-6 text-slate-400">{selected.description}</p>
          <div className="mt-5 rounded-xl border border-amber-400/15 bg-amber-400/[0.05] p-4 text-xs leading-5 text-amber-100/80">Deployment is disabled in this starter. No credentials or remote connection will be generated.</div>
          <button onClick={() => { setSelected(null); setNotice(`${selected.name}: preview only. Connect an authorized compute provider to enable deployment.`); }} className="mt-5 w-full rounded-xl bg-blue-500 py-3 text-sm font-semibold hover:bg-blue-400">Got it</button>
        </div>
      </div>}

      {notice && <div className="fixed bottom-5 left-1/2 z-[60] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 rounded-xl border border-blue-400/20 bg-[#17243b] px-4 py-3 text-sm text-blue-100 shadow-2xl">{notice}<button onClick={() => setNotice("")} className="float-right ml-3 text-blue-300">Dismiss</button></div>}
    </main>
  );
}
