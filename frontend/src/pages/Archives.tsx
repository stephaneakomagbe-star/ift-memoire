import { useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import { useApi } from "../hooks/useAsync";
import type { Community, EventItem, Stats } from "../types";
import EventRow from "../components/EventRow";
import { Empty, ErrorBlock, Loading } from "../components/ui";

export default function Archives() {
  const [sp, setSp] = useSearchParams();
  const set = (k: string, v: string) => { const n = new URLSearchParams(sp); v ? n.set(k, v) : n.delete(k); setSp(n, { replace: true }); };
  const qs = new URLSearchParams({ q: sp.get("q") ?? "", year: sp.get("year") ?? "", category: sp.get("category") ?? "", community: sp.get("community") ?? "" });
  const stats = useApi<Stats>("/stats");
  const communities = useApi<Community[]>("/communities");
  const events = useApi<EventItem[]>(`/events?${qs}`);

  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <h1 className="text-4xl">Archives</h1>
      <form role="search" onSubmit={(e) => e.preventDefault()} className="mt-8 grid gap-4 md:grid-cols-4">
        <div className="md:col-span-4">
          <label className="label" htmlFor="q">Recherche</label>
          <div className="relative"><Search className="absolute left-3 top-2.5 h-4 w-4 text-ardoise" aria-hidden />
            <input id="q" className="field pl-9" defaultValue={sp.get("q") ?? ""} onChange={(e) => set("q", e.target.value)} placeholder="Titre, intervenant, communauté…" /></div>
        </div>
        {[["year", "Année", stats.data?.years.map((y) => [y, y])], ["category", "Catégorie", stats.data?.categories.map((c) => [c, c])], ["community", "Communauté", communities.data?.map((c) => [c.id, c.name])]].map(([k, l, opts]) => (
          <div key={k as string}><label className="label" htmlFor={k as string}>{l as string}</label>
            <select id={k as string} className="field" value={sp.get(k as string) ?? ""} onChange={(e) => set(k as string, e.target.value)}>
              <option value="">Toutes</option>{(opts as string[][] | undefined)?.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
            </select></div>
        ))}
      </form>
      <div className="mt-8" aria-live="polite">
        {events.isLoading ? <Loading /> : events.error ? <ErrorBlock error={events.error} /> :
          events.data?.length ? <ul className="border-b border-marine/20">{events.data.map((e) => <EventRow key={e.id} e={e} />)}</ul> :
          <Empty>Aucune archive ne correspond à ces critères.</Empty>}
      </div>
    </div>
  );
}
