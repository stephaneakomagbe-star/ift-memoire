import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Send, FileText, Users, Loader2 } from "lucide-react";
import { api } from "../services/api";
import type { Source } from "../types";
import { ErrorBlock } from "../components/ui";

interface Turn { q: string; a?: string; sources?: Source[]; error?: unknown }

export default function Assistant() {
  const [q, setQ] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [busy, setBusy] = useState(false);
  const ask = async (e: FormEvent) => {
    e.preventDefault();
    const question = q.trim();
    if (question.length < 3 || busy) return;
    setQ(""); setBusy(true);
    const i = turns.length;
    setTurns((t) => [...t, { q: question }]);
    try {
      const r = await api.post<{ answer: string; sources: Source[] }>("/assistant/ask", { question });
      setTurns((t) => t.map((x, k) => (k === i ? { ...x, a: r.answer, sources: r.sources } : x)));
    } catch (err) {
      setTurns((t) => t.map((x, k) => (k === i ? { ...x, error: err } : x)));
    } finally { setBusy(false); }
  };
  return (
    <div className="mx-auto max-w-3xl px-5 py-12">
      <h1 className="text-4xl">Demander aux archives</h1>
      <p className="mt-3 text-ardoise">Les réponses reposent uniquement sur les fiches archivées. Si l'information n'existe pas, l'assistant le dit.</p>
      <div className="mt-8 space-y-8" aria-live="polite">
        {turns.map((t, i) => (
          <section key={i}>
            <p className="font-serif text-xl">{t.q}</p>
            <div className="mt-3 border-l-4 border-dore pl-4">
              {t.error ? <ErrorBlock error={t.error} /> : t.a === undefined ? <p className="flex items-center gap-2 text-ardoise"><Loader2 className="h-4 w-4 animate-spin" aria-hidden />Recherche dans les archives…</p> : (
                <>
                  <p className="whitespace-pre-line leading-relaxed">{t.a}</p>
                  {!!t.sources?.length && (
                    <ul className="mt-3 space-y-1 text-sm">
                      {t.sources.map((s) => (
                        <li key={s.id}><Link to={s.url} className="inline-flex items-center gap-2 underline">
                          {s.type === "event" ? <FileText className="h-4 w-4" aria-hidden /> : <Users className="h-4 w-4" aria-hidden />}{s.title}</Link></li>))}
                    </ul>)}
                </>)}
            </div>
          </section>))}
      </div>
      <form onSubmit={ask} className="mt-10 flex gap-3">
        <label htmlFor="question" className="sr-only">Votre question</label>
        <input id="question" className="field !py-3" value={q} onChange={(e) => setQ(e.target.value)} maxLength={500} placeholder="Ex. : Quels événements ont réuni des écrivains ?" />
        <button className="btn-primary" disabled={busy}><Send className="h-4 w-4" aria-hidden />Envoyer</button>
      </form>
    </div>
  );
}
