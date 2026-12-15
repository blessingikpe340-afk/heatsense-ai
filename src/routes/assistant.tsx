import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, BookOpen, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FAQ, answerQuestion } from "@/lib/faq";
import { EmergencyNote, PageHeader, Panel } from "@/components/heat/ui";

export const Route = createFileRoute("/assistant")({
  head: () => ({
    meta: [
      { title: "Heat Safety Advice — HeatSense AI" },
      { name: "description", content: "Simple answers about staying safe in hot weather and recognising warning signs." },
      { property: "og:title", content: "Heat Safety Advice — HeatSense AI" },
      { property: "og:description", content: "Plain-language heat safety guidance. Not a diagnosis." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Assistant,
});

type Answer = { question: string; text: string; topic: string | null; emergency?: boolean };

function Assistant() {
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [hint, setHint] = useState("");
  const answerRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (answer) answerRef.current?.focus(); }, [answer]);

  const ask = (question: string) => {
    const q = question.trim();
    if (!q) { setHint("Please type a question first."); return; }
    setHint("");
    setBusy(true);
    // Brief visible feedback; answers are prepared locally, so this is not a network call.
    window.setTimeout(() => {
      const result = answerQuestion(q);
      setAnswer({ question: q, text: result.answer, topic: result.matched?.question ?? null, ...(result.emergency ? { emergency: true } : {}) });
      setText("");
      setBusy(false);
    }, 350);
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Heat safety advice">Choose a common question or type your own.</PageHeader>
      <div className="flex items-start gap-3 rounded-2xl bg-accent p-4 text-base text-accent-foreground">
        <BookOpen className="mt-1 h-5 w-5 shrink-0" aria-hidden />
        <p><strong>Prepared answers, not live AI.</strong> This gives general safety information and cannot diagnose illness.</p>
      </div>

      {answer ? (
        <section className="space-y-4" aria-live="polite">
          <Panel>
            <p className="text-sm font-semibold text-muted-foreground">Your question</p>
            <h2 ref={answerRef} tabIndex={-1} className="mt-1 text-xl font-bold outline-hidden">{answer.question}</h2>
            <p className="mt-2 text-sm font-semibold text-primary">{answer.topic ? `Answer about: ${answer.topic}` : "Question not recognised"}</p>
            <p className="mt-4 text-lg leading-relaxed">{answer.text}</p>
            <p className="mt-4 text-sm text-muted-foreground">General safety information only.</p>
          </Panel>
          {!answer.topic && <div className="space-y-2">
            <p className="text-base font-semibold">Try one of these questions:</p>
            {FAQ.map((f) => (
              <button key={f.id} onClick={() => ask(f.question)} className="flex min-h-12 w-full items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-2 text-left text-base hover:bg-muted">
                {f.question}<ArrowRight className="h-5 w-5 shrink-0 text-primary" aria-hidden />
              </button>
            ))}
          </div>}
          {answer.emergency && <EmergencyNote />}
          <Button variant="outline" className="h-12 rounded-xl text-base" onClick={() => setAnswer(null)}>See common questions</Button>
        </section>
      ) : (
        <section>
          <h2 className="mb-3 text-xl font-bold">Common questions</h2>
          <div className="space-y-2">
            {FAQ.map((f) => (
              <button key={f.id} onClick={() => ask(f.question)} className="flex min-h-14 w-full items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3 text-left text-base font-semibold hover:bg-muted">
                {f.question}<ArrowRight className="h-5 w-5 shrink-0 text-primary" aria-hidden />
              </button>
            ))}
          </div>
        </section>
      )}

      <form onSubmit={(e) => { e.preventDefault(); ask(text); }} className="space-y-2 border-t border-border pt-5">
        <label htmlFor="heat-question" className="text-base font-semibold">Ask in your own words</label>
        <Input id="heat-question" value={text} onChange={(e) => { setText(e.target.value); setHint(""); }} aria-describedby="heat-question-hint" placeholder="For example, how can I stay cool?" className="h-12 rounded-xl text-base" />
        {hint && <p id="heat-question-hint" role="alert" className="text-sm font-semibold text-destructive">{hint}</p>}
        {busy && <p role="status" className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Finding a prepared answer…</p>}
        <Button type="submit" className="h-12 w-full rounded-xl text-base" disabled={busy}>{busy ? "Finding answer…" : "Get advice"}</Button>
      </form>
      <EmergencyNote />
    </div>
  );
}
