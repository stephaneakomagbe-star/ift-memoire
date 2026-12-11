import { useEffect, useRef, useState } from "react";

const TEXTE = "Mémoire Institut français";
const VITESSE = 75; // millisecondes par lettre

/** Écran d'accueil : le nom s'écrit lettre par lettre, puis le site apparaît. */
export default function Intro({ onFinish }: { onFinish: () => void }) {
  const [n, setN] = useState(0);
  const [sortie, setSortie] = useState(false);
  const fini = useRef(false);

  const terminer = () => {
    if (fini.current) return;
    fini.current = true;
    setSortie(true);
    window.setTimeout(onFinish, 600);
  };

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setN(TEXTE.length);
      const t = window.setTimeout(terminer, 700);
      return () => window.clearTimeout(t);
    }
    let i = 0;
    const id = window.setInterval(() => {
      i += 1;
      setN(i);
      if (i >= TEXTE.length) { window.clearInterval(id); window.setTimeout(terminer, 1000); }
    }, VITESSE);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" || e.key === "Enter") terminer(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div role="status" aria-label={TEXTE} onClick={terminer}
      className={`fixed inset-0 z-[100] flex cursor-pointer flex-col items-center justify-center bg-bleu-nuit px-6 text-center transition-opacity duration-500 ${sortie ? "opacity-0" : "opacity-100"}`}>
      <div aria-hidden className="mb-8 flex h-1.5 w-44 origin-left animate-stripe-in">
        <span className="flex-1 bg-bleu" /><span className="flex-1 bg-white" /><span className="flex-1 bg-rouge" />
      </div>
      <p aria-hidden className="min-h-[1.2em] font-serif text-3xl font-semibold text-white sm:text-6xl">
        {TEXTE.slice(0, n)}
        <span className="ml-1 inline-block h-[0.85em] w-[3px] translate-y-[0.1em] animate-blink bg-rouge" />
      </p>
      <p className={`mt-6 text-sm uppercase tracking-[0.25em] text-white/60 transition-opacity duration-700 ${n >= TEXTE.length ? "opacity-100" : "opacity-0"}`}>
        Archives événementielles et communautés partenaires
      </p>
      <button type="button" onClick={terminer} className="absolute bottom-8 text-xs text-white/50 hover:text-white">Passer l'introduction</button>
    </div>
  );
}