import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Send, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FAQ, answerQuestion } from "@/lib/faq";
import { EmergencyNote, PageHeader } from "@/components/heat/ui";

export const Route = createFileRoute("/assistant")({
  head: () => ({
    meta: [
      { title: "Heat-Health Assistant — HeatSense AI" },
      { name: "description", content: "Educational answers about heat exhaustion, heatstroke, dehydration, sunburn and prevention." },
      { property: "og:title", content: "Heat-Health Assistant — HeatSense AI" },
      { property: "og:description", content: "Educational heat-health answers. Not a diagnosis." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Assistant,
});

type Msg = { role: "user" | "assistant"; text: string; emergency?: boolean };

function Assistant() {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ block: "end", behavior: "smooth" }); }, [msgs]);
  const ask = (q: string) => {
    const t = q.trim();
    if (!t) return;
    const r = answerQuestion(t);
    setMsgs((m) => [...m, { role: "user", text: t }, { role: "assistant", text: r.answer, emergency: r.emergency }]);
    setText("");
  };
  return (
    <div className="space-y-5">
      <PageHeader eyebrow="Heat-health assistant" title="Ask about heat and health">
        Educational information only — it can't diagnose or replace a health professional.
      </PageHeader>
      <div className="flex items-start gap-2.5 rounded-xl bg-accent p-4 text-sm text-accent-foreground">
        <BookOpen className="mt-0.5 h-4 w-4 shrink-0" />
        <p><strong>Demo mode: curated answers.</strong> This is not a live AI model. Questions are matched to a fixed set of reviewed educational answers.</p>
      </div>
      <EmergencyNote />
      <div className="min-h-48 space-y-3" aria-live="polite">
        {msgs.length === 0 && (
          <div>
            <p className="mb-2 text-sm font-medium text-muted-foreground">Suggested questions</p>
            <div className="flex flex-wrap gap-2">
              {FAQ.map((f) => <button key={f.id} onClick={() => ask(f.question)} className="rounded-full border border-border bg-card px-3.5 py-2 text-left text-sm hover:bg-muted">{f.question}</button>)}
            </div>
          </div>
        )}
        {msgs.map((m, i) => (
          <div key={i} className={m.role === "user" ? "flex justify-end" : "flex"}>
            <div className={m.role === "user" ? "max-w-[85%] rounded-2xl rounded-br-md bg-navy px-4 py-3 text-sm text-navy-foreground" : `max-w-[90%] rounded-2xl rounded-bl-md border bg-card px-4 py-3 text-sm leading-relaxed shadow-card ${m.emergency ? "border-destructive/40" : "border-border"}`}>
              {m.emergency && m.role === "assistant" && <p className="mb-1.5 font-semibold text-destructive">⚠ Possible emergency — call 112 or get to a hospital</p>}
              {m.text}
              {m.role === "assistant" && <p className="mt-2 text-[11px] text-muted-foreground">Curated answer · educational only</p>}
            </div>
          </div>
        ))}
        {msgs.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {FAQ.slice(0, 4).map((f) => <button key={f.id} onClick={() => ask(f.question)} className="rounded-full border border-border px-3 py-1.5 text-xs hover:bg-muted">{f.question}</button>)}
          </div>
        )}
        <div ref={end} />
      </div>
      <form onSubmit={(e) => { e.preventDefault(); ask(text); }} className="sticky bottom-20 flex gap-2 rounded-2xl border border-border bg-card p-2 shadow-card lg:bottom-4">
        <Input value={text} onChange={(e) => setText(e.target.value)} placeholder="Ask a question about heat and health" aria-label="Your question" className="h-11 border-0 shadow-none focus-visible:ring-0" />
        <Button type="submit" className="h-11 rounded-xl" aria-label="Send"><Send className="h-4 w-4" /></Button>
      </form>
    </div>
  );
}
