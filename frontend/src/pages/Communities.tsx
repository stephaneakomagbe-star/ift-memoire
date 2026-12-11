import { Link } from "react-router-dom";
import { useApi } from "../hooks/useAsync";
import type { Community } from "../types";
import { Empty, ErrorBlock, Loading, DemoTag } from "../components/ui";

export default function Communities() {
  const { data, isLoading, error } = useApi<Community[]>("/communities");
  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <h1 className="text-4xl">Communautés partenaires</h1>
      <p className="mt-3 max-w-2xl text-ardoise">Les associations, clubs et collectifs qui font vivre les événements de l'Institut français du Togo.</p>
      <div className="mt-8">
        {isLoading ? <Loading /> : error ? <ErrorBlock error={error} /> : !data?.length ? <Empty>Aucune communauté enregistrée.</Empty> :
          <ul className="grid gap-x-10 md:grid-cols-2">{data.map((c) => (
            <li key={c.id} className="border-t border-marine/20 py-5">
              <Link to={`/communautes/${c.id}`} className="text-xl font-semibold hover:underline">{c.name}</Link> {c.demo && <DemoTag />}
              <p className="text-sm text-dore-fonce">{c.domain}</p>
              <p className="mt-1 text-ardoise">{c.description}</p>
            </li>))}</ul>}
      </div>
    </div>
  );
}
