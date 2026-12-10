"""3.4.0/3.4.1: /flow branding (3.4.1: hide installed apps), the Navigation & menus site switches, list right column, setup card.

No Frappe needed: frappe is stubbed, and the browser-side parts are checked as source.
"""

from pathlib import Path
import ast
import importlib
import json
import re
import sys
import types
import unittest


ROOT = Path(__file__).resolve().parents[1]
APP = ROOT / "solvronix_desk"


def load_flow_branding():
    """flow_branding with a stub frappe; its helpers (display_names, theme_engine, white_label) are real."""
    fake = types.SimpleNamespace(
        throw=lambda message: (_ for _ in ()).throw(ValueError(message)),
        logger=lambda name: types.SimpleNamespace(exception=lambda *a, **k: None),
    )
    previous = sys.modules.get("frappe")
    ours = lambda name: name == "solvronix_desk" or name.startswith("solvronix_desk.")
    saved = {name: module for name, module in sys.modules.items() if ours(name)}
    sys.modules["frappe"] = fake
    sys.path.insert(0, str(ROOT))
    try:
        for name in saved:
            sys.modules.pop(name)
        module = importlib.import_module("solvronix_desk.flow_branding")
        importlib.import_module("solvronix_desk.theme_engine")
        return module, fake
    finally:
        # leave sys.modules as found, so other test files get their own stubs
        for name in [n for n in sys.modules if ours(n)]:
            sys.modules.pop(name)
        sys.modules.update(saved)
        sys.path.remove(str(ROOT))
        if previous is None:
            sys.modules.pop("frappe", None)
        else:
            sys.modules["frappe"] = previous


class Request:
    def __init__(self, path, method="GET"):
        self.path, self.method = path, method


class Response:
    def __init__(self, html, status=200, mimetype="text/html"):
        self.html, self.status_code, self.mimetype = html, status, mimetype

    def get_data(self, as_text=False):
        return self.html

    def set_data(self, value):
        self.html = value


PAGE = "<html><head><title>Flow</title></head><body><div id=app></div></body></html>"


class FlowBrandingTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.fb, cls.fake = load_flow_branding()

    def test_only_the_flow_page_is_touched(self):
        page = Response(PAGE)
        self.assertTrue(self.fb.is_flow_page(Request("/flow"), page))
        self.assertTrue(self.fb.is_flow_page(Request("/flow/session/abc"), page))
        for request, response in (
            (Request("/flowers"), page),
            (Request("/desk/flow"), page),
            (Request("/"), page),
            (Request("/flow", method="POST"), page),
            (Request("/flow"), Response(PAGE, status=404)),
            (Request("/flow"), Response("{}", mimetype="application/json")),
        ):
            self.assertFalse(self.fb.is_flow_page(request, response), request.path)

    def test_config_is_empty_when_nothing_would_change(self):
        off = {"hide_vendor_links": 0, "flow_hide_apps": 0}
        self.assertEqual(self.fb.page_config(off), {})
        self.assertEqual(self.fb.page_config(dict(off, display_names_enabled=0, display_names=[{"original": "Flow", "name": "Ava"}])), {})

    def test_installed_apps_are_hidden_unless_switched_off(self):
        """3.4.1: on by default, so the script runs for it alone; only an explicit false turns it off."""
        self.assertTrue(self.fb.hide_apps({}))
        self.assertTrue(self.fb.hide_apps(None))
        data = self.fb.page_config({"hide_vendor_links": 0})
        self.assertEqual(data["hide_apps"], True)
        self.assertEqual(data["names"], {})
        for off in (False, 0, "0", "false"):
            self.assertFalse(self.fb.hide_apps({"flow_hide_apps": off}), off)
        self.assertFalse(self.fb.page_config({"flow_hide_apps": False, "favicon": "/files/f.png"})["hide_apps"])

    def test_script_loads_before_the_island_module(self):
        """Not deferred: fetch must be wrapped before Flow's island asks for the apps."""
        html = self.fb.inject(PAGE, {"hide_apps": True})
        self.assertIn('<script src="{0}"></script>'.format(self.fb.SCRIPT), html)
        self.assertNotIn("defer", html)
        self.assertIn("flow_branding.js?v=3", self.fb.SCRIPT)

    def test_config_carries_names_and_logo(self):
        data = self.fb.page_config({
            "display_names": [{"original": "Flow", "name": "Ava"}, {"original": "ERPNext", "name": "Acme ERP"}],
            "company_logo": "/private/files/logo.png",
            "favicon": "javascript:alert(1)",
        })
        self.assertEqual(data["names"], {"Flow": "Ava", "ERPNext": "Acme ERP"})
        self.assertTrue(data["hide_vendor_links"])
        self.assertEqual(data["logo"], "/private/files/logo.png")
        self.assertEqual(data["favicon"], "")

    def test_inject_adds_script_before_body_end_and_escapes(self):
        html = self.fb.inject(PAGE, {"names": {"Flow": "</script><b>"}})
        self.assertIn('<script>window.st_flow_brand = {"names": {"Flow": "<\\/script><b>"}};</script>', html)
        self.assertIn(self.fb.SCRIPT, html)
        self.assertTrue(html.endswith("</body></html>"))
        self.assertIsNone(self.fb.inject("<p>no body</p>", {"names": {}}))

    def test_a_failure_leaves_the_page_as_frappe_sent_it(self):
        self.fake.get_cached_doc = lambda doctype: (_ for _ in ()).throw(RuntimeError("no Theme Settings"))
        previous = sys.modules.get("frappe")
        sys.modules["frappe"] = self.fake
        try:
            response = Response(PAGE)
            self.fb.add_to_page(response, Request("/flow"))
            self.assertEqual(response.html, PAGE)
        finally:
            if previous is None:
                sys.modules.pop("frappe", None)
            else:
                sys.modules["frappe"] = previous

    def test_hook_and_script_are_wired(self):
        hooks = (APP / "hooks.py").read_text(encoding="utf-8")
        self.assertIn('after_request = ["solvronix_desk.flow_branding.add_to_page"]', hooks)
        js = (APP / "public" / "js" / "flow_branding.js").read_text(encoding="utf-8")
        self.assertIn("window.st_flow_brand", js)
        self.assertIn("MutationObserver", js)
        # whole labels only: a chat message containing the word is never rewritten
        self.assertIn("label && Object.prototype.hasOwnProperty.call(names, label)", js)


class SitePolicyTest(unittest.TestCase):
    """A user's or role's theme profile never changes the site's rules (3.4.0 fix)."""

    @classmethod
    def setUpClass(cls):
        fake = types.SimpleNamespace(throw=lambda message: (_ for _ in ()).throw(ValueError(message)))
        previous = sys.modules.get("frappe")
        ours = lambda name: name == "solvronix_desk" or name.startswith("solvronix_desk.")
        saved = {name: module for name, module in sys.modules.items() if ours(name)}
        sys.modules["frappe"] = fake
        sys.path.insert(0, str(ROOT))
        try:
            for name in saved:
                sys.modules.pop(name)
            cls.engine = importlib.import_module("solvronix_desk.theme_engine")
        finally:
            for name in [n for n in sys.modules if ours(n)]:
                sys.modules.pop(name)
            sys.modules.update(saved)
            sys.path.remove(str(ROOT))
            if previous is None:
                sys.modules.pop("frappe", None)
            else:
                sys.modules["frappe"] = previous

    def test_profile_keeps_site_names_and_vendor_setting(self):
        engine = self.engine
        site = dict(engine.DEFAULT_CONFIG, display_names=[{"original": "ERPNext", "name": "Acme ERP"}],
                    hide_vendor_links=False, help_url="https://help.example.com", progressive_forms=True)
        profile = dict(engine.DEFAULT_CONFIG, brand_color="#123456")
        resolved = engine.resolve_profile_config(engine.sanitize_config(site, validate_contrast=False), profile)
        self.assertEqual(resolved["display_names"], [{"original": "ERPNext", "name": "Acme ERP"}])
        self.assertFalse(resolved["hide_vendor_links"])
        self.assertEqual(resolved["help_url"], "https://help.example.com")
        self.assertTrue(resolved["progressive_forms"])
        self.assertEqual(resolved["brand_color"], "#123456")  # the look still comes from the profile

    def test_js_and_python_lists_match(self):
        studio = (APP / "solvronix_desk" / "page" / "theme_studio" / "theme_studio.js").read_text(encoding="utf-8")
        block = studio[studio.index("solvronix_desk.SITE_POLICY_FIELDS = ["):]
        block = block[:block.index("];")]
        self.assertEqual(tuple(re.findall(r'"([a-z_]+)"', block)), self.engine.SITE_POLICY_FIELDS)
        for field in self.engine.SITE_POLICY_FIELDS:
            self.assertIn(field, self.engine.DEFAULT_CONFIG)


