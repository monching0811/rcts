import { createServerClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import {
  Shield,
  Terminal,
  Zap,
  HardDrive,
  Activity,
  Database,
  Server,
} from "lucide-react";

export default async function AdminPanel() {
  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore
            .getAll()
            .map(({ name, value }) => ({ name, value }));
        },
        setAll() {},
      },
    },
  );
  const { data: logs } = await supabase
    .from("system_audit_logs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <div className="min-h-screen bg-black text-green-500 font-mono p-8">
      <header className="flex justify-between items-center border-b border-green-900 pb-4 mb-8">
        <h1 className="text-xl font-bold flex items-center gap-2">
          <Shield size={24} /> RCTS_CORE_ADMIN_v1.0
        </h1>
        <div className="text-xs space-x-4">
          <span>CPU: 12%</span>
          <span>LATENCY: 24ms</span>
          <span className="text-white bg-green-900 px-2 uppercase">
            System Online
          </span>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8 text-white">
        <div className="border border-green-900 p-4 bg-green-950/20">
          <p className="text-xs text-green-500">API Handshakes</p>
          <p className="text-2xl font-bold">8/8 Active</p>
        </div>
        <div className="border border-green-900 p-4 bg-green-950/20">
          <p className="text-xs text-green-500">Database Size</p>
          <p className="text-2xl font-bold">1.4 GB</p>
        </div>
      </div>

      <div className="bg-zinc-900 rounded border border-zinc-800 p-4">
        <h2 className="text-white mb-4 flex items-center gap-2 underline">
          <Terminal size={18} /> System Activity Logs
        </h2>
        <div className="space-y-2 text-sm">
          {logs?.map((log: any) => (
            <div
              key={log.log_id}
              className="flex gap-4 border-b border-zinc-800 pb-1"
            >
              <span className="text-zinc-500">
                [{new Date(log.created_at).toLocaleTimeString()}]
              </span>
              <span className="text-blue-400 font-bold">{log.action_type}</span>
              <span className="text-zinc-300">{log.description}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
