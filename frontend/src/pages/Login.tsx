import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { Landmark, LogIn, Loader2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { ErrorBlock } from "../components/ui";
import Tricolore from "../components/Tricolore";

export default function Login() {
  const { email: me, loading, login } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<unknown>(null);
  const [busy, setBusy] = useState(false);
  if (!loading && me) return <Navigate to="/admin" replace />;
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true); setErr(null);
    try { await login(email, password); nav("/admin"); } catch (x) { setErr(x); } finally { setBusy(false); }
  };
  return (
    <div className="flex min-h-screen flex-col bg-fond">
      <Tricolore />
      <div className="flex flex-1 items-center justify-center px-5 py-12">
        <div className="w-full max-w-md border border-bleu-nuit/10 bg-white p-8 shadow-sm">
          <span className="flex h-11 w-11 items-center justify-center bg-bleu text-white"><Landmark className="h-5 w-5" aria-hidden /></span>
          <h1 className="mt-5 text-3xl">Connexion</h1>
          <form onSubmit={submit} className="mt-8 space-y-4">
            <div><label className="label" htmlFor="email">Adresse e-mail</label><input id="email" type="email" required autoComplete="username" className="field" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
            <div><label className="label" htmlFor="pw">Mot de passe</label><input id="pw" type="password" required autoComplete="current-password" className="field" value={password} onChange={(e) => setPassword(e.target.value)} /></div>
            {err != null && <ErrorBlock error={err} />}
            <button className="btn-primary w-full" disabled={busy}>{busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <LogIn className="h-4 w-4" aria-hidden />}Se connecter</button>
          </form>
          <Link to="/" className="mt-6 inline-block text-sm text-ardoise underline">Retour au site</Link>
        </div>
      </div>
    </div>
  );
}