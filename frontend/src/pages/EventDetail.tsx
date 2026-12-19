import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CalendarDays, ExternalLink, Mic, Tag, Users } from "lucide-react";
import { useApi } from "../hooks/useAsync";
import type { EventItem } from "../types";
import { ErrorBlock, Loading, DemoTag } from "../components/ui";
import { formatDate } from "../utils/format";

export default function EventDetail() {
  const { id } = useParams();
  const { data: e, isLoading, error } = useApi<EventItem>(`/events/${id}`);
  if (isLoading) return <div className="mx-auto max-w-3xl px-5"><Loading /></div>;
  if (error || !e) return <div className="mx-auto max-w-3xl px-5 py-12"><ErrorBlock error={error} /></div>;
  const meta = [
    [CalendarDays, "Date", formatDate(e.date)], [Tag, "Catégorie", e.category], [Mic, "Intervenants", e.speakers],
    [Users, "Participants estimés", e.participants?.toString()],
  ] as const;
  return (
    <article className="mx-auto max-w-3xl px-5 py-12">
      <Link to="/archives" className="inline-flex items-center gap-2 text-sm underline"><ArrowLeft className="h-4 w-4" aria-hidden />Retour aux archives</Link>
      <h1 className="mt-6 flex flex-wrap items-center gap-3 text-4xl font-semibold">{e.title}{e.demo && <DemoTag />}</h1>
      {e.summary && <p className="mt-4 text-xl text-ardoise">{e.summary}</p>}
      {e.cover && (
        <img src={e.cover} alt={`Visuel de l'événement : ${e.title}`} onError={(ev) => (ev.currentTarget.style.display = "none")}
          className="mt-8 max-h-[30rem] w-full bg-bleu-nuit/5 object-contain" />
      )}
      <dl className="mt-8 grid gap-4 border-y border-marine/20 py-6 sm:grid-cols-2">
        {meta.filter(([, , v]) => v).map(([Icon, l, v]) => (
          <div key={l} className="flex gap-3"><Icon className="mt-0.5 h-5 w-5 text-dore-fonce" aria-hidden /><div><dt className="text-sm text-ardoise">{l}</dt><dd>{v}</dd></div></div>
        ))}
        {e.community_id && <div className="flex gap-3"><Users className="mt-0.5 h-5 w-5 text-dore-fonce" aria-hidden /><div><dt className="text-sm text-ardoise">Communauté</dt><dd><Link className="underline" to={`/communautes/${e.community_id}`}>{e.community_name || "Voir la fiche"}</Link></dd></div></div>}
      </dl>
      {e.description && <p className="mt-8 max-w-prose whitespace-pre-line leading-relaxed">{e.description}</p>}
      {e.media_url && <a href={e.media_url} target="_blank" rel="noopener noreferrer" className="btn-ghost mt-8"><ExternalLink className="h-4 w-4" aria-hidden />Voir le média</a>}
    </article>
  );
}
