import { beforeEach, describe, expect, it } from "vitest";
import { lookupCache, storeCache, invalidateCache } from "./cache";
import { ingestSiteKnowledge } from "./ingest";
import { retrieveKnowledge } from "./retrieve";
import { answerQuestion } from "./rag";
import { setOverrides } from "./config";
import { streamWithFailover } from "./llm/router";
import { ProviderError } from "./llm/errors";
import { resetTrainingForTests, saveAdminTraining } from "./training";
import type { ChatMessage, StreamEvent } from "./types";
import type { FailoverHooks } from "./llm/router";

async function collect(question: string, history: ChatMessage[] = [], hooks: FailoverHooks = {}) {
  const events: StreamEvent[] = [];
  for await (const event of answerQuestion(question, history, hooks)) events.push(event);
  return events;
}

function textOf(events: StreamEvent[]) {
  return events
    .filter((event): event is Extract<StreamEvent, { type: "token" }> => event.type === "token")
    .map((event) => event.text)
    .join("");
}

describe("OZE chat knowledge", () => {
  beforeEach(async () => {
    invalidateCache();
    resetTrainingForTests();
    setOverrides({
      providers: {
        openrouter: { enabled: false },
        groq: { enabled: false },
        gemini: { enabled: false },
        cloudflare: { enabled: false },
      },
    });
    await ingestSiteKnowledge();
  });

  it("retrieves company identity from site knowledge", async () => {
    const index = await ingestSiteKnowledge();
    const hits = await retrieveKnowledge(index, "Who are you?");
    expect(hits.length).toBeGreaterThan(0);
    expect(hits.some((hit) => /OZE Technologies/i.test(`${hit.title} ${hit.text}`))).toBe(true);
  });

  it("answers who are you as the OZE Assistant", async () => {
    const answer = textOf(await collect("Who are you?"));
    expect(answer.toLowerCase()).toMatch(/oze technologies|with oze/);
    expect(answer.toLowerCase()).toMatch(/help|product|demo/);
    expect(answer).not.toMatch(/mission|vision|I-8 Markaz/i);
  });

  it("answers a restaurant app request like a person and offers a demo", async () => {
    const answer = textOf(
      await collect("i need an android app for my resturant to take orders, manage orders etc"),
    );
    expect(answer.toLowerCase()).toMatch(/yes, we can do that|already built/);
    expect(answer.toLowerCase()).toContain("restaurant");
    expect(answer.toLowerCase()).toMatch(/android|dine-in|kitchen/);
    expect(answer.toLowerCase()).toContain("demo");
    expect(answer).not.toMatch(/If you want more detail|Restaurant Operations|Sources:/i);

    const followUp = textOf(
      await collect("tell me more about orders", [
        {
          role: "user",
          content: "i need an android app for my resturant to take orders, manage orders etc",
        },
        { role: "assistant", content: answer },
      ]),
    );
    expect(followUp.toLowerCase()).toMatch(/dine-in|kitchen|order/);
    expect(followUp.toLowerCase()).not.toMatch(/karkhana|karigar/);
  });

  it("answers service and contact questions from website knowledge", async () => {
    const services = textOf(await collect("What services do you offer?"));
    expect(services.toLowerCase()).toMatch(/software|chatbot|web|mobile/);

    const contact = textOf(await collect("How can I contact you?"));
    expect(contact).toContain("info@ozetechnologies.com");
  });

  it("handles differently phrased and misspelled questions", async () => {
    const about = textOf(await collect("Tell me about your company"));
    expect(about.toLowerCase()).toContain("oze");
    expect(about.toLowerCase()).toContain("software studio");
    expect(about.toLowerCase()).not.toContain("i'm the oze assistant");

    const misspelled = textOf(await collect("What servces do you ofer?"));
    expect(misspelled.toLowerCase()).toMatch(/software|service|chatbot|web/);
  });

  it("does not invent facts for unrelated questions", async () => {
    const events = await collect("What is the weather on Mars tomorrow?");
    const answer = textOf(events);
    const done = events.find((event) => event.type === "done");
    expect(answer.toLowerCase()).toMatch(/sorry/);
    expect(answer.toLowerCase()).toMatch(/software/);
    expect(answer.toLowerCase()).not.toMatch(/sunny|forecast|degrees|restaurant|jewelry/);
    expect(done && done.type === "done" ? done.provider : "").toBe("guard");
  });

  it("apologizes for personal questions without using a model", async () => {
    const events = await collect("Can you give me advice about my love life?");
    const answer = textOf(events);
    const done = events.find((event) => event.type === "done");
    expect(answer.toLowerCase()).toMatch(/sorry/);
    expect(answer.toLowerCase()).toMatch(/software/);
    expect(done && done.type === "done" ? done.provider : "").toBe("guard");
  });

  it("still answers software suggestions and advice", async () => {
    const answer = textOf(await collect("Can you suggest software for a school?"));
    expect(answer.toLowerCase()).not.toMatch(/sorry, i can't help/);
    expect(answer.toLowerCase()).toMatch(/software|school|custom|demo/);
  });

  it("reuses a trained answer for a rewritten question when every model is down", async () => {
    await saveAdminTraining({
      question: "Can you suggest software for a school?",
      variants: ["What software would you recommend for a school?"],
      answer:
        "For a school, start with admissions, attendance, fees, and parent updates in one system. If the workflow is unusual, we can build a custom school portal and walk you through a demo.",
    });
    invalidateCache();
    const events = await collect("What software would you recommend for a school?");
    const answer = textOf(events);
    const done = events.find((event) => event.type === "done");
    expect(answer).toContain("admissions, attendance, fees");
    expect(done && done.type === "done" ? done.provider : "").toBe("training");
  });

  it("learns a live answer and later reuses it for another phrasing", async () => {
    setOverrides({
      allowPaidModels: true,
      providers: {
        openrouter: { enabled: true, priority: 1, model: "test-a" },
        groq: { enabled: false },
        gemini: { enabled: false },
        cloudflare: { enabled: false },
      },
    });
    const learned =
      "Yes, we can help a clinic with appointments, patient records, and billing in one system. Tell me which part of the day is hardest to manage.";
    await collect("Can you suggest software for a clinic?", [], {
      streamFromProvider: async () => {
        async function* ok() {
          yield learned;
        }
        return ok();
      },
    });
    setOverrides({
      providers: {
        openrouter: { enabled: false },
        groq: { enabled: false },
        gemini: { enabled: false },
        cloudflare: { enabled: false },
      },
    });
    invalidateCache();
    const events = await collect("What software should a clinic use?");
    const answer = textOf(events);
    const done = events.find((event) => event.type === "done");
    expect(answer).toContain("appointments, patient records, and billing");
    expect(done && done.type === "done" ? done.provider : "").toBe("training");
  });

  it("keeps contact and product answers on the matching pages", async () => {
    const index = await ingestSiteKnowledge();
    const contact = await retrieveKnowledge(index, "How can I contact your team?");
    expect(contact.every((hit) => hit.url === "/contact")).toBe(true);

    const products = await retrieveKnowledge(index, "What kind of projects do you build?");
    expect(
      products.some((hit) => hit.url === "/products" || hit.url.startsWith("/products/")),
    ).toBe(true);
    expect(products.every((hit) => hit.url !== "/our-history")).toBe(true);
  });

  it("uses conversation-independent retrieval for a later standalone question", async () => {
    const followUp = textOf(
      await collect("How can I contact your team?", [
        { role: "user", content: "Who are you?" },
        { role: "assistant", content: "OZE Technologies is a software studio in Islamabad." },
      ]),
    );
    expect(followUp).toContain("info@ozetechnologies.com");
    expect(followUp.toLowerCase()).not.toContain("marriage hall");
  });

  it("reuses cache for similarly phrased company questions", async () => {
    const index = await ingestSiteKnowledge();
    storeCache({
      question: "Tell me about your company",
      answer: "OZE Technologies is a software studio in Islamabad.",
      sources: [{ title: "About", url: "/about" }],
      knowledgeVersion: index.version,
      historyLength: 0,
    });
    const cached = lookupCache("What does your company do", index.version, 0);
    expect(cached?.answer ?? "").toContain("software studio");
  });

  it("does not reuse an assistant intro for a company question", async () => {
    const index = await ingestSiteKnowledge();
    storeCache({
      question: "Who are you?",
      answer: "I'm the OZE Assistant. I help visitors explore OZE Technologies.",
      sources: [{ title: "About", url: "/about" }],
      knowledgeVersion: index.version,
      historyLength: 0,
    });
    const cached = lookupCache("Tell me about your company", index.version, 0);
    expect(cached).toBeNull();
  });
});

describe("provider failover", () => {
  beforeEach(() => {
    invalidateCache();
    resetTrainingForTests();
  });

  it("falls back when the first provider fails before streaming", async () => {
    setOverrides({
      allowPaidModels: true,
      providers: {
        openrouter: { enabled: true, priority: 1, model: "test-a" },
        groq: { enabled: true, priority: 2, model: "test-b" },
        gemini: { enabled: false, priority: 3 },
        cloudflare: { enabled: false, priority: 4 },
      },
    });

    const tokens: string[] = [];
    const stream = streamWithFailover([{ role: "user", content: "hello" }], {
      streamFromProvider: async (config) => {
        if (config.id === "openrouter") throw new ProviderError("HTTP 429", 429, true);
        async function* ok() {
          yield "Groq answer";
        }
        return ok();
      },
    });
    for await (const event of stream) {
      if (event.token) tokens.push(event.token);
    }
    expect(tokens.join("")).toBe("Groq answer");
  });

  it("does not switch providers after streaming has started", async () => {
    setOverrides({
      allowPaidModels: true,
      providers: {
        openrouter: { enabled: true, priority: 1, model: "test-a" },
        groq: { enabled: true, priority: 2, model: "test-b" },
        gemini: { enabled: false },
        cloudflare: { enabled: false },
      },
    });

    const stream = streamWithFailover([{ role: "user", content: "hello" }], {
      streamFromProvider: async (config) => {
        async function* broken() {
          if (config.id === "openrouter") {
            yield "Partial";
            throw new ProviderError("stream dropped", 502, true, true);
          }
          yield "Should not appear";
        }
        return broken();
      },
    });

    await expect(async () => {
      for await (const event of stream) {
        void event;
      }
    }).rejects.toThrow(/interrupted/i);
  });

  it("falls through remaining providers after a timeout", async () => {
    setOverrides({
      allowPaidModels: true,
      providers: {
        openrouter: { enabled: true, priority: 1, model: "test-a" },
        groq: { enabled: true, priority: 2, model: "test-b" },
        gemini: { enabled: true, priority: 3, model: "test-c" },
        cloudflare: { enabled: false, priority: 4 },
      },
    });

    const tokens: string[] = [];
    const stream = streamWithFailover([{ role: "user", content: "hello" }], {
      streamFromProvider: async (config) => {
        if (config.id === "openrouter") throw new ProviderError("Provider timeout", 504, true);
        if (config.id === "groq") throw new ProviderError("HTTP 503", 503, true);
        async function* ok() {
          yield "Gemini answer";
        }
        return ok();
      },
    });
    for await (const event of stream) {
      if (event.token) tokens.push(event.token);
    }
    expect(tokens.join("")).toBe("Gemini answer");
  });

  it("uses a grounded fallback when every provider is unavailable", async () => {
    setOverrides({
      providers: {
        openrouter: { enabled: false },
        groq: { enabled: false },
        gemini: { enabled: false },
        cloudflare: { enabled: false },
      },
    });
    const answer = textOf(await collect("Who are you?"));
    expect(answer.toLowerCase()).toMatch(/oze technologies|with oze/);
    expect(answer.toLowerCase()).toContain("help");
  });
});
