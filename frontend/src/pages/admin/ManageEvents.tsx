import { useState } from "react";
import { Archive, Loader2, Undo2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "../../services/api";
import { useApi } from "../../hooks/useAsync";
import type { EventItem } from "../../types";
import { Empty, ErrorBlock, Loading } from "../../components/ui";
import { formatDate } from "../../utils/format";

export default function ManageEvents() {
  const qc = useQueryClient();
  const { data, isLoading, error } = useApi<EventItem[]>("/admin/events");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [err, setErr] = useState<unknown>(null);
  const setStatus = async (id: string, status: string) => {
    setBusyId(id); setErr(null);
    try { await api.patch(`/admin/events/${id}/status?status=${encodeURIComponent(status)}`); await qc.invalidateQueries(); } catch (e) { setErr(e); } finally { setBusyId(null); }
  };
  if (isLoading) return <Loading />;
  if (error) return <ErrorBlock error={error} />;
  return (
    <div className="max-w-4xl">
      <h1 className="text-3xl">Événements</h1>
      {err != null && <div className="mt-4"><ErrorBlock error={err} /></div>}
      <div className="mt-6">{!data?.length ? <Empty>Aucun événement. Utilisez le Studio d'archivage IA pour en ajouter.</Empty> :
        <ul className="divide-y divide-marine/15 border-y border-marine/15">{data.map((e) => (
          <li key={e.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div><p className="font-medium">{e.title}</p><p className="text-sm text-ardoise">{formatDate(e.date)} — {e.status || "Sans statut"}{e.demo && " — démonstration"}</p></div>
            {!e.demo && (e.status === "Publié"
              ? <button className="btn-ghost" disabled={busyId === e.id} onClick={() => setStatus(e.id, "Archivé")}>{busyId === e.id ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Archive className="h-4 w-4" aria-hidden />}Retirer du site</button>
              : <button className="btn-ghost" disabled={busyId === e.id} onClick={() => setStatus(e.id, "Publié")}><Undo2 className="h-4 w-4" aria-hidden />Republier</button>)}
          </li>))}</ul>}</div>
    </div>
  );
}
