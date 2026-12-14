import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: [{ title: "Reset Password — HeatSense AI" }, { name: "description", content: "Choose a new password for your HeatSense AI account." }, { property: "og:title", content: "Reset Password — HeatSense AI" }, { property: "og:description", content: "Reset your account password securely." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: ResetPassword,
});
function ResetPassword() {
  const [valid, setValid] = useState(false);
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { setValid(new URLSearchParams(window.location.hash.slice(1)).get("type") === "recovery"); }, []);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setMessage(error ? error.message : "Your password has been updated. You can now log in."); setBusy(false);
  }
  return <main className="mx-auto max-w-md px-6 py-12"><h1 className="font-display text-4xl">Reset your password</h1>{valid ? <form onSubmit={submit} className="mt-6 space-y-4"><label className="block">New password<Input type="password" autoComplete="new-password" required minLength={8} value={password} onChange={e => setPassword(e.target.value)} className="mt-2 h-12" /></label><Button className="h-12 w-full" disabled={busy}>Save new password</Button></form> : <p className="mt-6 text-muted-foreground">Open the password reset link from your email. If it has expired, request another from the login page.</p>}{message && <p role="status" className="mt-4">{message}</p>}<Link to="/auth" className="mt-6 inline-block text-primary">Back to login</Link></main>;
}
