const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const modulePath = path.join(__dirname, "..", "solvronix_desk", "public", "js", "sidebar.js");

function load({ expanded = false } = {}) {
  const native = {};
  const handlers = [];
  const classes = new Set();
  const tip = {
    style: {},
    classList: { add: (c) => classes.add(c), remove: (c) => classes.delete(c) },
  };
  const document = {
    body: { appendChild() {} },
    createElement: () => tip,
    querySelector: () => ({ classList: { contains: () => expanded } }),
    addEventListener: (name, fn) => (native[name] = native[name] || []).push(fn),
  };
  const $ = (target) => ({
    ready() {},
    data: (key) => target[key],
    on(events, selector, fn) {
      const handler = typeof selector === "function" ? selector : fn;
      events.split(" ").forEach((name) => handlers.push({ name, handler }));
      return this;
    },
  });
  const win = { document, $, setTimeout() {}, localStorage: { getItem: () => null, setItem() {} } };
  win.window = win;
  vm.runInNewContext(fs.readFileSync(modulePath, "utf8"), win);
  win.solvronix_desk.sidebar_enhance.init();
  const item = { querySelector: () => ({ textContent: " Travel Request " }) };
  return {
    tip,
    visible: () => classes.has("visible"),
    pointer: (name, pointerType) => (native[name] || []).forEach((fn) => fn({ pointerType })),
    fire: (name, event = { clientY: 100 }) =>
      handlers.filter((h) => h.name === name).forEach((h) => h.handler.call(item, event)),
    bootstrap(trigger) {
      let blocked = false;
      const target = { "bs.tooltip": { config: { trigger } } };
      this.fire("show.bs.tooltip", { target, preventDefault: () => (blocked = true) });
      return blocked;
    },
  };
}

test("a mouse shows the label of a collapsed sidebar item", () => {
  const page = load();
  page.pointer("pointerover", "mouse");
  page.fire("mouseenter");
  assert.equal(page.visible(), true);
  assert.equal(page.tip.textContent, "Travel Request");
  page.fire("mouseleave");
  assert.equal(page.visible(), false);
});

test("a tap never shows it, and a mouse used afterwards does", () => {
  const page = load();
  page.pointer("pointerover", "touch");
  page.pointer("pointerdown", "touch");
  page.fire("mouseenter");
  assert.equal(page.visible(), false);
  page.pointer("pointerover", "mouse");
  page.fire("mouseenter");
  assert.equal(page.visible(), true);
});

test("an expanded sidebar shows no label", () => {
  const page = load({ expanded: true });
  page.pointer("pointerover", "mouse");
  page.fire("mouseenter");
  assert.equal(page.visible(), false);
});

for (const name of ["pointerdown", "click", "scroll"]) {
  test(`${name} hides it without a mouseleave`, () => {
    const page = load();
    page.pointer("pointerover", "mouse");
    page.fire("mouseenter");
    page.pointer(name, "mouse");
    assert.equal(page.visible(), false);
  });
}

for (const name of ["page-change", "sidebar-expand"]) {
  test(`${name} hides it without a mouseleave`, () => {
    const page = load();
    page.pointer("pointerover", "mouse");
    page.fire("mouseenter");
    page.fire(name);
    assert.equal(page.visible(), false);
  });
}

test("Frappe's hover tooltips are blocked on touch only", () => {
  const page = load();
  page.pointer("pointerover", "mouse");
  assert.equal(page.bootstrap("hover focus"), false);
  page.pointer("pointerdown", "touch");
  assert.equal(page.bootstrap("hover focus"), true);
  assert.equal(page.bootstrap("hover"), true);
  assert.equal(page.bootstrap("click"), false);
  assert.equal(page.bootstrap("manual"), false);
});
