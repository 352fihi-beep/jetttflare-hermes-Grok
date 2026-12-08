import { t as createServerFn } from "./ssr.mjs";
import { r as ConnectorType } from "./types-4jafLSle.mjs";
import { t as createServerRpc } from "./createServerRpc-A6pJPYTF.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/mail-DcgIap3H.js
function asRecord(value) {
	if (!value || typeof value !== "object" || Array.isArray(value)) return null;
	return value;
}
function asArray(value) {
	return Array.isArray(value) ? value : [];
}
function text(value, fallback = "") {
	return typeof value === "string" && value.trim() ? value.trim() : fallback;
}
function threadsFrom(data) {
	const root = asRecord(data);
	const rows = [
		asArray(root?.threads),
		asArray(root?.messages),
		asArray(root?.emails),
		asArray(data)
	].find((list) => list.length > 0) ?? [];
	const out = [];
	for (const row of rows.slice(0, 6)) {
		const rec = asRecord(row);
		if (!rec) continue;
		const fromRec = asRecord(rec.from);
		const subject = text(rec.subject) || text(rec.snippet, "(no subject)");
		const from = text(rec.from) || text(fromRec?.email) || text(fromRec?.name) || text(rec.sender, "unknown");
		out.push({
			id: text(rec.id) || text(rec.threadId) || text(rec.message_id) || subject,
			from,
			subject,
			date: text(rec.date) || text(rec.internalDate)
		});
	}
	return out;
}
function addressFrom(data) {
	const root = asRecord(data);
	const rows = asArray(root?.sendAs).length ? asArray(root?.sendAs) : asArray(root?.send_as);
	for (const row of rows) {
		const rec = asRecord(row);
		if (!rec) continue;
		const email = text(rec.sendAsEmail) || text(rec.email);
		if (email && (rec.isPrimary === true || rec.isDefault === true)) return email;
	}
	const first = asRecord(rows[0]);
	return first ? text(first.sendAsEmail) || text(first.email) || null : null;
}
function filesFrom(data) {
	const root = asRecord(data);
	const rows = asArray(root?.files).length ? asArray(root?.files) : asArray(data);
	const out = [];
	for (const row of rows.slice(0, 5)) {
		const rec = asRecord(row);
		if (!rec) continue;
		const name = text(rec.name) || text(rec.title);
		if (!name) continue;
		out.push({
			id: text(rec.id) || text(rec.file_id) || name,
			name,
			modified: text(rec.modifiedTime) || text(rec.modified_time)
		});
	}
	return out;
}
function eventsFrom(data) {
	const root = asRecord(data);
	const rows = asArray(root?.events).length ? asArray(root?.events) : asArray(root?.items).length ? asArray(root?.items) : asArray(data);
	const out = [];
	for (const row of rows.slice(0, 5)) {
		const rec = asRecord(row);
		if (!rec) continue;
		const start = asRecord(rec.start);
		const title = text(rec.summary) || text(rec.title) || text(rec.name);
		if (!title) continue;
		out.push({
			id: text(rec.id) || title,
			title,
			when: text(rec.when) || text(start?.dateTime) || text(start?.date) || text(rec.start)
		});
	}
	return out;
}
var loadDesk_createServerFn_handler = createServerRpc({
	id: "0f485f71869ac419e7d27e967a1d23080a3cee3bae9f526d149f7c908667bbae",
	name: "loadDesk",
	filename: "src/lib/hermes/mail.ts"
}, (opts) => loadDesk.__executeServer(opts));
var loadDesk = createServerFn({ method: "POST" }).validator((input) => ({
	gmail: input?.gmail !== false,
	drive: input?.drive !== false,
	calendar: input?.calendar !== false
})).handler(loadDesk_createServerFn_handler, async ({ data }) => {
	const { callTool } = await import("./client.server-CPXv_hKd.mjs");
	const now = /* @__PURE__ */ new Date();
	const until = new Date(now.getTime() + 1296e5);
	const off = {
		ok: false,
		data: null,
		pending: false,
		errorMessage: "off",
		loginRequired: false,
		loginUrl: void 0
	};
	const [identity, inbox, drive, calendar] = await Promise.all([
		data.gmail ? callTool("gmail_list_send_as", {}, { connectorType: ConnectorType.Gmail }) : Promise.resolve(off),
		data.gmail ? callTool("gmail_search", {
			query: "in:inbox newer_than:2d",
			max_results: 5
		}, { connectorType: ConnectorType.Gmail }) : Promise.resolve(off),
		data.drive ? callTool("google_drive_search", { max_results: 5 }, { connectorType: ConnectorType.GoogleDrive }) : Promise.resolve(off),
		data.calendar ? callTool("google_calendar_search", {
			timeMin: now.toISOString(),
			timeMax: until.toISOString(),
			maxResults: 5
		}, { connectorType: ConnectorType.GoogleCalendar }) : Promise.resolve(off)
	]);
	const asked = [
		data.gmail ? identity : null,
		data.gmail ? inbox : null,
		data.drive ? drive : null,
		data.calendar ? calendar : null
	].filter((row) => Boolean(row));
	const pending = asked.some((r) => r.pending);
	const loginRequired = asked.some((r) => r.loginRequired);
	const loginUrl = asked.find((r) => r.loginUrl)?.loginUrl;
	const threads = data.gmail && inbox.ok ? threadsFrom(inbox.data) : [];
	const files = data.drive && drive.ok ? filesFrom(drive.data) : [];
	const events = data.calendar && calendar.ok ? eventsFrom(calendar.data) : [];
	const address = data.gmail && identity.ok ? addressFrom(identity.data) : null;
	const live = data.gmail && (inbox.ok || identity.ok) || data.drive && drive.ok || data.calendar && calendar.ok;
	const calendarState = !data.calendar ? "off" : calendar.pending ? "pending" : !calendar.ok ? "down" : events.length ? "live" : "empty";
	const answered = [
		data.gmail && (identity.ok || inbox.ok) ? "Gmail" : null,
		data.drive && drive.ok ? "Drive" : null,
		data.calendar && calendar.ok ? "Calendar" : null
	].filter(Boolean);
	const missed = [
		data.gmail && !(identity.ok || inbox.ok) ? "Gmail" : null,
		data.drive && !drive.ok ? "Drive" : null,
		data.calendar && !calendar.ok ? "Calendar" : null
	].filter(Boolean);
	const switchedOff = [
		!data.gmail ? "Gmail" : null,
		!data.drive ? "Drive" : null,
		!data.calendar ? "Calendar" : null
	].filter(Boolean);
	const mailVia = !data.gmail ? "off" : identity.pending || inbox.pending ? "pending" : identity.ok || inbox.ok ? "gmail" : "local";
	const filesVia = !data.drive ? "off" : drive.pending ? "pending" : drive.ok ? "drive" : "local";
	let note = "Configured automatically. Gmail, Drive, and Calendar answered.";
	if (switchedOff.length === 3) note = "Those sources are switched off. Nothing was loaded.";
	else if (pending && !live) note = "Configuring from the preview grant. Nothing is invented while it connects.";
	else if (!live) note = `No live connector. Free fallback is this device only. ${[
		inbox,
		identity,
		drive,
		calendar
	].map((r) => r.errorMessage).find((msg) => msg && msg !== "off") ?? ""}`.trim();
	else if (missed.length || switchedOff.length) {
		const fallback = [mailVia === "local" ? "mail stays on this device" : null, filesVia === "local" ? "no Drive files were invented" : null].filter(Boolean);
		note = `Auto: ${answered.join(", ")} live. ${missed.length ? `${missed.join(", ")} fell through. ` : ""}${switchedOff.length ? `${switchedOff.join(", ")} off. ` : ""}${fallback.length ? `${fallback.join(". ")}. ` : ""}Nothing was invented.`;
	}
	return {
		status: pending && !live ? "pending" : live ? "live" : "down",
		address,
		threads,
		files,
		events,
		calendar: calendarState,
		mailVia,
		filesVia,
		note,
		loginRequired,
		...loginUrl ? { loginUrl } : {}
	};
});
var sendApprovedMail_createServerFn_handler = createServerRpc({
	id: "7b69477d6f3f0ede59540c2a0818369e8d231348a4dabb235ac21f0de8fe0c98",
	name: "sendApprovedMail",
	filename: "src/lib/hermes/mail.ts"
}, (opts) => sendApprovedMail.__executeServer(opts));
var sendApprovedMail = createServerFn({ method: "POST" }).validator((input) => {
	const to = String(input?.to ?? "").trim();
	const subject = String(input?.subject ?? "").trim().slice(0, 180);
	const body = String(input?.body ?? "").trim().slice(0, 4e3);
	if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) throw new Error("Need a real recipient address");
	if (!subject || !body) throw new Error("Subject and body are required");
	return {
		to,
		subject,
		body
	};
}).handler(sendApprovedMail_createServerFn_handler, async ({ data }) => {
	const { callTool } = await import("./client.server-CPXv_hKd.mjs");
	const sent = await callTool("gmail_send_message", {
		to: [data.to],
		subject: data.subject,
		body: data.body
	}, { connectorType: ConnectorType.Gmail });
	if (sent.ok) return {
		ok: true,
		via: "sent",
		note: "Sent from the connected Gmail account."
	};
	if (sent.pending) return {
		ok: false,
		via: "pending",
		note: "Gmail grant is still connecting. Nothing was sent."
	};
	if (sent.loginRequired) return {
		ok: false,
		via: "login",
		note: sent.errorMessage ?? "Gmail needs a fresh grant. Nothing was sent.",
		loginUrl: sent.loginUrl
	};
	const draft = await callTool("gmail_create_draft", {
		to: [data.to],
		subject: data.subject,
		body: data.body
	}, { connectorType: ConnectorType.Gmail });
	if (draft.ok) return {
		ok: true,
		via: "draft",
		note: "Send failed, so this was saved as a Gmail draft. It was not delivered."
	};
	return {
		ok: false,
		via: "down",
		note: sent.errorMessage || draft.errorMessage || "Gmail did not accept the message. Nothing was sent."
	};
});
//#endregion
export { loadDesk_createServerFn_handler, sendApprovedMail_createServerFn_handler };
