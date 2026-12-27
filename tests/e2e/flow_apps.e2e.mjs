// /flow Apps menu (3.4.1): with "Hide installed apps on the assistant page" on, the
// menu under the app name offers only Desk, while the site still has other apps.
// Not part of `node --test`: it drives a real headless Chrome against a site.
//
// usage: node tests/e2e/flow_apps.e2e.mjs <host> <sid-file> [out-dir] [expect=hidden|shown]
// Needs Frappe 16.60+ (the /flow page). It changes nothing on the site.
import { spawn } from "node:child_process";
import { createServer } from "node:net";
import { readFileSync, writeFileSync } from "node:fs";

const [host, sidFile, outDir = ".", expect = "hidden"] = process.argv.slice(2);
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
const errors = [];
ws.addEventListener("message", (e) => {
	const m = JSON.parse(e.data);
	if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
	if (m.method === "Runtime.exceptionThrown") errors.push(m.params.exceptionDetails?.exception?.description || "exception");
	if (m.method === "Runtime.consoleAPICalled" && m.params.type === "error") {
		errors.push(m.params.args.map((a) => a.value ?? a.description ?? "").join(" "));
	}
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
// real mouse events: the menu (Reka UI) ignores synthetic clicks
const click = async (x, y) => {
	await send("Input.dispatchMouseEvent", { type: "mouseMoved", x, y });
	await send("Input.dispatchMouseEvent", { type: "mousePressed", x, y, button: "left", clickCount: 1 });
	await send("Input.dispatchMouseEvent", { type: "mouseReleased", x, y, button: "left", clickCount: 1 });
};

// every element, the page's and the islands' open shadow roots
const ALL = `const all = (root = document) => { const out = [];
	root.querySelectorAll("*").forEach((el) => { out.push(el); if (el.shadowRoot) out.push(...all(el.shadowRoot)); });
	return out; };`;
const centre = (selectorTest) => run(`${ALL}
	const el = all().find((el) => ${selectorTest} && el.getClientRects().length);
	if (!el) return null; const r = el.getBoundingClientRect();
	return { x: r.x + r.width / 2, y: r.y + r.height / 2 };`);
const menuItems = () => run(`${ALL}
	return all().filter((el) => el.getAttribute("role") === "menuitem" && el.getClientRects().length)
		.map((el) => el.textContent.trim()).filter(Boolean);`);

const results = [];
const check = (name, ok, detail = "") => { results.push({ name, ok, detail }); console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? ": " + detail : ""}`); };

try {
	await send("Runtime.enable");
	await send("Network.enable");
	await send("Network.setCookie", { name: "sid", value: sid, domain: host, path: "/", secure, httpOnly: true });
	await send("Emulation.setDeviceMetricsOverride", { width: 1400, height: 900, deviceScaleFactor: 1, mobile: false });

	// what the site really has: XMLHttpRequest is not filtered, only the page's fetch
	await send("Page.navigate", { url: `${base}/desk` });
	await until(`window.frappe && frappe.call`, 30000);
	const installed = await run(`return (await frappe.call("frappe.apps.get_apps")).message.map((a) => a.title);`);
	check("the site has apps besides Desk", installed.length > 0, installed.join(", "));

	await send("Page.navigate", { url: `${base}/flow` });
	const loaded = await until(`document.querySelector(".frappe-island") && document.querySelector(".frappe-island").shadowRoot`, 30000);
	check("/flow loads its island", loaded);
	const brand = await run(`return window.st_flow_brand || null;`);
	check("the page carries the switch", !!brand && brand.hide_apps === (expect === "hidden"), JSON.stringify(brand && { hide_apps: brand.hide_apps }));
	const scriptSync = await run(`const s = [...document.scripts].find((s) => /flow_branding\\.js/.test(s.src)); return !!s && !s.defer;`);
	check("the branding script is not deferred", scriptSync);

	const trigger = await (async () => {
		for (let t = 0; t < 40; t++) {
			const at = await centre(`el.tagName === "BUTTON" && /menu$/i.test(el.getAttribute("title") || "") && el.querySelector(".lucide-chevron-down")`);
			if (at) return at;
			await wait(250);
		}
		return null;
	})();
	check("the app menu button is shown", !!trigger);
	await wait(1500); // the apps list arrives once the sidebar shows
	await click(trigger.x, trigger.y);
	await until(`(() => { ${ALL} return all().some((el) => el.getAttribute("role") === "menuitem" && el.getClientRects().length); })()`, 5000);
	const top = await menuItems();
	check("the app menu opens", top.length > 0, top.join(" | "));
	const apps = await centre(`el.getAttribute("role") === "menuitem" && el.textContent.trim() === "Apps"`);
	check("the menu still has Apps (the way back to Desk)", !!apps);
	if (apps) {
		await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: apps.x, y: apps.y });
		await click(apps.x, apps.y);
		await wait(800);
	}
	const after = (await menuItems()).filter((label) => !top.includes(label));
	await shot(`flow-apps-${expect}`);
	if (expect === "hidden") {
		check("Apps lists only Desk", after.length === 1, after.join(" | "));
		const leaked = installed.filter((title) => after.includes(title));
		check("no installed app is offered", leaked.length === 0, leaked.join(", "));
	} else {
		check("Apps lists the installed apps", installed.every((title) => after.includes(title)), after.join(" | "));
	}

	// phone: when Flow shows its sidebar as a drawer, its menu must offer the same
	await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
	await send("Page.reload");
	await until(`document.querySelector(".frappe-island") && document.querySelector(".frappe-island").shadowRoot`, 30000);
	const rendered = await until(`(() => { ${ALL} return all().some((el) => /^h[1-3]$/i.test(el.tagName) && el.textContent.trim() && el.getClientRects().length); })()`, 20000);
	check("phone: the page renders", rendered);
	await shot(`flow-phone-${expect}`);
	await wait(1000);
	const drawer = await centre(`el.tagName === "BUTTON" && /history|sidebar|chats/i.test((el.getAttribute("title") || "") + (el.getAttribute("aria-label") || ""))`);
	if (drawer) {
		await click(drawer.x, drawer.y);
		await wait(1200);
		const phoneTrigger = await centre(`el.tagName === "BUTTON" && /menu$/i.test(el.getAttribute("title") || "") && el.querySelector(".lucide-chevron-down")`);
		if (phoneTrigger) {
			await click(phoneTrigger.x, phoneTrigger.y);
			await wait(800);
			const phoneTop = await menuItems();
			const phoneApps = await centre(`el.getAttribute("role") === "menuitem" && el.textContent.trim() === "Apps"`);
			if (phoneApps) { await click(phoneApps.x, phoneApps.y); await wait(800); }
			const phoneAfter = (await menuItems()).filter((label) => !phoneTop.includes(label));
			await shot(`flow-phone-apps-${expect}`);
			if (expect === "hidden") check("phone: Apps lists only Desk", phoneAfter.length === 1 && !installed.some((t) => phoneAfter.includes(t)), phoneAfter.join(" | "));
			else check("phone: Apps lists the installed apps", installed.every((t) => phoneAfter.includes(t)), phoneAfter.join(" | "));
		} else {
			// narrow Flow has no sidebar, only chat history: there is no Apps menu to show anything
			const any = await run(`${ALL} return all().some((el) => el.getAttribute("role") === "menuitem" && el.textContent.trim() === "Apps" && el.getClientRects().length);`);
			check("phone: no Apps menu is shown", !any, "Flow shows chat history instead of its sidebar at this width");
		}
	} else check("phone: no Apps menu is shown", true, "no sidebar button at this width");

	const own = errors.filter((e) => /flow_branding|solvronix/i.test(e));
	check("no script errors from Solvronix Desk", own.length === 0, own.join(" / "));
} catch (error) {
	check("run", false, error.message);
} finally {
	const failed = results.filter((r) => !r.ok).length;
	writeFileSync(`${outDir}/flow_apps_summary.txt`, results.map((r) => `${r.ok ? "PASS" : "FAIL"} ${r.name} ${r.detail}`).join("\n") + "\n");
	console.log(`${results.length - failed}/${results.length} passed`);
	ws.close();
	proc.kill();
	process.exit(failed ? 1 : 0);
}
