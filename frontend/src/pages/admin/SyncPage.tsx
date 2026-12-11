import { useState } from "react";
import { RefreshCw, Loader2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "../../services/api";
import { useApi } from "../../hooks/useAsync";
import type { SyncStatus } from "../../types";
import { ErrorBlock, Loading } from "../../components/ui";

export default function SyncPage() {
  const qc = useQueryClient();
  const { data, isLoading, error } = useApi<SyncStatus>("/admin/sync/status");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<unknown>(null);
  const run = async () => {
    setBusy(true); setErr(null);
    try { await api.post("/admin/sync"); await qc.invalidateQueries(); } catch (e) { setErr(e); } finally { setBusy(false); }
  };
  if (isLoading) return <Loading />;
  if (error || !data) return <ErrorBlock error={error} />;
  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl">Synchronisation Notion</h1>
      <p className="mt-2 text-ardoise">Notion est la source de vérité. Le cache du site est reconstruit à chaque synchronisation.</p>
      <button onClick={run} disabled={busy} className="btn-primary mt-6">{busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <RefreshCw className="h-4 w-4" aria-hidden />}Synchroniser maintenant</button>
      {err != null && <div className="mt-4"><ErrorBlock error={err} /></div>}
      <p className="mt-6">{data.events} événements, {data.communities} communautés{data.demo && " (données de démonstration)"}.</p>
      <h2 className="mt-8 text-xl">Historique</h2>
      <ul className="mt-3 divide-y divide-marine/15 border-y border-marine/15 text-sm">
        {data.history.length ? data.history.map((h) => <li key={h.at} className="flex gap-4 py-2"><time className="w-44 shrink-0 text-ardoise">{new Date(h.at).toLocaleString("fr-FR")}</time><span className={h.ok ? "" : "text-red-800"}>{h.message}</span></li>) : <li className="py-2 text-ardoise">Aucune synchronisation.</li>}
      </ul>
    </div>
  );
}
