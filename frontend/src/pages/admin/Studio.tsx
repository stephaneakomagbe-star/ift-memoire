import { useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, ClipboardPaste, Loader2, Send, Sparkles } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "../../services/api";
import { useApi } from "../../hooks/useAsync";
import type { Community, EventItem, Extraction } from "../../types";
import { ErrorBlock } from "../../components/ui";

const CATEGORIES = ["Culture", "Cinéma", "Littérature", "Musique", "Éducation", "Langue française", "Arts visuels", "Débat", "Numérique", "Autre"];
const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

interface Draft { title: string; date: string; category: string; summary: string; description: string; speakers: string; participants: string; community_id: string; media_url: string; cover: string }

export default function Studio() {
  const qc = useQueryClient();
  const communities = useApi<Community[]>("/admin/communities");
  const [text, setText] = useState("");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [missing, setMissing] = useState<string[]>([]);
  const [hint, setHint] = useState("");
  const [validated, setValidated] = useState(false);
  const [busy, setBusy] = useState<"analyze" | "publish" | null>(null);
  const [err, setErr] = useState<unknown>(null);
  const [published, setPublished] = useState<EventItem | null>(null);

  const analyze = async () => {
    setBusy("analyze"); setErr(null); setPublished(null); setValidated(false);
    try {
      const x = await api.post<Extraction>("/admin/analyze", { text });
      const match = communities.data?.find((c) => x.community && norm(c.name) === norm(x.community));
      setHint(x.community && !match ? `Communauté citée dans le texte : « ${x.community} ». Elle n'existe pas encore dans Notion : créez-la ou choisissez-en une.` : "");
      setMissing(([["title", x.title], ["date", x.date], ["summary", x.summary], ["description", x.description], ["speakers", x.speakers.length ? "x" : null], ["participants", x.participants]] as const).filter(([, v]) => v == null || v === "").map(([k]) => k));
      setDraft({ title: x.title ?? "", date: x.date ?? "", category: x.category ?? "Autre", summary: x.summary ?? "", description: x.description ?? "", speakers: x.speakers.join(", "), participants: x.participants?.toString() ?? "", community_id: match?.id ?? "", media_url: x.media_links[0] ?? "", cover: "" });
    } catch (e) { setErr(e); } finally { setBusy(null); }
  };

  const publish = async () => {
    if (!draft) return;
    setBusy("publish"); setErr(null);
    try {
      const ev = await api.post<EventItem>("/admin/events", { ...draft, date: draft.date || null, participants: draft.participants === "" ? null : Number(draft.participants), community_id: draft.community_id || null, cover: draft.cover, source_text: text, validated });
      setPublished(ev); setDraft(null); setText(""); await qc.invalidateQueries();
    } catch (e) { setErr(e); } finally { setBusy(null); }
  };

  const set = (k: keyof Draft, v: string) => setDraft((d) => (d ? { ...d, [k]: v } : d));
  const flag = (k: string) => missing.includes(k) && <span className="ml-2 text-xs font-normal text-dore-fonce">non trouvé dans le texte</span>;

  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl">Studio d'archivage IA</h1>
      <p className="mt-2 text-ardoise">Collez une publication Facebook, un message WhatsApp ou un texte brut. L'IA propose une fiche ; vous relisez et corrigez chaque champ avant publication.</p>

      <label className="label mt-8" htmlFor="src"><ClipboardPaste className="mr-2 inline h-4 w-4" aria-hidden />Texte source</label>
      <textarea id="src" rows={8} className="field" value={text} onChange={(e) => setText(e.target.value)} placeholder="Collez le texte ici (20 caractères minimum)" />
      <button className="btn-primary mt-3" onClick={analyze} disabled={text.trim().length < 20 || busy !== null}>
        {busy === "analyze" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Sparkles className="h-4 w-4" aria-hidden />}Analyser avec l'IA
      </button>

      {err != null && <div className="mt-6"><ErrorBlock error={err} /></div>}
      {published && (
        <div role="status" className="mt-6 flex items-start gap-3 border-l-4 border-green-700 bg-green-50 p-4 text-sm">
          <CheckCircle2 className="mt-0.5 h-5 w-5 text-green-700" aria-hidden />
          <span>Enregistrement Notion confirmé. L'événement est public : <Link className="underline" to={`/evenements/${published.id}`}>{published.title}</Link>.</span>
        </div>)}

      {draft && (
        <section className="mt-10 border-t border-marine/20 pt-6" aria-label="Fiche à valider">
          <h2 className="text-2xl">Fiche à valider</h2>
          {hint && <p className="mt-3 text-sm text-dore-fonce">{hint}</p>}
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2"><label className="label" htmlFor="t">Titre{flag("title")}</label><input id="t" className="field" value={draft.title} onChange={(e) => set("title", e.target.value)} /></div>
            <div><label className="label" htmlFor="d">Date{flag("date")}</label><input id="d" type="date" className="field" value={draft.date} onChange={(e) => set("date", e.target.value)} /></div>
            <div><label className="label" htmlFor="c">Catégorie</label><select id="c" className="field" value={draft.category} onChange={(e) => set("category", e.target.value)}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></div>
            <div className="sm:col-span-2"><label className="label" htmlFor="s">Résumé{flag("summary")}</label><textarea id="s" rows={2} className="field" value={draft.summary} onChange={(e) => set("summary", e.target.value)} /></div>
            <div className="sm:col-span-2"><label className="label" htmlFor="ds">Description{flag("description")}</label><textarea id="ds" rows={5} className="field" value={draft.description} onChange={(e) => set("description", e.target.value)} /></div>
            <div><label className="label" htmlFor="sp">Intervenants{flag("speakers")}</label><input id="sp" className="field" value={draft.speakers} onChange={(e) => set("speakers", e.target.value)} /></div>
            <div><label className="label" htmlFor="p">Participants estimés{flag("participants")}</label><input id="p" type="number" min={0} className="field" value={draft.participants} onChange={(e) => set("participants", e.target.value)} /></div>
            <div><label className="label" htmlFor="co">Communauté</label><select id="co" className="field" value={draft.community_id} onChange={(e) => set("community_id", e.target.value)}><option value="">Aucune</option>{communities.data?.filter((c) => !c.demo).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
            <div><label className="label" htmlFor="m">Lien média</label><input id="m" type="url" className="field" value={draft.media_url} onChange={(e) => set("media_url", e.target.value)} /></div>
            <div className="sm:col-span-2"><label className="label" htmlFor="cv">Image de couverture (adresse https de l'image, facultatif)</label><input id="cv" type="url" className="field" placeholder="https://ift-memoire.vercel.app/archives/mon-image.jpg" value={draft.cover} onChange={(e) => set("cover", e.target.value)} /></div>
          </div>
          <label className="mt-6 flex items-start gap-3 text-sm"><input type="checkbox" className="mt-1" checked={validated} onChange={(e) => setValidated(e.target.checked)} />J'ai relu chaque champ et je valide cette fiche pour publication.</label>
          <button className="btn-gold mt-4" disabled={!validated || draft.title.trim().length < 3 || busy !== null} onClick={publish}>
            {busy === "publish" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Send className="h-4 w-4" aria-hidden />}Publier dans Notion
          </button>
        </section>)}
    </div>
  );
}
