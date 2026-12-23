import { Database, Terminal } from "lucide-react";

export function DbSetupBanner() {
  return (
    <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5 sm:p-6 text-amber-950 shadow-sm">
      <div className="flex items-start gap-3.5">
        <div className="h-10 w-10 rounded-xl bg-amber-200/80 text-amber-900 flex items-center justify-center shrink-0">
          <Database className="h-5 w-5" />
        </div>
        <div className="space-y-2.5 flex-1 min-w-0">
          <h2 className="text-base font-semibold">
            Connect your Neon Postgres database to start saving data
          </h2>
          <p className="text-sm text-amber-900/85">
            Create a free database on{" "}
            <a
              href="https://neon.tech"
              target="_blank"
              rel="noreferrer"
              className="underline font-medium hover:text-amber-950"
            >
              neon.tech
            </a>
            , copy <code className="px-1.5 py-0.5 rounded bg-amber-100 font-mono text-xs">.env.example</code>{" "}
            to <code className="px-1.5 py-0.5 rounded bg-amber-100 font-mono text-xs">.env.local</code>{" "}
            (and <code className="px-1.5 py-0.5 rounded bg-amber-100 font-mono text-xs">.env</code> for Drizzle CLI), paste your{" "}
            <code className="px-1.5 py-0.5 rounded bg-amber-100 font-mono text-xs">DATABASE_URL</code>, then run:
          </p>
          <div className="rounded-xl bg-zinc-900 text-zinc-100 px-4 py-3 text-xs font-mono flex items-start gap-2 overflow-x-auto">
            <Terminal className="h-4 w-4 text-teal-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div>pnpm db:push</div>
              <div className="text-zinc-400"># optional: add sample ingredients &amp; foods</div>
              <div>pnpm db:seed</div>
            </div>
          </div>
          <p className="text-xs text-amber-900/75">
            Restart the dev server after updating <code className="font-mono">.env.local</code>.
          </p>
        </div>
      </div>
    </div>
  );
}
