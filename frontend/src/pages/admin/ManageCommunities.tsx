import { useState, type FormEvent } from "react";
import { Plus, Loader2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "../../services/api";
import { useApi } from "../../hooks/useAsync";
import type { Community } from "../../types";
import { Empty, ErrorBlock, Loading } from "../../components/ui";

const empty = { name: "", domain: "", description: "", contact: "", public_email: "", socials: "" };

export default function ManageCommunities() {
  const qc = useQueryClient();
  const { data, isLoading, error } = useApi<Community[]>("/admin/communities");
  const [f, setF] = useState(empty);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<unknown>(null);
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true); setErr(null);
    try { await api.post("/admin/communities", f); setF(empty); await qc.invalidateQueries(); } catch (x) { setErr(x); } finally { setBusy(false); }
  };
  const inp = (k: keyof typeof empty, label: string, type = "text") => (
    <div><label className="label" htmlFor={k}>{label}</label><input id={k} type={type} className="field" value={f[k]} required={k === "name"} onChange={(e) => setF({ ...f, [k]: e.target.value })} /></div>);
  return (
    <div className="max-w-4xl">
      <h1 className="text-3xl">Communautés</h1>
      {isLoading ? <Loading /> : error ? <ErrorBlock error={error} /> : !data?.length ? <div className="mt-6"><Empty>Aucune communauté.</Empty></div> :
        <ul className="mt-6 divide-y divide-marine/15 border-y border-marine/15">{data.map((c) => <li key={c.id} className="py-3"><p className="font-medium">{c.name}</p><p className="text-sm text-ardoise">{c.domain}{c.demo && " — démonstration"}</p></li>)}</ul>}
      <h2 className="mt-10 text-xl">Ajouter une communauté</h2>
      <form onSubmit={submit} className="mt-4 grid gap-4 sm:grid-cols-2">
        {inp("name", "Nom")}{inp("domain", "Domaine")}{inp("contact", "Contact")}{inp("public_email", "E-mail public", "email")}{inp("socials", "Réseaux sociaux")}
        <div className="sm:col-span-2"><label className="label" htmlFor="desc">Description</label><textarea id="desc" rows={3} className="field" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></div>
        {err != null && <div className="sm:col-span-2"><ErrorBlock error={err} /></div>}
        <div><button className="btn-primary" disabled={busy}>{busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Plus className="h-4 w-4" aria-hidden />}Enregistrer dans Notion</button></div>
      </form>
    </div>
  );
}
