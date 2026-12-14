import { useId, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, MapPin, Loader2 } from "lucide-react";
import { searchPlaces, type Place } from "@/lib/weather";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function PlaceSearch({ onPick, placeholder, label = "Search a place" }: { onPick: (p: Place) => void; placeholder?: string; label?: string }) {
  const inputId = useId();
  const [text, setText] = useState("");
  const [query, setQuery] = useState("");
  const q = useQuery({ queryKey: ["geo", query], queryFn: () => searchPlaces(query), enabled: query.length >= 2, staleTime: Infinity, retry: 1 });
  return (
    <div>
      <form
        onSubmit={(e) => { e.preventDefault(); if (text.trim() === query) void q.refetch(); else setQuery(text.trim()); }}
        className="flex gap-2"
        role="search"
      >
        <label className="sr-only" htmlFor={inputId}>{label}</label>
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input id={inputId} value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder ?? "e.g. College of Nursing Sciences, UCTH, Calabar"} className="h-12 rounded-xl bg-background pl-10 text-base" />
        </div>
        <Button type="submit" className="h-12 rounded-xl px-5" disabled={text.trim().length < 2}>Search</Button>
      </form>
      {query && (
        <div className="mt-3" aria-live="polite">
          {q.isFetching && <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Finding places…</p>}
          {q.isError && <div role="alert" className="text-sm text-destructive">Location search failed. Check your connection and try again.<button type="button" onClick={() => q.refetch()} className="ml-2 min-h-11 font-semibold underline">Retry search</button></div>}
          {q.data && q.data.length === 0 && <p className="text-sm text-muted-foreground">No places found for “{query}”. Try a shorter name or add the city, e.g. “UCTH Calabar”.</p>}
          {q.data && q.data.length > 0 && (
            <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
              {q.data.map((p) => (
                <li key={p.id}>
                  <button onClick={() => { onPick(p); setQuery(""); setText(""); }} className="flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-muted">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{p.name}</span>
                      <span className="block truncate text-xs text-muted-foreground">{p.detail || `${p.latitude.toFixed(3)}, ${p.longitude.toFixed(3)}`}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {q.data && q.data.length > 0 && <p className="mt-2 text-[11px] text-muted-foreground">Place search: OpenStreetMap Nominatim & Open-Meteo Geocoding.</p>}
        </div>
      )}
    </div>
  );
}
