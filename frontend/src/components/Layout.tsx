import { useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { BookOpenText, Landmark, MessagesSquare, Users } from "lucide-react";
import { useApi } from "../hooks/useAsync";
import type { Stats } from "../types";
import { DemoBanner } from "./ui";
import Intro from "./Intro";
import Tricolore from "./Tricolore";

const nav = [
  { to: "/archives", label: "Archives", icon: BookOpenText },
  { to: "/communautes", label: "Communautés", icon: Users },
  { to: "/demander", label: "Demander aux archives", icon: MessagesSquare },
];

const CLE_INTRO = "ift-intro-vue";
const dejaVue = () => {
  try { return sessionStorage.getItem(CLE_INTRO) === "1"; } catch { return true; }
};

export default function Layout() {
  const { pathname } = useLocation();
  const { data } = useApi<Stats>("/stats");
  // L'introduction ne s'affiche qu'une fois par visite, sur la page d'accueil.
  const [intro, setIntro] = useState(() => pathname === "/" && !dejaVue());
  const finIntro = () => {
    try { sessionStorage.setItem(CLE_INTRO, "1"); } catch { /* stockage indisponible */ }
    setIntro(false);
  };

  return (
    <div className="flex min-h-screen flex-col">
      {intro && <Intro onFinish={finIntro} />}
      <a href="#contenu" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3">Aller au contenu</a>
      <Tricolore />
      {data?.demo && <DemoBanner />}
      <header className="sticky top-0 z-40 border-b border-bleu-nuit/10 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-3">
          <Link to="/" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center bg-bleu text-white"><Landmark className="h-5 w-5" aria-hidden /></span>
            <span className="leading-tight">
              <span className="block font-serif text-xl font-semibold text-bleu-nuit">IFT Mémoire</span>
              <span className="block text-xs text-ardoise">Institut français du Togo</span>
            </span>
          </Link>
          <nav aria-label="Navigation principale" className="flex flex-wrap items-center gap-1 text-sm">
            {nav.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to}
                className={({ isActive }) =>
                  `relative flex items-center gap-2 px-3 py-2 font-medium transition-colors after:absolute after:-bottom-0.5 after:left-3 after:right-3 after:h-0.5 after:origin-left after:bg-rouge after:transition-transform ${
                    isActive ? "text-bleu after:scale-x-100" : "text-bleu-nuit/80 after:scale-x-0 hover:text-bleu hover:after:scale-x-100"}`}>
                <Icon className="h-4 w-4" aria-hidden />{label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main id="contenu" className="flex-1"><Outlet /></main>
      <footer className="bg-bleu-nuit text-white/80">
        <Tricolore />
        <div className="mx-auto max-w-6xl px-5 py-10 text-sm">
          <p className="font-serif text-lg text-white">Chaque événement laisse une trace. Nous lui donnons une mémoire.</p>
          <p className="mt-2 text-white/60">Archives événementielles et communautés partenaires de l'Institut français du Togo.</p>
        </div>
      </footer>
    </div>
  );
}