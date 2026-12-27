// Browser end-to-end check for Theme Studio: dialogs, the Navigation & menus
// switches (save on click), section help, ?section= links and the assignment pick-lists.
// Not part of `node --test`: it drives a real headless Chrome against a site.
//
// usage: node tests/e2e/theme_studio.e2e.mjs <host> <sid-file> [out-dir]
// The sid must belong to a System Manager. Run it on a test site: it switches
// the menus on and back off, and leaves them as it found them.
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
const consoleErrors = [];
ws.addEventListener("message", (e) => {
	const m = JSON.parse(e.data);
	if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
	if (process.env.E2E_NET && m.method === "Network.requestWillBeSent" && m.params.request.method === "POST") console.log("  POST", m.params.request.url.split("/api/method/")[1], (m.params.request.postData || "").slice(0, 400));
	if (m.method === "Runtime.exceptionThrown") consoleErrors.push(m.params.exceptionDetails.exception?.description?.split("\n")[0]);
});
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const run = async (expr) => {
	const r = await send("Runtime.evaluate", { expression: `(async()=>{${expr}})()`, awaitPromise: true, returnByValue: true });
	if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description);
	return r.result?.result?.value;
};
const until = async (expr, ms = 15000) => {
	for (let t = 0; t < ms; t += 250) { if (await run(`return !!(${expr})`).catch(() => false)) return true; await wait(250); }
	return false;
};
const mouse = async (x, y, click = true) => {
	await send("Input.dispatchMouseEvent", { type: "mouseMoved", x, y });
	if (!click) return;
	await send("Input.dispatchMouseEvent", { type: "mousePressed", x, y, button: "left", clickCount: 1 });
	await send("Input.dispatchMouseEvent", { type: "mouseReleased", x, y, button: "left", clickCount: 1 });
};
const centre = (selector) => run(`const el=document.querySelector(${JSON.stringify(selector)}); if(!el) return null;
	el.scrollIntoView({block:"center"}); const r=el.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2};`);
const shot = async (name) => {
	const r = await send("Page.captureScreenshot", { format: "png" });
	writeFileSync(`${outDir}/${name}.png`, Buffer.from(r.result.data, "base64"));
};

