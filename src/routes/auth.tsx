import { createFileRoute, Link, redirect, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/auth")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (data.user?.email_confirmed_at) throw redirect({ to: "/home" });
  },
  validateSearch: (s: Record<string, unknown>): { mode?: string } => typeof s["mode"] === "string" ? { mode: s["mode"] } : {},
  head: () => ({ meta: [
    { title: "Log in or Get Started — HeatSense AI" },
    { name: "description", content: "Create a verified HeatSense AI account or log in securely." },
    { property: "og:title", content: "Welcome to HeatSense AI" },
    { property: "og:description", content: "Secure access to simple heat checks and safety advice." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: Auth,
});
function Auth() {
  const { mode } = Route.useSearch();
  const signup = mode === "signup";
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError(""); setMessage("");
    try {
      if (signup) {
        const result = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin } });
        if (result.error) throw result.error;
        setMessage("Check your email and click the confirmation link to verify your account. Then come back and log in.");
      } else {
        const result = await supabase.auth.signInWithPassword({ email, password });
        if (result.error) throw result.error;
        await navigate({ to: "/home" });
      }
    } catch (err) { setError(err instanceof Error ? err.message : "We could not sign you in. Please try again."); }
    finally { setBusy(false); }
  }
  async function social(provider: "google" | "lovable") {
    setBusy(true); setError("");
    try {
      const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: `${window.location.origin}/auth` });
      if (result.error) throw result.error;
      if (!result.redirected) await navigate({ to: "/home" });
    } catch (err) { setError(err instanceof Error ? err.message : "Sign-in could not finish. Please try again."); }
    finally { setBusy(false); }
  }
  async function reset() {
    if (!email) { setError("Enter your email address first."); return; }
    setBusy(true); setError("");
    const result = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
    if (result.error) setError(result.error.message);
    else setMessage("If an account exists, a password reset link will arrive in your email.");
    setBusy(false);
  }
  return <main className="mx-auto max-w-md px-6 py-8">
    <Link to="/" className="text-sm font-semibold text-primary">← Welcome</Link>
    <img src="/favicon.svg" alt="" width={48} height={48} className="mt-8" />
    <h1 className="mt-4 font-display text-4xl font-semibold">{signup ? "Let’s get you started" : "Welcome back"}</h1>
    <p className="mt-3 text-base leading-relaxed text-muted-foreground">{signup ? "Create an account, verify your email, and start checking the heat." : "Log in to your verified account to check the heat and stay safe."}</p>
    <form onSubmit={submit} className="mt-7 space-y-4">
      <label className="block text-sm font-semibold">Email address<Input type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} required className="mt-2 h-12" /></label>
      <label className="block text-sm font-semibold">Password<Input type="password" autoComplete={signup ? "new-password" : "current-password"} minLength={8} value={password} onChange={e => setPassword(e.target.value)} required className="mt-2 h-12" /></label>
      {signup && <p className="text-xs text-muted-foreground">Use at least 8 characters. Your email must be confirmed before you can log in.</p>}
      <Button disabled={busy} type="submit" className="h-12 w-full">{busy ? "Please wait…" : signup ? "Create account" : "Log in"}</Button>
    </form>
    {!signup && <button onClick={reset} disabled={busy} className="mt-3 min-h-11 text-sm font-semibold text-primary">Forgot password?</button>}
    {error && <p role="alert" className="mt-4 rounded-xl bg-destructive/10 p-4 text-sm text-destructive">{error}</p>}
    {message && <p role="status" className="mt-4 rounded-xl bg-muted p-4 text-sm leading-relaxed">{message}</p>}
    <div className="mt-6 space-y-3 border-t border-border pt-6">
      <Button disabled={busy} onClick={() => social("google")} variant="outline" className="google-signin h-12 w-full gap-2.5 text-sm font-medium"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>Continue with Google</Button>
      <Button disabled={busy} onClick={() => social("lovable")} variant="outline" className="h-12 w-full"><LovableMark className="h-[18px] w-[18px]" />Continue with Lovable</Button>
    </div>
    <p className="mt-6 text-center text-sm text-muted-foreground">{signup ? "Already have an account?" : "New to HeatSense?"} <Link to="/auth" search={{ mode: signup ? "login" : "signup" }} onClick={() => { setMessage(""); setError(""); }} className="font-semibold text-primary">{signup ? "Log in" : "Create account"}</Link></p>
    <Link to="/home" className="mt-4 flex min-h-11 items-center justify-center text-sm font-semibold text-primary">Continue to my heat checks</Link>
  </main>;
}
