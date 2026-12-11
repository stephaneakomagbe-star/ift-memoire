import { Link } from "react-router-dom";
export default function NotFound() {
  return <div className="mx-auto max-w-3xl px-5 py-24"><h1 className="text-4xl">Page introuvable</h1><p className="mt-3 text-ardoise">Cette page n'existe pas dans la plateforme.</p><Link to="/" className="btn-primary mt-6">Retour à l'accueil</Link></div>;
}