const results = [];
const check = (name, ok, detail = "") => { results.push({ name, ok: !!ok, detail }); console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? "  — " + detail : ""}`); };

const fullState = () => run(`const r = await frappe.call("solvronix_desk.theme_api.get_theme_studio_state"); return {flags: r.message.flags, assignments: r.message.assignments};`);
const state = () => fullState().then((s) => s.flags);
const openStudio = async (query = "") => {
	await send("Page.navigate", { url: `${base}/desk/theme-studio${query}` });
	await until(`window.frappe && frappe.pages["theme-studio"] && frappe.pages["theme-studio"].studio && document.querySelector('[data-action="assignments"]')`, 30000);
	await wait(800);
};
const openDialog = async () => {
	// The button lives in the Profiles & deployment section, closed by default.
	const tab = await centre('[data-section-tab="operations"]');
	if (tab) { await mouse(tab.x, tab.y); await wait(800); }
	const p = await centre('[data-action="assignments"]');
	await mouse(p.x, p.y);
	await until(`document.querySelector('.modal.show [data-fieldname="users"] .form-grid')`);
	await wait(500);
};
const openMenus = async () => {
	const tab = await centre('[data-section-tab="menus"]');
	await mouse(tab.x, tab.y);
	await until(`document.querySelector('.sts-control-panel.active[data-section="menus"]')`, 5000);
	await wait(300);
};
// Click the real switch in Navigation & menus (it saves on click, no Save button)
// and wait for the result: the alert, the reload when the menus changed, the server state.
const flip = async (key) => {
	const before = (await state())[key];
	await openMenus();
	await run(`window.__e2eBeforeSave = true`);
	const p = await centre(`.sts-control-panel[data-section="menus"] .sts-check:has([data-site-switch="${key}"])`);
	await mouse(p.x, p.y);
	const asked = !before;
	await until(`!window.__e2eBeforeSave || document.querySelector('#alert-container .alert')`, 15000);
	const msg = await alertText().catch(() => "");
	await wait(1200); // a menu switch reloads after 600 ms
	await until(`window.frappe && frappe.boot && document.readyState === "complete"`, 15000);
	let now = null;
	for (let t = 0; t < 20; t++) {
		now = await state().then((f) => f[key]).catch(() => null);
		if (now === asked) break;
		await wait(500);
	}
	await openStudio();
	return { before, asked, now, msg };
};
const alertText = () => run(`return Array.from(document.querySelectorAll('.alert-message, #alert-container .alert')).map(e=>e.innerText.trim()).join(" | ")`);

await send("Page.enable");
await send("Runtime.enable");
await send("Network.enable");
await send("Network.setCacheDisabled", { cacheDisabled: true });
await send("Network.setCookie", { name: "sid", value: sid, domain: host, path: "/", secure, httpOnly: true });
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 800, deviceScaleFactor: 1, mobile: false });

try {
	await openStudio();
	const start = await state();
	check("Theme Studio loads", !!start, JSON.stringify({ grouped: start.grouped_finance_menus, crm: start.show_erpnext_crm }));

	// 1. Dialog header is not covered by the top toolbar, also after scrolling the dialog.
	await openDialog();
	await run(`document.querySelector('.modal.show').scrollTop = 400`);
	await wait(400);
	const layer = await run(`const h=document.querySelector('.modal.show .modal-header').getBoundingClientRect();
		const x=document.querySelector('.modal.show .btn-modal-close').getBoundingClientRect();
		const hit=document.elementFromPoint(x.x+x.width/2, x.y+x.height/2);
		const title=document.querySelector('.modal.show .modal-title').getBoundingClientRect();
		const top=document.elementFromPoint(title.x+10, title.y+title.height/2);
		return {toolbarZ:getComputedStyle(document.getElementById('st-top-toolbar')||document.body).zIndex,
			closeHit: !!hit && !!hit.closest('.btn-modal-close'), titleHit: !!top && !!top.closest('.modal-header'), headerTop:h.top};`);
	check("Toolbar drops below the dialog backdrop", layer.toolbarZ === "1030", "z-index " + layer.toolbarZ);
	check("Dialog close button is clickable (not under the bar)", layer.closeHit);
	check("Dialog title is visible (not under the bar)", layer.titleHit, "header top " + Math.round(layer.headerTop) + "px");

	// 2. Close button hover keeps the icon visible.
	const xbtn = await centre(".modal.show .btn-modal-close");
	await mouse(xbtn.x, xbtn.y, false);
	await wait(400);
	const hover = await run(`const b=document.querySelector('.modal.show .btn-modal-close'); const s=getComputedStyle(b);
		return {bg:s.backgroundColor, color:s.color};`);
	const alpha = /rgba?\(([^)]+)\)/.exec(hover.bg)?.[1].split(",").map(Number);
	const light = alpha && alpha[0] > 200 && alpha[1] > 200 && alpha[2] > 200 && (alpha[3] ?? 1) > 0.5;
	check("Close button hover is not a solid light box", !light, JSON.stringify(hover));
	await shot("01-dialog-scrolled-hover");
	await mouse(xbtn.x, xbtn.y);
	// Frappe 16.61 removes body.modal-open only after its closing animation.
	await until(`!document.body.classList.contains("modal-open")`, 5000);
	const after = await run(`return {open: !!document.querySelector('.modal.show'), z: getComputedStyle(document.getElementById('st-top-toolbar')||document.body).zIndex}`);
	check("Closing the dialog puts the bar back on top", !after.open && after.z === "1060", JSON.stringify(after));

	// 3. ?section= opens a section, and the URL follows the open tab.
	await openStudio("?section=menus");
	const linked = await run(`return {panel: !!document.querySelector('.sts-control-panel.active[data-section="menus"]'), tab: !!document.querySelector('[data-section-tab="menus"].active')}`);
	check("?section=menus opens Navigation & menus", linked.panel && linked.tab, JSON.stringify(linked));
	const colours = await centre('[data-section-tab="colors"]');
	await mouse(colours.x, colours.y);
	await wait(300);
	check("Switching tabs updates the URL", (await run(`return location.search`)) === "?section=colors");

	// 4. Section help opens and closes.
	await openMenus();
	const help = await centre('.sts-control-panel[data-section="menus"] [data-section-help]');
	await mouse(help.x, help.y);
	await wait(200);
	const helpOpen = await run(`const b=document.querySelector('[data-help-for="menus"]'); return !!b && !b.hidden && b.getBoundingClientRect().height > 10`);
	await shot("02-menus-section-help");
	await mouse(help.x, help.y);
	await wait(200);
	const helpClosed = await run(`return document.querySelector('[data-help-for="menus"]').hidden`);
	check("Section help opens and closes", helpOpen && helpClosed);
	const notes = await run(`return Array.from(document.querySelectorAll('.sts-control-panel[data-section="menus"] [data-site-switch]')).map(i=>(i.closest('.sts-site-switch').querySelector('.sts-switch-note')||{}).innerText||'').map(t=>t.trim()).filter(Boolean).length`);
	check("Every menu switch says what it changes", notes === 3, notes + " notes");

	if (start.navigation_switches_supported === false) {
		// Frappe before 16.50 (no dock or module sidebars): both menu switches are locked with a note.
		await openMenus();
		const locked = await run(`return ["grouped_finance_menus","show_erpnext_crm"].map(k => {
			const i = document.querySelector('[data-site-switch="'+k+'"]'); const box = i && i.closest('.sts-site-switch');
			return !!i && i.disabled && /16\\.50/.test(box.innerText);
		})`);
		check("Menu switches locked with a 'needs Frappe 16.50' note", locked.every(Boolean), JSON.stringify(locked));
		const p = await centre('.sts-control-panel[data-section="menus"] .sts-check:has([data-site-switch="grouped_finance_menus"])');
		await mouse(p.x, p.y);
		await wait(800);
		check("Clicking a locked switch changes nothing", (await state()).grouped_finance_menus === start.grouped_finance_menus);
	} else {
		// 5. Grouped finance menus: on, then back to how it was.
		for (const step of [1, 2]) {
			const r = await flip("grouped_finance_menus");
			check(`Grouped finance menus ${r.asked ? "on" : "off"} (step ${step})`, r.now === r.asked && r.now !== r.before, JSON.stringify(r));
			const invoicingApp = await run(`return !!(await frappe.db.exists("Sidebar", "Invoicing"))`);
			check(`Invoicing app ${r.asked ? "exists" : "is gone"} (step ${step})`, invoicingApp === r.asked);
		}

		// 6. ERPNext CRM: on, then back.
		for (const step of [1, 2]) {
			const r = await flip("show_erpnext_crm");
			check(`Show ERPNext CRM ${r.asked ? "on" : "off"} (step ${step})`, r.now === r.asked && r.now !== r.before, JSON.stringify(r));
		}
	}

	// 7. Announcements: saves on click without a reload.
	for (const step of [1, 2]) {
		const r = await flip("show_announcements");
		check(`Show feature announcements ${r.asked ? "on" : "off"} (step ${step})`, r.now === r.asked && r.now !== r.before, JSON.stringify(r));
	}

	// 8. Assignment pick-lists: add a role row, save, see it stored, then put it back.
	const startAssignments = (await fullState()).assignments;
	await openDialog();
	const grids = await run(`return ["users","roles","companies"].map(f => !!document.querySelector('.modal.show [data-fieldname="'+f+'"] .form-grid'))
		.concat([!document.querySelector('.modal.show .CodeMirror, .modal.show [data-fieldtype="Code"]')])`);
	check("Assignments use pick-lists, no JSON boxes", grids.every(Boolean), JSON.stringify(grids));
	const added = await run(`const d = cur_dialog, profile = (frappe.pages["theme-studio"].studio.state.profiles[0] || {}).id;
		d.fields_dict.roles.df.data.push({target: "System Manager", profile: profile}); d.fields_dict.roles.grid.refresh(); return profile;`);
	await shot("03-assignment-pick-lists");
	const save = await centre(".modal.show .modal-footer .btn-primary, .modal.show .btn-modal-primary");
	await mouse(save.x, save.y);
	await until(`!document.querySelector('.modal.show')`, 10000);
	const stored = (await fullState()).assignments;
	check("A role row is saved as an assignment", stored.roles && stored.roles["System Manager"] === added, JSON.stringify(stored.roles));
	await run(`await frappe.call({method: "solvronix_desk.theme_api.save_theme_assignments", args: {data: ${JSON.stringify(JSON.stringify(startAssignments))}, switches: {}}})`);
	check("Assignments left as found", JSON.stringify((await fullState()).assignments) === JSON.stringify(startAssignments));
	await openStudio();

	const end = await state();
	check("Switches left as found", ["grouped_finance_menus", "show_erpnext_crm", "show_announcements"].every((k) => end[k] === start[k]),
		JSON.stringify({ grouped: end.grouped_finance_menus, crm: end.show_erpnext_crm, announcements: end.show_announcements }));
	await shot("04-studio-final");
} catch (error) {
	check("Test run finished", false, String(error).slice(0, 300));
} finally {
	// the page ends with the studio: no blank space to scroll into below it (3.4.1 fix)
	const height = await run(`return { page: document.scrollingElement.scrollHeight, view: innerHeight }`);
	check("No blank space below the studio", height.page <= height.view + 2, JSON.stringify(height));
	const columns = await run(`const a = document.querySelector(".sts-controls").getBoundingClientRect(), w = document.querySelector(".sts-workbench").getBoundingClientRect(); return { controls: Math.round(a.bottom), preview: Math.round(w.bottom) }`);
	check("Settings column ends with the preview", Math.abs(columns.controls - columns.preview) <= 1, JSON.stringify(columns));
	check("No page script errors", consoleErrors.length === 0, consoleErrors.slice(0, 3).join(" | "));
	const failed = results.filter((r) => !r.ok).length;
	console.log(`\n${results.length - failed}/${results.length} passed`);
	ws.close();
	proc.kill();
	process.exit(failed ? 1 : 0);
}
