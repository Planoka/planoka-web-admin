"use client";
// Connexion admin : email + mot de passe → le backend renvoie un JWT (admin_session)
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import { Button } from "@/components/admin/button";
import { Logo } from "@/components/admin/logo";
import { Pako } from "@/components/admin/mascot";
import { api } from "@/lib/api";
import { endpoints } from "@/lib/endpoints";
import { decodeToken, saveToken } from "@/lib/session";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      const res = await api<Record<string, string>>(endpoints.login, { method: "POST", body: { email, password } });
      // Le nom du champ du token dépend du backend : on accepte les cas courants
      const token = res.accessToken ?? res.access_token ?? res.token;
      const claims = token ? decodeToken(token) : null;
      if (!token || !claims) throw new Error("Réponse inattendue du serveur (token introuvable).");
      if (claims.role !== "ADMIN") throw new Error("Ce compte n'est pas administrateur.");
      saveToken(token);
      router.replace("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Connexion impossible");
      setLoading(false);
    }
  }

  const field = "h-12 w-full rounded-xl border border-line bg-white pl-11 pr-4 text-base outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/15 sm:text-sm";

  return (
    <div className="relative grid min-h-dvh overflow-hidden bg-canvas lg:grid-cols-2">
      {/* Panneau orange avec Pako (ordinateur) */}
      <aside className="relative hidden items-center justify-center overflow-hidden bg-gradient-to-br from-brand via-[#f57f3a] to-[#ff9a52] p-10 lg:flex">
        <span className="absolute -left-20 -top-20 size-80 animate-blob rounded-full bg-white/15" />
        <span className="absolute -bottom-24 right-0 size-96 animate-blob rounded-full bg-white/10 [animation-delay:-7s]" />
        <div className="relative text-center text-white">
          <Pako variant="full" className="mx-auto w-full max-w-md" />
          <h2 className="mt-6 text-3xl font-extrabold tracking-tight">Gère Planoka, simplement.</h2>
          <p className="mt-2 text-white/90">Utilisateurs, plans, signalements : tout est à portée de main.</p>
        </div>
      </aside>

      {/* Formulaire */}
      <main className="relative flex items-center justify-center p-5 sm:p-8">
        <span className="pointer-events-none absolute -right-24 -top-24 size-72 animate-blob rounded-full bg-brand/10 lg:hidden" />
        <div className="relative w-full max-w-sm">
          {/* Pako en version compacte sur mobile */}
          <div className="mb-2 flex justify-center lg:hidden"><Pako variant="full" className="w-56" /></div>

          <form onSubmit={submit} className="animate-pop-in space-y-4 rounded-3xl border border-line bg-white p-6 shadow-xl shadow-brand/10 sm:p-8">
            <Logo size={44} />
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight">Connexion</h1>
              <p className="text-sm text-ink/55">Accède à l&apos;espace d&apos;administration</p>
            </div>

            <div className="relative">
              <Mail className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-ink/40" />
              <input className={field} type="email" required autoComplete="username" placeholder="Email"
                value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-ink/40" />
              <input className={field + " pr-12"} type={show ? "text" : "password"} required minLength={6}
                autoComplete="current-password" placeholder="Mot de passe"
                value={password} onChange={(e) => setPassword(e.target.value)} />
              <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Masquer" : "Afficher"}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-ink/45 transition hover:bg-brand-soft hover:text-brand">
                {show ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>

            {error && <p role="alert" className="animate-shake rounded-xl bg-red-50 p-3 text-xs font-medium text-red-700">{error}</p>}

            <Button type="submit" size="lg" className="h-12 w-full text-base" disabled={loading}>
              {loading ? <><Loader2 className="animate-spin" /> Connexion…</> : "Se connecter"}
            </Button>
          </form>
        </div>
      </main>
    </div>
  );
}
