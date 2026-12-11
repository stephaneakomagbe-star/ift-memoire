import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { CalendarRange, Home, LayoutDashboard, LogOut, RefreshCw, Sparkles, Users } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { Loading } from "../../components/ui";
import Tricolore from "../../components/Tricolore";
import NotFound from "../NotFound";

const links = [
  { to: "/admin", label: "Tableau de bord", icon: LayoutDashboard, end: true },
  { to: "/admin/studio", label: "Studio d'archivage IA", icon: Sparkles },
  { to: "/admin/evenements", label: "Événements", icon: CalendarRange },
  { to: "/admin/communautes", label: "Communautés", icon: Users },
  { to: "/admin/synchronisation", label: "Synchronisation", icon: RefreshCw },
];

export default function AdminLayout() {
  const { email, loading, logout } = useAuth();
  const nav = useNavigate();
  if (loading) return <Loading label="Chargement" />;
  // Sans session, la page admin est présentée comme inexistante (aucune indication, aucun lien vers la connexion).
  if (!email) return <div className="min-h-screen"><NotFound /></div>;
  const item = (active: boolean) =>
    `flex items-center gap-3 border-l-4 px-3 py-2 text-sm transition-colors ${active ? "border-rouge bg-white/10 text-white" : "border-transparent text-white/80 hover:bg-white/5"}`;
  return (
    <div className="min-h-screen md:flex">
      <aside className="bg-bleu-nuit text-white md:w-64 md:shrink-0">
        <Tricolore />
        <div className="p-5 font-serif text-xl">IFT Mémoire <span className="block font-sans text-xs text-white/60">Administration</span></div>
        <nav aria-label="Administration" className="flex flex-wrap gap-1 pb-4 md:block md:space-y-1">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => item(isActive)}><Icon className="h-4 w-4" aria-hidden />{label}</NavLink>
          ))}
          <NavLink to="/" className={() => item(false)}><Home className="h-4 w-4" aria-hidden />Site public</NavLink>
          <button onClick={async () => { await logout(); nav("/"); }} className={`w-full ${item(false)}`}><LogOut className="h-4 w-4" aria-hidden />Déconnexion</button>
        </nav>
      </aside>
      <div className="flex-1 p-6 md:p-10"><Outlet /></div>
    </div>
  );
}