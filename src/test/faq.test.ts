import { describe, expect, it } from "vitest";
import { answerQuestion } from "@/lib/faq";

const topic = (q: string) => answerQuestion(q).matched?.id ?? null;

describe("prepared heat advice matching", () => {
  it("recognises misspelled dehydration", () => expect(topic("signs of dehidration?")).toBe("dehydration"));
  it("recognises heat stroke written apart", () => expect(topic("what is heat strok")).toBe("heatstroke"));
  it("recognises sunburn phrasing", () => expect(topic("my skin got sun burnt")).toBe("sunburn"));
  it("recognises cooling down", () => expect(topic("I feel too hot, how do I cool down")).toBe("cooling"));
  it("recognises vulnerable groups", () => expect(topic("is heat dangerous for my baby or grandma")).toBe("vulnerable"));
  it("recognises exhaustion symptoms", () => expect(topic("feeling dizzy with headache and cramps")).toBe("exhaustion"));
  it("recognises prevention", () => expect(topic("tips for walking to school in the heat")).toBe("prevention"));
  it("flags confusion as an emergency", () => {
    const r = answerQuestion("my friend is confused and collapsed");
    expect(r.emergency).toBe(true);
    expect(r.matched?.id).toBe("heatstroke");
  });
  it("says clearly when a question is not recognised", () => {
    const r = answerQuestion("what is the capital of France");
    expect(r.matched).toBeNull();
    expect(r.answer).toMatch(/didn't recognise/);
  });
});
