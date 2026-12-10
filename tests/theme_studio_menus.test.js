/* Theme Studio → Navigation & menus, section help and the assignment pick-lists (3.4.0). */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const pagePath = path.join(__dirname, "..", "solvronix_desk", "solvronix_desk", "page", "theme_studio", "theme_studio.js");

function load(search) {
  const context = {
    console,
    URL,
    URLSearchParams,
    document: { documentElement: { getAttribute: () => "light" } },
    frappe: { pages: { "theme-studio": {} }, provide() {}, ui: { make_app_page() {} } },
    solvronix_desk: {},
    window: { location: { search: search || "", href: "https://desk.example/desk/theme-studio" + (search || "") } },
    __: (value) => value,
    $: () => ({}),
  };
  vm.createContext(context);
  vm.runInContext(fs.readFileSync(pagePath, "utf8"), context, { filename: pagePath });
  const studio = Object.create(context.solvronix_desk.ThemeStudio.prototype);
  return { ns: context.solvronix_desk, studio };
}

test("Navigation & menus sits after Navbar & sidebar with the three site switches", () => {
  const { ns } = load();
  const ids = ns.theme_studio_sections.map((section) => section.id);
  assert.equal(ids[ids.indexOf("navigation") + 1], "menus");
  const menus = ns.theme_studio_sections.find((section) => section.id === "menus");
  const switches = menus.controls.filter((control) => control[2] === "site-switch").map((control) => control[0]);
  assert.deepEqual([...switches], ["grouped_finance_menus", "show_erpnext_crm", "show_announcements"]);
  menus.controls.filter((control) => control[2] === "site-switch").forEach((control) => assert.ok(control[3], control[0]));
  const indexes = ns.theme_studio_sections.map((section) => section.index);
  assert.deepEqual(indexes, indexes.map((_, i) => String(i + 1).padStart(2, "0")));
});

test("moved controls appear once, in Navigation & menus", () => {
  const { ns } = load();
  ["display_names_enabled", "display_names", "progressive_forms"].forEach((key) => {
    const homes = ns.theme_studio_sections.filter((section) => section.controls.some((control) => control[0] === key));
    assert.deepEqual([...homes.map((section) => section.id)], ["menus"], key);
  });
});

test("every section has short help text", () => {
  const { ns } = load();
  ns.theme_studio_sections.forEach((section) => {
    assert.ok(section.help && section.help.length > 30 && section.help.length < 400, section.id);
  });
});

test("Reset section leaves site switches and headings alone", () => {
  const { studio } = load();
  assert.deepEqual([...studio._section_keys("menus")], ["display_names_enabled", "display_names", "progressive_forms", "flow_hide_apps"]);
});

test("menu switches lock before Frappe 16.50; announcements never do", () => {
  const { ns, studio } = load();
  const menus = ns.theme_studio_sections.find((section) => section.id === "menus");
  const byKey = Object.fromEntries(menus.controls.map((control) => [control[0], control]));
  studio.state = { flags: { navigation_switches_supported: false, grouped_finance_menus: false } };
  assert.match(studio._site_switch_html(byKey.grouped_finance_menus), /is-locked[\s\S]*disabled[\s\S]*16\.50/);
  studio.state.flags.show_erpnext_crm = true;
  assert.doesNotMatch(studio._site_switch_html(byKey.show_erpnext_crm), / checked/, "a locked switch shows as off");
  assert.match(studio._site_switch_html(byKey.show_erpnext_crm), / disabled/);
  const announcements = studio._site_switch_html(byKey.show_announcements);
  assert.doesNotMatch(announcements, /disabled|is-locked/);
  assert.match(announcements, / checked/, "announcements default to on");
  studio.state = { flags: { navigation_switches_supported: true, grouped_finance_menus: true } };
  const grouped = studio._site_switch_html(byKey.grouped_finance_menus);
  assert.match(grouped, / checked/);
  assert.doesNotMatch(grouped, /disabled/);
});

test("?section= opens a known section only", () => {
  assert.equal(load("?section=menus").studio._requested_section(), "menus");
  assert.equal(load("?section=nope").studio._requested_section(), "");
  assert.equal(load("").studio._requested_section(), "");
});

test("assignment pick-lists round-trip the stored maps", () => {
  const { ns } = load();
  const map = { "b@x.com": "builtin-dark", "a@x.com": "builtin-frappe" };
  const rows = ns.assignment_map_to_rows(map);
  assert.deepEqual(JSON.parse(JSON.stringify(rows)), [
    { target: "a@x.com", profile: "builtin-frappe" },
    { target: "b@x.com", profile: "builtin-dark" },
  ]);
  assert.deepEqual(JSON.parse(JSON.stringify(ns.assignment_rows_to_map(rows))), { map, duplicate: "" });
  const messy = ns.assignment_rows_to_map([
    { target: " a@x.com ", profile: "p1" }, { target: "", profile: "p2" }, { target: "c", profile: "" },
    { target: "a@x.com", profile: "p3" }, null,
  ]);
  assert.equal(messy.duplicate, "a@x.com");
  assert.deepEqual(Object.keys(messy.map), ["a@x.com"]);
  assert.deepEqual(JSON.parse(JSON.stringify(ns.assignment_rows_to_map(undefined))), { map: {}, duplicate: "" });
});

test("the assignments dialog has pick-lists and no JSON boxes or menu switches", () => {
  const source = fs.readFileSync(pagePath, "utf8");
  const dialog = source.slice(source.indexOf("\tshow_assignments() {"), source.indexOf("\t_assignment_table("));
  assert.match(dialog, /_assignment_table\("users"/);
  assert.match(dialog, /_assignment_table\("roles"/);
  assert.match(dialog, /_assignment_table\("companies"/);
  assert.doesNotMatch(dialog, /fieldtype: "Code"/);
  assert.doesNotMatch(dialog, /grouped_finance_menus|show_erpnext_crm|show_announcements/);
});

test("a check control's optional note says what it changes (3.4.1)", () => {
  const { ns, studio } = load();
  const menus = ns.theme_studio_sections.find((section) => section.id === "menus");
  const control = menus.controls.find((item) => item[0] === "flow_hide_apps");
  assert.equal(control[2], "check");
  studio.config = { flow_hide_apps: true, progressive_forms: false };
  const html = studio._render_control(control);
  assert.match(html, /data-setting="flow_hide_apps"/);
  assert.match(html, /class="sts-switch-note">The assistant page's Apps menu/);
  assert.doesNotMatch(studio._render_control(["progressive_forms", "Collapse", "check"]), /sts-switch-note/);
});
