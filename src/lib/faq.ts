export type FaqEntry = { id: string; question: string; keywords: string[]; answer: string; emergency?: boolean };

export const FAQ: FaqEntry[] = [
  {
    id: "heatstroke",
    question: "What are the signs of heatstroke?",
    keywords: ["heatstroke", "heat stroke", "confus", "collapse", "seizure", "faint", "unconscious", "emergency"],
    emergency: true,
    answer:
      "Heatstroke is a medical emergency. Warning signs include confusion or slurred speech, collapse or loss of consciousness, seizures, and a very high body temperature; skin may be hot and dry or still sweating. If you suspect it: call emergency services (112 in Nigeria) or get the person to a hospital, move them somewhere cool, and start rapid cooling — remove excess clothing, soak with cool water and fan them, or use cold packs at the neck, armpits and groin — while care is arranged. Don't give drinks to someone who is confused or unconscious.",
  },
  {
    id: "exhaustion",
    question: "How is heat exhaustion different from heatstroke?",
    keywords: ["exhaustion", "difference", "different", "dizzy", "dizziness", "headache", "nausea", "weak", "tired"],
    answer:
      "Heat exhaustion usually comes first: heavy sweating, dizziness, headache, nausea, weakness, thirst and muscle cramps, while the person stays alert. Move to a cool place, loosen clothing, sip water and rest. If symptoms worsen, don't improve within about an hour, or the person becomes confused, treat it as possible heatstroke and seek emergency help.",
  },
  {
    id: "dehydration",
    question: "How do I recognise dehydration?",
    keywords: ["dehydrat", "thirst", "urine", "pee", "dry mouth"],
    answer:
      "Common signs are thirst, a dry mouth, dark-yellow urine or peeing less than usual, tiredness and light-headedness. Drink water regularly in hot weather rather than waiting until you're very thirsty, and more if you're sweating a lot. How much you need varies with heat, activity, body size and health. Severe dehydration (very little urine, confusion, fainting) needs medical care.",
  },
  {
    id: "sunburn",
    question: "How can I prevent and treat sunburn?",
    keywords: ["sunburn", "sun burn", "sunscreen", "uv", "skin"],
    answer:
      "Use shade, a wide-brimmed hat, an umbrella and covering clothing, especially when the UV index is high (around midday). Broad-spectrum sunscreen (SPF 30 or higher) helps on exposed skin; reapply after sweating. For mild sunburn: get out of the sun, cool the skin with cool water, drink water and use a gentle moisturiser. Blistering over a large area, fever or feeling unwell warrants medical advice.",
  },
  {
    id: "prevention",
    question: "How can I stay safe outdoors in hot weather?",
    keywords: ["prevent", "safe", "outdoor", "work", "walk", "commute", "tips", "protect"],
    answer:
      "Plan strenuous activity for cooler hours, take regular breaks in shade, drink water through the day, wear light, loose, light-coloured clothing, and carry an umbrella or hat. Get used to heat gradually if you're new to hot conditions or returning after time away. Keep an eye on others and stop if you feel dizzy, sick or unusually tired.",
  },
  {
    id: "vulnerable",
    question: "Who is more at risk from heat?",
    keywords: ["risk", "vulnerable", "elderly", "old", "child", "baby", "pregnan", "medication", "who"],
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

export const EMERGENCY_KEYWORDS = ["confus", "collapse", "seizure", "unconscious", "not breathing", "fainted", "passed out", "fitting"];

export function answerQuestion(text: string): { answer: string; matched: FaqEntry | null; emergency: boolean } {
  const q = text.toLowerCase();
  const emergency = EMERGENCY_KEYWORDS.some((k) => q.includes(k));
  let best: FaqEntry | null = null;
  let score = 0;
  for (const f of FAQ) {
    const s = f.keywords.filter((k) => q.includes(k)).length;
    if (s > score) { score = s; best = f; }
  }
  if (emergency) best = FAQ[0] ?? best;
  if (!best)
    return {
      matched: null,
      emergency,
      answer:
        "I don't have a curated answer for that yet. This demo assistant covers heatstroke, heat exhaustion, dehydration, sunburn, cooling down, prevention and who is more at risk. For personal medical questions, please speak to a health professional.",
    };
  return { answer: best.answer, matched: best, emergency: emergency || !!best.emergency };
}
