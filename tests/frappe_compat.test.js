const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const modulePath = path.join(__dirname, "..", "solvronix_desk", "public", "js", "frappe_compat.js");

function load({ sidebar = null } = {}) {
  const calls = [];
  const window = {
    location: { href: "" },
    open(url, target) { calls.push("open:" + url + ":" + target); },
  };
  const frappe = {
    ui: {},
    app: { sidebar },
    set_route(route) { calls.push("route:" + route); },
  };
  window.frappe = frappe;
  window.window = window;
  const document = { documentElement: { setAttribute() {} } };
  vm.runInContext(fs.readFileSync(modulePath, "utf8"), vm.createContext({ window, document, frappe, console }));
  return { compat: window.solvronix_desk.compat, calls, window };
}

test("a desk route goes through the desk router", () => {
  const { compat, calls } = load();
  compat.openRoute("/desk/selling");
  compat.openRoute("/app/stock");
  compat.openRoute("selling");
  assert.deepEqual(calls, ["route:/desk/selling", "route:/app/stock", "route:selling"]);
});

test("an app outside the desk is a page load", () => {
  const { compat, calls, window } = load();
  compat.openRoute("/crm");
  assert.equal(window.location.href, "/crm");
  assert.deepEqual(calls, []);
});

test("a full URL opens in a new tab", () => {
  const { compat, calls } = load();
  compat.openRoute("https://example.com/help");
  assert.deepEqual(calls, ["open:https://example.com/help:_blank"]);
});

test("Frappe's own is_desk_route wins when it exists", () => {
  const sidebar = { is_desk_route: (route) => route === "/helpdesk" };
  const { compat, calls, window } = load({ sidebar });
  compat.openRoute("/helpdesk");
  compat.openRoute("/desk/selling");
  assert.deepEqual(calls, ["route:/helpdesk"]);
  assert.equal(window.location.href, "/desk/selling");
});

test("no route does nothing", () => {
  const { compat, calls } = load();
  assert.equal(compat.openRoute(""), false);
  assert.deepEqual(calls, []);
});

test("the Flow panel's open state is mirrored on <html> (issue #39)", () => {
  const classes = new Set();
  const attrs = new Set(["inert"]);
  const panel = { hasAttribute: (name) => attrs.has(name) };
  const host = { shadowRoot: { querySelector: (sel) => (sel === ".panel" ? panel : null) } };
  let present = false;
  const observers = [];
  class MutationObserver {
    constructor(cb) { this.cb = cb; observers.push(this); }
    observe(target) { this.target = target; }
    disconnect() { this.off = true; }
  }
  const document = {
    body: {},
    documentElement: {
      setAttribute() {},
      classList: { toggle: (name, on) => (on ? classes.add(name) : classes.delete(name)) },
    },
    querySelector: (sel) => (sel === "flow-launcher" && present ? host : null),
  };
  const window = {};
  const frappe = { ui: {}, app: {} };
  window.frappe = frappe;
  vm.runInContext(fs.readFileSync(modulePath, "utf8"),
    vm.createContext({ window, document, frappe, console, MutationObserver }));

  // the deferred launcher adds its host later
  assert.equal(classes.has("st-flow-open"), false);
  present = true;
  observers[0].cb();
  assert.equal(observers[0].off, true);
  assert.equal(classes.has("st-flow-open"), false, "closed panel is inert");
  const panelObserver = observers.find((o) => o.target === panel);
  attrs.delete("inert");
  panelObserver.cb();
  assert.equal(classes.has("st-flow-open"), true);
  attrs.add("inert");
  panelObserver.cb();
  assert.equal(classes.has("st-flow-open"), false);
});

function loadRouter({ enabled = 1, home = "all-apps", path: start = "desktop" } = {}) {
  const urls = [];
  const state = { path: start, routed: [] };
  const window = { location: { href: "" }, history: { state: null, replaceState(_s, _t, url) { urls.push(url); state.path = url.replace("/desk/", ""); } } };
  const frappe = {
    ui: {}, app: {}, set_route() {},
    boot: { home_page: home, st_theme_flags: { enabled } },
    router: { get_sub_path: () => state.path, route() { state.routed.push(state.path); return "routed"; } },
  };
  window.frappe = frappe;
  window.window = window;
  const document = { documentElement: { setAttribute() {} } };
  vm.runInContext(fs.readFileSync(modulePath, "utf8"), vm.createContext({ window, document, frappe, console }));
  return { frappe, urls, state };
}

test("Frappe's plain desktop address opens the themed app screen", () => {
  const all = loadRouter();
  assert.equal(all.frappe.router.route(), "routed");
  assert.deepEqual(all.urls, ["/desk/all-apps"]);
  assert.deepEqual(all.state.routed, ["all-apps"]);
  const today = loadRouter({ home: "smart-home", path: "desktop/" });
  today.frappe.router.route();
  assert.deepEqual(today.urls, ["/desk/smart-home"]);
});

test("other pages, and the desktop with the theme off, are left alone", () => {
  for (const options of [{ enabled: 0 }, { path: "desktop-settings" }, { path: "List/Desktop Icon" }, { path: "" }]) {
    const { frappe, urls, state } = loadRouter(options);
    frappe.router.route();
    assert.deepEqual(urls, []);
    assert.equal(state.routed.length, 1);
  }
});
