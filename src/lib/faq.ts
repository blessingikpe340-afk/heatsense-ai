export type FaqEntry = { id: string; question: string; keywords: string[]; answer: string; emergency?: boolean };

export const FAQ: FaqEntry[] = [
  {
    id: "heatstroke",
    question: "What are the signs of heatstroke?",
    keywords: ["heatstroke","heat stroke","sunstroke","sun stroke","confused","confusion","collapse","collapsed","seizure","fit","fitting","unconscious","passed out","faint","fainted","very high temperature","emergency","stroke"],
    emergency: true,
    answer:
      "Heatstroke is a medical emergency. Warning signs include confusion or slurred speech, collapse or loss of consciousness, seizures, and a very high body temperature; skin may be hot and dry or still sweating. If you suspect it: call emergency services (112 in Nigeria) or get the person to a hospital, move them somewhere cool, and start rapid cooling — remove excess clothing, soak with cool water and fan them, or use cold packs at the neck, armpits and groin — while care is arranged. Don't give drinks to someone who is confused or unconscious.",
  },
  {
    id: "exhaustion",
    question: "How is heat exhaustion different from heatstroke?",
    keywords: ["heat exhaustion","exhaustion","exhausted","difference","different","dizzy","dizziness","lightheaded","headache","nausea","nauseous","vomit","weak","weakness","tired","cramp","cramps","sweating","sweat"],
    answer:
      "Heat exhaustion usually comes first: heavy sweating, dizziness, headache, nausea, weakness, thirst and muscle cramps, while the person stays alert. Move to a cool place, loosen clothing, sip water and rest. If symptoms worsen, don't improve within about an hour, or the person becomes confused, treat it as possible heatstroke and seek emergency help.",
  },
  {
    id: "dehydration",
    question: "How do I recognise dehydration?",
    keywords: ["dehydration","dehydrated","dehydrate","thirst","thirsty","urine","pee","dry mouth","water","drink","drinking","fluid","fluids","hydrate","hydration","how much water"],
    answer:
      "Common signs are thirst, a dry mouth, dark-yellow urine or peeing less than usual, tiredness and light-headedness. Drink water regularly in hot weather rather than waiting until you're very thirsty, and more if you're sweating a lot. How much you need varies with heat, activity, body size and health. Severe dehydration (very little urine, confusion, fainting) needs medical care.",
  },
  {
    id: "sunburn",
    question: "How can I prevent and treat sunburn?",
    keywords: ["sunburn","sunburnt","sun burn","burnt","sunscreen","sunblock","uv","skin","rash","peeling","blister"],
    answer:
      "Use shade, a wide-brimmed hat, an umbrella and covering clothing, especially when the UV index is high (around midday). Broad-spectrum sunscreen (SPF 30 or higher) helps on exposed skin; reapply after sweating. For mild sunburn: get out of the sun, cool the skin with cool water, drink water and use a gentle moisturiser. Blistering over a large area, fever or feeling unwell warrants medical advice.",
  },
  {
    id: "prevention",
    question: "How can I stay safe outdoors in hot weather?",
    keywords: ["prevent","prevention","avoid","safe","safety","outdoor","outside","work","working","walk","walking","commute","tips","protect","stay cool","clothes","clothing","wear","exercise","football","market","school"],
    answer:
      "Plan strenuous activity for cooler hours, take regular breaks in shade, drink water through the day, wear light, loose, light-coloured clothing, and carry an umbrella or hat. Get used to heat gradually if you're new to hot conditions or returning after time away. Keep an eye on others and stop if you feel dizzy, sick or unusually tired.",
  },
  {
    id: "vulnerable",
    question: "Who is more at risk from heat?",
    keywords: ["vulnerable","at risk","more risk","elderly","old","older","grandma","grandmother","grandpa","child","children","kid","kids","baby","babies","infant","pregnant","pregnancy","medication","medicine","drugs","sick","disabled","who"],
    answer:
      "Older adults, babies and young children, pregnant people, people with heart, lung or kidney conditions, people on some medications (for example diuretics or certain mental-health medicines), outdoor workers and people doing hard physical activity are generally at higher risk. If you take regular medication, ask a pharmacist or doctor how heat may affect you.",
  },
  {
    id: "cooling",
    question: "What's the fastest way to cool down?",
    keywords: ["cool", "cooling", "cold", "fan", "hot body", "overheat"],
    answer:
      "Move into shade or a cooler indoor space, remove extra layers, and wet your skin with cool water while fanning. Cool cloths at the neck, wrists and armpits help. Sip water if you're alert. If someone is confused, collapsed or very hot, it's an emergency: call for help and start rapid cooling immediately.",
  },
];

export const EMERGENCY_KEYWORDS = ["confused", "confusion", "collapse", "collapsed", "seizure", "unconscious", "not breathing", "fainted", "passed out", "fitting", "not responding", "unresponsive"];

export const TOPICS = ["Heat prevention", "Dehydration", "Heat exhaustion", "Heatstroke", "Sunburn", "Cooling down", "People more at risk"];

/** Lower-case, strip punctuation and join common misspellings to one spelling. */
export function normalise(text: string): string {
  return ` ${text.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim()} `
    .replace(/ heat ?strok?e? /g, " heatstroke ")
    .replace(/ sun ?strok?e? /g, " sunstroke ")
    .replace(/ sun ?burn(t|ed)? /g, " sunburn ")
    .replace(/ de ?hydra\w* /g, " dehydration ")
    .replace(/ dizz\w* /g, " dizzy ");
}

function distance(a: string, b: string): number {
  const d = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = d[0]!; d[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = d[j]!;
      d[j] = Math.min(d[j]! + 1, d[j - 1]! + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return d[b.length]!;
}

/** Whole-phrase match, or a single word within a small spelling slip (e.g. "dehidration"). */
function hit(q: string, words: string[], key: string): boolean {
  if (q.includes(` ${key} `)) return true;
  if (key.includes(" ") || key.length < 5) return false;
  const allowed = key.length >= 8 ? 2 : 1;
  return words.some((w) => Math.abs(w.length - key.length) <= allowed && distance(w, key) <= allowed);
}

export function answerQuestion(text: string): { answer: string; matched: FaqEntry | null; emergency: boolean } {
  const q = normalise(text);
  const words = q.trim().split(" ");
  const emergency = EMERGENCY_KEYWORDS.some((k) => hit(q, words, k));
  let best: FaqEntry | null = null;
  let score = 0;
  for (const f of FAQ) {
    const s = f.keywords.reduce((n, k) => n + (hit(q, words, k) ? (k.length >= 8 ? 2 : 1) : 0), 0);
    if (s > score) { score = s; best = f; }
  }
  if (emergency) best = FAQ[0] ?? best;
  if (!best)
    return {
      matched: null,
      emergency,
      answer: `Sorry, I didn't recognise that question. I can answer prepared questions about: ${TOPICS.join(", ")}. Try one of the topics below or ask in a different way. For personal medical questions, please speak to a health professional.`,
    };
  return { answer: best.answer, matched: best, emergency: emergency || !!best.emergency };
}
