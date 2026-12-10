/* /flow branding (3.4.1): with hide_apps on, frappe.apps.get_apps answers with no apps. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "..", "solvronix_desk", "public", "js", "flow_branding.js"), "utf8");

function load(brand) {
  const sent = [];
  const win = {
    st_flow_brand: brand,
    location: { href: "https://example.test/flow" },
    // still parsing, so start() only waits for DOMContentLoaded
    document: { readyState: "loading", addEventListener() {} },
    fetch(input) {
      sent.push(input);
      return Promise.resolve("network");
    },
    URL,
    Response,
    Promise,
  };
  win.window = win;
  vm.runInNewContext(source, win);
  return { win, sent };
}

test("the apps list is answered with no apps, without a request", async () => {
  const { win, sent } = load({ hide_apps: true });
  for (const url of ["/api/method/frappe.apps.get_apps", "https://example.test/api/method/frappe.apps.get_apps?x=1"]) {
    const response = await win.fetch(url, { method: "POST" });
    assert.deepEqual(await response.json(), { message: [] });
  }
  const request = await win.fetch({ url: "/api/method/frappe.apps.get_apps" });
  assert.deepEqual(await request.json(), { message: [] });
  assert.equal(sent.length, 0);
});

test("every other request goes through unchanged", async () => {
  const { win, sent } = load({ hide_apps: true });
  assert.equal(await win.fetch("/api/method/frappe.flow.api.boot"), "network");
  assert.equal(await win.fetch("/api/method/frappe.apps.get_apps_extra"), "network");
  assert.deepEqual(sent, ["/api/method/frappe.flow.api.boot", "/api/method/frappe.apps.get_apps_extra"]);
});

test("switched off, the apps list is fetched as usual", async () => {
  for (const brand of [{ hide_apps: false }, {}, undefined]) {
    const { win, sent } = load(brand);
    assert.equal(await win.fetch("/api/method/frappe.apps.get_apps"), "network");
    assert.equal(sent.length, 1);
  }
});
