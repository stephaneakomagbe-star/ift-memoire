import { CheckCircle2, XCircle } from "lucide-react";
import { useApi } from "../../hooks/useAsync";
import type { Dashboard as D } from "../../types";
import { ErrorBlock, Loading } from "../../components/ui";

const Flag = ({ ok, label }: { ok: boolean; label: string }) => (
  <li className="flex items-center gap-2">{ok ? <CheckCircle2 className="h-5 w-5 text-green-700" aria-hidden /> : <XCircle className="h-5 w-5 text-red-700" aria-hidden />}{label} : {ok ? "configuré" : "non configuré"}</li>
);

export default function Dashboard() {
  const { data, isLoading, error } = useApi<D>("/admin/dashboard");
  if (isLoading) return <Loading />;
  if (error || !data) return <ErrorBlock error={error} />;
  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl">Tableau de bord</h1>
      <dl className="mt-6 grid gap-6 sm:grid-cols-3">
        {[["Événements", data.stats.events], ["Communautés", data.stats.communities], ["Hors publication", data.drafts]].map(([l, v]) => (
          <div key={String(l)} className="border-t-2 border-dore pt-3"><dd className="font-serif text-4xl">{v}</dd><dt className="text-sm text-ardoise">{l}</dt></div>))}
      </dl>
      <h2 className="mt-10 text-xl">Connexions</h2>
      <ul className="mt-3 space-y-2"><Flag ok={data.notion} label="Notion" /><Flag ok={data.groq} label="Groq" /></ul>
      {data.stats.demo && <p className="mt-4 text-sm text-ardoise">Notion n'est pas configuré : le site affiche des données de démonstration et la publication est désactivée.</p>}
      <h2 className="mt-10 text-xl">Dernière synchronisation</h2>
      <p className="mt-2 text-ardoise">{data.sync.last_sync ? `${new Date(data.sync.last_sync).toLocaleString("fr-FR")} — ${data.sync.message}` : data.sync.message}</p>
    </div>
  );
}
