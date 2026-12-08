import { t as createServerFn } from "./ssr.mjs";
import { t as createServerRpc } from "./createServerRpc-A6pJPYTF.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ask-q59sdGS7.js
var hits = [];
var askHermes_createServerFn_handler = createServerRpc({
	id: "66f493e585a39ee74160f5d6dc96b3d8b61169c23dc82ad918d9a2016f5a57f7",
	name: "askHermes",
	filename: "src/lib/hermes/ask.ts"
}, (opts) => askHermes.__executeServer(opts));
var askHermes = createServerFn({ method: "POST" }).validator((input) => {
	const prompt = String(input?.prompt ?? "").trim().slice(0, 1800);
	const context = String(input?.context ?? "").slice(0, 2400);
	if (!prompt) throw new Error("Empty prompt");
	return {
		prompt,
		context
	};
}).handler(askHermes_createServerFn_handler, async ({ data }) => {
	const apiKey = process.env.XAI_API_KEY;
	if (!apiKey) return {
		ok: false,
		error: "offline"
	};
	const now = Date.now();
	while (hits.length && now - hits[0] > 6e4) hits.shift();
	if (hits.length >= 10) return {
		ok: false,
		error: "rate"
	};
	hits.push(now);
	const res = await fetch("https://api.x.ai/v1/chat/completions", {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			Authorization: `Bearer ${apiKey}`
		},
		body: JSON.stringify({
			model: "grok-4.5",
			max_tokens: 380,
			temperature: .4,
			messages: [{
				role: "system",
				content: "You are SecretaryOS, a desk that runs on this phone. Never claim you sent email, paid, deleted, dialed, or invented a confirmation number. Secrets are names only. If a fact is missing, say so. Under 120 words. No preamble."
			}, {
				role: "user",
				content: `Context:\n${data.context}\n\nTask:\n${data.prompt}`
			}]
		})
	});
	if (!res.ok) return {
		ok: false,
		error: `status ${res.status}`
	};
	const text = (await res.json()).choices?.[0]?.message?.content?.trim() ?? "";
	if (!text) return {
		ok: false,
		error: "empty"
	};
	return {
		ok: true,
		text
	};
});
//#endregion
export { askHermes_createServerFn_handler };
