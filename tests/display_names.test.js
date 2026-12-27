const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const js = (name) => fs.readFileSync(path.join(__dirname, "..", "solvronix_desk", "public", "js", name), "utf8");

function load(names, messages) {
  const win = {
    frappe: { boot: { st_display_names: names }, _messages: Object.assign({}, messages || {}) },
  };
  win.window = win;
  // Frappe's __: _messages lookup, then {0} replacement
  win.__ = function (txt, replace) {
    let out = win.frappe._messages[txt] || txt;
    (replace || []).forEach((value, i) => { out = out.replace("{" + i + "}", value); });
    return out;
  };
  vm.runInNewContext(js("display_names.js"), win);
  return win;
}

test("renamed names win in __() and in solvronix_desk.displayName", () => {
  const win = load({ ERPNext: "Acme ERP", Accounting: "Finance" });
  assert.equal(win.__("ERPNext"), "Acme ERP");
  assert.equal(win.__("Accounting"), "Finance");
  assert.equal(win.__("Stock"), "Stock");
  assert.equal(win.solvronix_desk.displayName("ERPNext"), "Acme ERP");
  assert.equal(win.solvronix_desk.displayName("Selling"), "Selling");
  assert.equal(win.frappe._messages.ERPNext, "Acme ERP");
});

test("a translated session still shows the admin's name", () => {
  const win = load({ Accounting: "Finance" }, { Accounting: "Contabilidad", Stock: "Inventario" });
  // a page's own translations arriving later (request.js) would overwrite _messages
  win.frappe._messages.Accounting = "Contabilidad";
  assert.equal(win.__("Accounting"), "Finance");
  assert.equal(win.__("Stock"), "Inventario");
});

test("format strings pass through; context calls use Frappe's own lookup", () => {
  const win = load({ ERPNext: "Acme ERP" });
  assert.equal(win.__("Manage {0} Dock", ["X"]), "Manage X Dock");
  assert.equal(win.__("ERPNext", null, "some context"), "Acme ERP"); // falls back to _messages[key]
});

test("no rows: __ is untouched and displayName is the identity", () => {
  const win = load({});
  const before = win.__;
  vm.runInNewContext("", win);
  assert.equal(win.__, before);
  assert.equal(win.solvronix_desk.displayName("ERPNext"), "ERPNext");
});

test("loading twice never wraps __ twice", () => {
  const win = load({ ERPNext: "Acme ERP" });
  const once = win.__;
  vm.runInNewContext(js("display_names.js"), win);
  assert.equal(win.__, once);
});

test("progressive forms respect the site switch", () => {
  const src = js("progressive_forms.js");
  assert.match(src, /function siteEnabled\(\)/);
  assert.match(src, /if \(!siteEnabled\(\)\) \{\s*showEverything\(frm\);\s*return;/);
  assert.match(src, /cfg, "progressive_forms"/);
});

// The label helpers of solvronix_desk.js, run on their own (#41).
function listLabels(names) {
  const win = load(names);
  win.frappe.utils = {
    escape_html: (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"),
  };
  const src = js("solvronix_desk.js");
  const from = src.indexOf("/* workspace-list labels: start");
  const to = src.indexOf("/* workspace-list labels: end */");
  assert.ok(from > 0 && to > from);
  vm.runInNewContext("var ST = window.solvronix_desk;" + src.slice(from, to) +
    "window.api = { searchNames, moduleItemHtml, optionItemHtml, optionHeadHtml };", win);
  return win.api;
}

test("All Options and the module switcher show the new name and keep the link", () => {
  const api = listLabels({ Selling: "Sales Desk" });
  for (const html of [api.optionItemHtml("Selling", "selling"), api.moduleItemHtml("Selling", "selling")]) {
    assert.match(html, /href="\/desk\/selling"/);
    assert.match(html, />Sales Desk</);
    assert.doesNotMatch(html, />Selling</);
  }
  assert.match(api.optionHeadHtml("Selling"), /<span>Sales Desk<\/span>/);
  assert.match(api.optionItemHtml("Stock", "stock"), />Stock</);
});

test("workspace lists are searchable by the new and the original name", () => {
  const api = listLabels({ Selling: "Sales Desk" });
  assert.ok(api.searchNames("Selling").includes("sales desk"));
  assert.ok(api.searchNames("Selling").includes("selling"));
  assert.equal(api.searchNames("Stock"), "stock");
  assert.equal(api.searchNames(undefined), "");
  assert.match(js("solvronix_desk.js"), /attr\("data-search"\)/);
});

test("quotes and markup in a workspace name are escaped", () => {
  const api = listLabels({ Selling: 'The "Shop"' });
  assert.match(api.optionItemHtml("Selling", "selling"), /data-search="the &quot;shop&quot;/);
  assert.doesNotMatch(api.optionItemHtml("<b>x</b>", "x"), /<b>/);
  assert.doesNotMatch(api.optionHeadHtml("<b>x</b>"), /<b>/);
});

test("app cards are found by both names in every All Apps search", () => {
  assert.match(js("solvronix_desk.js"), /ST\.searchNames = searchNames/);
  assert.match(js("module_cards.js"), /data-search="' \+ frappe\.utils\.escape_html\(searchNames\(title\)\)/);
  const page = fs.readFileSync(path.join(__dirname, "..", "solvronix_desk", "solvronix_desk", "page", "all_apps", "all_apps.js"), "utf8");
  for (const src of [js("module_cards.js"), js("workspace_layout.js"), page]) assert.match(src, /(getAttribute|attr)\("data-search"\)/);
});
