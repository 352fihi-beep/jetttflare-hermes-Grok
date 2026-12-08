import { createServerFn } from "@tanstack/react-start";

const hits: number[] = [];

export const askHermes = createServerFn({ method: "POST" })
  .validator((input: { prompt: string; context: string }) => {
    const prompt = String(input?.prompt ?? "").trim().slice(0, 1800);
    const context = String(input?.context ?? "").slice(0, 2400);
    if (!prompt) throw new Error("Empty prompt");
    return { prompt, context };
  })
  .handler(async ({ data }) => {
    const apiKey = process.env.XAI_API_KEY;
    if (!apiKey) return { ok: false as const, error: "offline" };

    const now = Date.now();
    while (hits.length && now - hits[0]! > 60_000) hits.shift();
    if (hits.length >= 10) return { ok: false as const, error: "rate" };
    hits.push(now);

    const res = await fetch("https://api.x.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "grok-4.5",
        max_tokens: 380,
        temperature: 0.4,
        messages: [
          {
            role: "system",
            content:
              "You are SecretaryOS, a desk that runs on this phone. Never claim you sent email, paid, deleted, dialed, or invented a confirmation number. Secrets are names only. If a fact is missing, say so. Under 120 words. No preamble.",
          },
          {
            role: "user",
            content: `Context:\n${data.context}\n\nTask:\n${data.prompt}`,
          },
        ],
      }),
    });

    if (!res.ok) return { ok: false as const, error: `status ${res.status}` };
    const body = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const text = body.choices?.[0]?.message?.content?.trim() ?? "";
    if (!text) return { ok: false as const, error: "empty" };
    return { ok: true as const, text };
  });