class SiteSwitchEndpointTest(unittest.TestCase):
    def setUp(self):
        self.source = (APP / "theme_api.py").read_text(encoding="utf-8")
        tree = ast.parse(self.source)
        self.fn = next(n for n in ast.walk(tree) if isinstance(n, ast.FunctionDef) and n.name == "save_site_switch")

    def test_signature_post_only_and_manager_only(self):
        self.assertEqual([a.arg for a in self.fn.args.args], ["name", "value"])
        decorator = ast.unparse(self.fn.decorator_list[0])
        self.assertEqual(decorator, "frappe.whitelist(methods=['POST'])")
        first = ast.unparse(self.fn.body[0])
        self.assertEqual(first, "manager_only()")

    def test_only_known_switches(self):
        self.assertIn('SITE_SWITCHES = ("show_announcements", "grouped_finance_menus", "show_erpnext_crm")', self.source)
        body = ast.unparse(self.fn)
        self.assertIn("if name not in SITE_SWITCHES:", body)
        # assignments and the click-to-save path share one implementation
        self.assertIn("_apply_site_switch(name, flag_data[name])", self.source)


class ListAndSetupCardTest(unittest.TestCase):
    def setUp(self):
        self.css = (APP / "public" / "css" / "solvronix_desk.css").read_text(encoding="utf-8")
        self.js = (APP / "public" / "js" / "solvronix_desk.js").read_text(encoding="utf-8")

    def test_light_list_right_column_matches_the_row(self):
        self.assertIn('html:not([data-theme="dark"]) .list-row .level-right {\n  background-color: var(--st-list-row-bg);', self.css)
        self.assertIn('html:not([data-theme="dark"]) .list-row:hover .level-right {\n  background-color: var(--st-list-row-hover);', self.css)

    def test_setup_card_only_on_home_and_workspaces(self):
        self.assertIn('return !first || first === "smart-home" || first === "Workspaces";', self.js)
        self.assertIn("if (!isSetupGuideRoute()) {", self.js)

    def test_setup_card_is_one_line_on_phones(self):
        phone = self.css[self.css.index("@media (max-width: 767.98px)"):]
        self.assertIn("#st-setup-guide .st-sg-compact {\n    display: block;", phone)
        self.assertIn("#st-setup-guide .st-sg-compact { display: none; }", self.css)

    def test_section_label_rule_only_hits_the_header(self):
        # Frappe nests a section's links inside its container; a descendant
        # selector capitalised every link under a section on Frappe 16.0.
        for name in ("sidebar.css", "dark_mode.css"):
            css = (APP / "public" / "css" / name).read_text(encoding="utf-8")
            self.assertNotIn("section-item .item-anchor .sidebar-item-label", css, name)
            self.assertIn(".section-break > .sidebar-item-label", css, name)

    def test_new_css_has_no_hex_colours(self):
        studio = (APP / "public" / "css" / "theme_studio.css").read_text(encoding="utf-8")
        block = studio[studio.index("/* ── Navigation & menus"):]
        self.assertIsNone(re.search(r"#[0-9a-fA-F]{3,8}\b", block))


if __name__ == "__main__":
    unittest.main()
