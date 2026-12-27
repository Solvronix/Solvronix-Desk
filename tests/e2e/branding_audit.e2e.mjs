// Branding audit: with App & module names set, where does an original name still show?
// Not part of `node --test`: it drives a real headless Chrome against a site.
//
// usage: node tests/e2e/branding_audit.e2e.mjs <host> <sid-file> [out-dir]
// Set the names first (Theme Studio → Navigation & menus), for example
// "ERPNext" → "Acme ERP" and "Flow" → "Acme Assistant". The audit reads the map
// from the site and lists every visible original name, page by page, except the
// places that must keep it (legal credits). It changes nothing on the site.
import { spawn } from "node:child_process";
import { createServer } from "node:net";
import { readFileSync, writeFileSync } from "node:fs";

const [host, sidFile, outDir = "."] = process.argv.slice(2);
const sid = readFileSync(sidFile, "utf8").trim();
// E2E_BASE=http://<host>:<port> drives a bench without nginx (for example an old-version test bench)
const base = (process.env.E2E_BASE || `https://${host}`).replace(/\/$/, "");
const secure = base.startsWith("https:");
const bin = `${process.env.HOME}/.cache/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`;
// A free port every run: a browser left over from a killed run would answer on a fixed one.
const port = await new Promise((r) => { const s = createServer().listen(0, "127.0.0.1", () => { const { port } = s.address(); s.close(() => r(port)); }); });
const proc = spawn(bin, ["--no-sandbox", "--ignore-certificate-errors", `--remote-debugging-port=${port}`,
	`--host-resolver-rules=MAP ${host} 127.0.0.1`, "--lang=en-US", "about:blank"], { stdio: "ignore" });
process.on("SIGTERM", () => { proc.kill(); process.exit(124); });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

let targets;
for (let i = 0; i < 50 && !targets; i++) {
	try { targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); } catch { await wait(200); }
}
const ws = new WebSocket(targets.find((t) => t.type === "page").webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r));
let id = 0;
const pending = new Map();
ws.addEventListener("message", (e) => {
	const m = JSON.parse(e.data);
	if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
});
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const run = async (expr) => {
	const r = await send("Runtime.evaluate", { expression: `(async()=>{${expr}})()`, awaitPromise: true, returnByValue: true });
	if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description);
	return r.result?.result?.value;
};
const until = async (expr, ms = 20000) => {
	for (let t = 0; t < ms; t += 250) { if (await run(`return !!(${expr})`).catch(() => false)) return true; await wait(250); }
	return false;
};
const shot = async (name) => {
	const r = await send("Page.captureScreenshot", { format: "png" });
	writeFileSync(`${outDir}/${name}.png`, Buffer.from(r.result.data, "base64"));
};

// Ordinary words ("Flow" in "Cash Flow") count only as a whole label.
const COMMON_WORDS = new Set(["Flow"]);
// Text that may keep an original name: legal credits and the names' own Theme Studio rows.
const ALLOWED = [/powered by frappe/i, /©.*frappe/i, /frappe technologies/i, /built on frappe/i];

const PAGES = [
	["home", "/desk"],
	["smart-home", "/desk/smart-home"],
	["all-apps", "/desk/all-apps"],
	["accounting", "/desk/accounting"],
	["selling", "/desk/selling"],
	["list", "/desk/sales-invoice"],
	["form", "/desk/sales-invoice/new"],
	["settings", "/desk/erpnext-settings"],
	["flow", "/flow"],
];

// Visible text, page title, alt/aria/placeholder, and the open sidebar/dock,
// including open shadow roots (Frappe mounts islands such as /flow in one).
const collect = `const out = [];
	const roots = [document.body];
	document.querySelectorAll("*").forEach((el) => { if (el.shadowRoot) roots.push(el.shadowRoot); });
	for (const root of roots) {
	const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
	let n; while ((n = walker.nextNode())) {
		const el = n.parentElement; if (!el) continue;
		const s = getComputedStyle(el); if (s.display === "none" || s.visibility === "hidden") continue;
		const r = el.getBoundingClientRect(); if (!r.width && !r.height) continue;
		// closed off-canvas panels sit beside the viewport: not visible
		if (r.right <= 0 || r.left >= innerWidth) continue;
		if (el.closest('.sts-name-map, [data-section="menus"], script, style, noscript')) continue;
		const t = n.nodeValue.trim(); if (!t) continue;
		let where = el, path = [];
		while (where && path.length < 3) {
			if (where.id || where.classList.length) path.push(where.id ? "#" + where.id : "." + [...where.classList].slice(0, 2).join("."));
			where = where.parentElement;
		}
		out.push(t + "  [" + path.join(" < ") + "]");
	}
	}
	roots.flatMap((root) => [...root.querySelectorAll("[alt],[aria-label],[placeholder],[title]")]).forEach((el) => {
		const r = el.getBoundingClientRect();
		if ((!r.width && !r.height) || r.right <= 0 || r.left >= innerWidth || el.closest('[data-section="menus"]')) return;
		["alt","aria-label","placeholder","title"].forEach((a) => { const v = el.getAttribute(a); if (v) out.push(v + "  [@" + a + "]"); });
	});
	out.push(document.title);
	return out;`;

await send("Page.enable");
await send("Runtime.enable");
await send("Network.setCookie", { name: "sid", value: sid, domain: host, path: "/", secure, httpOnly: true });
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });

const report = { names: {}, pages: {} };
try {
	await send("Page.navigate", { url: `${base}/desk` });
	await until(`window.frappe && frappe.boot && frappe.boot.st_display_names !== undefined`);
	report.names = await run(`return frappe.boot.st_display_names || {}`);
	const originals = Object.keys(report.names);
	if (!originals.length) throw new Error("No App & module names are set on this site, so there is nothing to audit.");
	const pattern = new RegExp("\\b(" + originals.map((o) => o.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")\\b");

	for (const [name, path] of PAGES) {
		await send("Page.navigate", { url: `${base}${path}` });
		await until(`document.readyState === "complete"`);
		await wait(path === "/flow" ? 4000 : 2500);
		const texts = await run(collect).catch(() => []);
		const shows = (text) => {
			const m = pattern.exec(text);
			if (!m) return false;
			return !COMMON_WORDS.has(m[1]) || text.trim() === m[1] || new RegExp("^" + m[1] + "\\s*[·|–—-]|[·|–—-]\\s*" + m[1] + "$").test(text.trim());
		};
		const hits = [...new Set(texts.filter((t) => shows(t.split("  [")[0]) && !ALLOWED.some((a) => a.test(t))))];
		report.pages[name] = { path, hits: hits.map((t) => t.slice(0, 120)) };
		await shot(`audit-${name}`);
		console.log(`${hits.length ? "MISS" : "OK  "}  ${path}${hits.length ? "  — " + hits.slice(0, 6).join(" | ") : ""}`);
	}
} catch (error) {
	console.log("ERROR", String(error).slice(0, 300));
	report.error = String(error);
} finally {
	writeFileSync(`${outDir}/branding-audit.json`, JSON.stringify(report, null, 2));
	const misses = Object.values(report.pages).reduce((sum, page) => sum + page.hits.length, 0);
	console.log(`\n${misses} place(s) still show an original name; details in ${outDir}/branding-audit.json`);
	ws.close();
	proc.kill();
	process.exit(report.error ? 2 : 0);
}
