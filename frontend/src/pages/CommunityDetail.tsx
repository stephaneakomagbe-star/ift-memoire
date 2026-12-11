import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Mail, Globe } from "lucide-react";
import { useApi } from "../hooks/useAsync";
import type { Community, EventItem } from "../types";
import EventRow from "../components/EventRow";
import { Empty, ErrorBlock, Loading } from "../components/ui";

export default function CommunityDetail() {
  const { id } = useParams();
  const { data, isLoading, error } = useApi<{ community: Community; events: EventItem[] }>(`/communities/${id}`);
  if (isLoading) return <div className="mx-auto max-w-3xl px-5"><Loading /></div>;
  if (error || !data) return <div className="mx-auto max-w-3xl px-5 py-12"><ErrorBlock error={error} /></div>;
  const { community: c, events } = data;
  return (
    <div className="mx-auto max-w-4xl px-5 py-12">
      <Link to="/communautes" className="inline-flex items-center gap-2 text-sm underline"><ArrowLeft className="h-4 w-4" aria-hidden />Toutes les communautés</Link>
      <h1 className="mt-6 text-4xl font-semibold">{c.name}</h1>
      {c.domain && <p className="mt-1 text-dore-fonce">{c.domain}</p>}
      <p className="mt-4 max-w-prose text-lg">{c.description}</p>
      <div className="mt-5 flex flex-wrap gap-6 text-sm">
        {c.public_email && <a className="flex items-center gap-2 underline" href={`mailto:${c.public_email}`}><Mail className="h-4 w-4" aria-hidden />{c.public_email}</a>}
        {c.socials && <span className="flex items-center gap-2"><Globe className="h-4 w-4" aria-hidden />{c.socials}</span>}
      </div>
      <h2 className="mt-12 text-2xl">Événements associés</h2>
      <div className="mt-4">{events.length ? <ul className="border-b border-marine/20">{events.map((e) => <EventRow key={e.id} e={e} />)}</ul> : <Empty>Aucun événement associé.</Empty>}</div>
    </div>
  );
}
