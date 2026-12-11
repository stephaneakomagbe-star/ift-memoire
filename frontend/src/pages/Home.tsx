import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, MessagesSquare } from "lucide-react";
import { useApi } from "../hooks/useAsync";
import type { Community, EventItem, Stats } from "../types";
import EventRow from "../components/EventRow";
import Tricolore from "../components/Tricolore";
import { CountUp, Reveal } from "../components/Reveal";
import { Empty, ErrorBlock, Loading } from "../components/ui";

export default function Home() {
  const nav = useNavigate();
  const [q, setQ] = useState("");
  const stats = useApi<Stats>("/stats");
  const events = useApi<EventItem[]>("/events");
  const communities = useApi<Community[]>("/communities");
  const go = (e: FormEvent) => { e.preventDefault(); nav(`/archives?q=${encodeURIComponent(q)}`); };

  return (
    <>
      <section className="bg-gradient-to-br from-bleu-nuit to-[#003a7a] text-white">
        <div className="mx-auto max-w-6xl px-5 pb-16 pt-14 sm:pt-20">
          <h1 className="max-w-4xl animate-fade-up text-4xl font-semibold leading-tight sm:text-6xl">
            Chaque événement laisse une trace. Nous lui donnons une{" "}
            <span className="underline decoration-rouge decoration-4 underline-offset-8">mémoire</span>.
          </h1>
          <p className="mt-6 max-w-2xl animate-fade-up text-lg text-white/75 [animation-delay:200ms]">
            Retrouvez les événements et les communautés partenaires de l'Institut français du Togo, réunis en un seul lieu.
          </p>
          <form onSubmit={go} role="search" className="mt-10 flex max-w-2xl animate-fade-up flex-col gap-3 [animation-delay:350ms] sm:flex-row">
            <label htmlFor="q" className="sr-only">Rechercher dans les archives</label>
            <input id="q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Un titre, un intervenant, une communauté…" className="field !border-white/30 !py-3 text-bleu-nuit" />
            <button className="btn-accent !py-3"><Search className="h-4 w-4" aria-hidden />Rechercher</button>
          </form>
          <dl className="mt-12 flex animate-fade-up flex-wrap gap-x-12 gap-y-4 border-t border-white/20 pt-6 [animation-delay:500ms]">
            {([["Événements archivés", stats.data?.events], ["Communautés partenaires", stats.data?.communities], ["Années couvertes", stats.data?.years.length]] as const).map(([l, v]) => (
              <div key={l}><dd className="font-serif text-4xl text-white"><CountUp value={v} /></dd><dt className="text-sm text-white/70">{l}</dt></div>
            ))}
          </dl>
        </div>
        <Tricolore className="h-2 origin-left animate-stripe-in" />
      </section>

      <section className="mx-auto max-w-6xl px-5 py-14">
        <Reveal>
          <div className="flex items-end justify-between gap-4">
            <h2 className="text-3xl">Événements récents</h2>
            <Link to="/archives" className="text-sm font-medium text-bleu underline">Voir toutes les archives</Link>
          </div>
        </Reveal>
        <Reveal delay={100}>
          {events.isLoading ? <Loading /> : events.error ? <ErrorBlock error={events.error} /> :
            events.data?.length ? <ul className="mt-6 border-b border-bleu-nuit/20">{events.data.slice(0, 6).map((e) => <EventRow key={e.id} e={e} />)}</ul> :
            <div className="mt-6"><Empty>Aucun événement archivé pour le moment.</Empty></div>}
        </Reveal>
      </section>

      <section className="bg-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-2">
          <Reveal>
            <h2 className="text-3xl">Communautés partenaires</h2>
            {communities.isLoading ? <Loading /> : communities.error ? <ErrorBlock error={communities.error} /> :
              <ul className="mt-5 space-y-2">{communities.data?.slice(0, 6).map((c) => <li key={c.id}><Link className="font-medium text-bleu underline" to={`/communautes/${c.id}`}>{c.name}</Link>{c.domain && <span className="text-ardoise"> — {c.domain}</span>}</li>)}</ul>}
            <Link to="/communautes" className="btn-ghost mt-6">Parcourir l'annuaire</Link>
          </Reveal>
          <Reveal delay={150} className="border-l-4 border-rouge pl-6">
            <h2 className="text-3xl">Demander aux archives</h2>
            <p className="mt-3 text-ardoise">Posez une question. La réponse s'appuie uniquement sur les fiches archivées et cite ses sources.</p>
            <Link to="/demander" className="btn-primary mt-6"><MessagesSquare className="h-4 w-4" aria-hidden />Poser une question</Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}