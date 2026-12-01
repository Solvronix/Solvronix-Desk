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
