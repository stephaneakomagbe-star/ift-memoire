import { AlertTriangle, FlaskConical, Inbox, Loader2 } from "lucide-react";
import type { ReactNode } from "react";

export const Loading = ({ label = "Chargement des archives" }: { label?: string }) => (
  <div role="status" className="flex items-center gap-3 py-16 text-ardoise"><Loader2 className="h-5 w-5 animate-spin" aria-hidden />{label}…</div>
);
export const ErrorBlock = ({ error }: { error: unknown }) => (
  <div role="alert" className="flex items-start gap-3 border-l-4 border-red-700 bg-red-50 p-4 text-sm text-red-900">
    <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
    <span>{error instanceof Error ? error.message : "Une erreur est survenue."}</span>
  </div>
);
export const Empty = ({ children }: { children: ReactNode }) => (
  <div className="flex items-center gap-3 border border-dashed border-marine/25 p-6 text-ardoise"><Inbox className="h-5 w-5" aria-hidden />{children}</div>
);
export const DemoBanner = () => (
  <div className="flex items-center gap-2 border-b border-dore-fonce/30 bg-dore/30 px-4 py-2 text-center text-sm">
    <FlaskConical className="mx-auto h-4 w-4 shrink-0" aria-hidden />
    <span className="mx-auto">Mode démonstration : les fiches affichées sont fictives et ne sont pas des archives réelles de l'Institut français du Togo.</span>
  </div>
);
export const DemoTag = () => <span className="rounded-sm bg-dore/40 px-1.5 py-0.5 text-xs font-medium text-marine">Démo</span>;
