"""Grouped finance menus: the split loses nothing and the records are well formed."""

from pathlib import Path
import importlib.util
import json
import re
import unittest


ROOT = Path(__file__).resolve().parents[1]
SPEC = importlib.util.spec_from_file_location("menu_layouts", ROOT / "solvronix_desk" / "menu_layouts.py")
ML = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(ML)

STOCK = ROOT.parents[1] / "apps" / "erpnext" / "erpnext" / "accounts" / "sidebar" / "accounts" / "accounts.json"


def stock_items():
    return json.loads(STOCK.read_text(encoding="utf-8"))["items"]


class ShellDataTest(unittest.TestCase):
    def test_five_shells_with_unique_routable_names(self):
        names = ML.shell_names()
        self.assertEqual(names, ["Invoicing", "Banking", "Taxes", "Budget", "Accounts Setup"])
        self.assertEqual(len(set(names)), len(names))
        for name in names:
            self.assertFalse(set(name) & set("/?#%\\"), name)

    def test_every_shell_has_an_icon_and_no_duplicate_links(self):
        for shell in ML.SHELLS:
            self.assertTrue(shell["icon"], shell["name"])
            seen = set()
            for item in shell["items"]:
                if item["type"] != "Link":
                    continue
                ident = (item["link_type"], item["link_to"], item.get("filters"))
                self.assertNotIn(ident, seen, (shell["name"], item["label"]))
                seen.add(ident)

    def test_invoicing_has_sales_and_purchase_sections_with_credit_and_debit_notes(self):
        items = {s["name"]: s["items"] for s in ML.SHELLS}["Invoicing"]
        sections = [i["label"] for i in items if i["type"] == "Section Break"]
        self.assertEqual(sections, ["Sales", "Purchase"])
        notes = {i["label"]: i for i in items if i["label"] in ("Credit Note", "Debit Note")}
        self.assertEqual(json.loads(notes["Credit Note"]["filters"]), [["Sales Invoice", "is_return", "=", 1]])
        self.assertEqual(notes["Debit Note"]["link_to"], "Purchase Invoice")


@unittest.skipUnless(STOCK.exists(), "ERPNext source not on this bench")
class AgainstStockAccountsMenuTest(unittest.TestCase):
    def test_nothing_in_the_stock_menu_is_lost(self):
        self.assertEqual(ML.moved_item_coverage(stock_items()), [])

    def test_hidden_rows_are_only_the_moved_sections_and_invoice_links(self):
        rows = ML.hide_rows(stock_items())
        self.assertTrue(rows)
        labels = {r["label"] for r in rows}
        for kept in ("Home", "Dashboard", "Chart of Accounts", "Journal Entry", "General Ledger", "Payment Entry"):
            self.assertNotIn(kept, labels)
        for moved in ("Sales Invoice", "Purchase Invoice", "Bank Account", "Budget", "Company", "Currency Exchange"):
            self.assertIn(moved, labels)
        for row in rows:
            self.assertEqual(row["hidden"], 1)
            self.assertEqual(row["added"], 0)
            if row["type"] == "Section Break":
                self.assertEqual(len(row["key"]), 10)

    def test_every_new_link_target_still_exists_in_a_stock_menu_or_is_named_here(self):
        # links not in the stock Accounts menu are checked against ERPNext's own doctype/report folders
        erpnext = ROOT.parents[1] / "apps" / "erpnext" / "erpnext"
        stock = {(i.get("link_type"), i.get("link_to")) for i in stock_items() if i["type"] == "Link"}
        slug = lambda n: n.lower().replace(" ", "_")
        for shell in ML.SHELLS:
            for item in shell["items"]:
                if item["type"] != "Link" or (item["link_type"], item["link_to"]) in stock:
                    continue
                if item["link_type"] == "Workspace":
                    continue
                kind = "doctype" if item["link_type"] == "DocType" else "report"
                found = list(erpnext.glob("**/%s/%s/%s.json" % (kind, slug(item["link_to"]), slug(item["link_to"]))))
                self.assertTrue(found, (shell["name"], item["label"], item["link_to"]))


class DockLayerTest(unittest.TestCase):
    BASE = [
        {"link_type": "Sidebar", "link_to": "Setup"},
        {"link_type": "Sidebar", "link_to": "Accounts"},
        {"link_type": "Sidebar", "link_to": "Selling"},
    ]

    def test_new_modules_follow_accounts_and_base_order_is_kept(self):
        rows = ML.dock_rows(self.BASE)
        order = [r["link_to"] for r in rows]
        self.assertEqual(order, ["Setup", "Accounts", "Invoicing", "Banking", "Taxes", "Budget", "Accounts Setup", "Selling"])

    def test_added_rows_have_icon_and_title_and_references_are_not_added(self):
        for row in ML.dock_rows(self.BASE):
            if row["link_to"] in ML.shell_names():
                self.assertEqual(row["added"], 1)
                self.assertTrue(row["icon"] and row["title"])
            else:
                self.assertEqual(row["added"], 0)

    def test_without_an_accounts_row_the_modules_go_at_the_end(self):
        rows = ML.dock_rows([{"link_type": "Sidebar", "link_to": "Setup"}])
        self.assertEqual([r["link_to"] for r in rows][-5:], ML.shell_names())


class CrmDockTest(unittest.TestCase):
    BASE = [
        {"link_type": "Sidebar", "link_to": "Accounts", "hidden": 0},
        {"link_type": "Sidebar", "link_to": "CRM", "hidden": 1},
        {"link_type": "Sidebar", "link_to": "Support", "hidden": 1},
    ]

    def hidden(self, rows):
        return {r["link_to"]: r["hidden"] for r in rows if not r.get("added")}

    def test_reference_rows_keep_the_base_hidden_flags(self):
        self.assertEqual(self.hidden(ML.reference_rows(self.BASE)), {"Accounts": 0, "CRM": 1, "Support": 1})
        self.assertEqual(self.hidden(ML.dock_rows(self.BASE)), {"Accounts": 0, "CRM": 1, "Support": 1})

    def test_switch_only_unhides_crm(self):
        self.assertEqual(self.hidden(ML.reference_rows(self.BASE, show_crm=True)), {"Accounts": 0, "CRM": 0, "Support": 1})
        self.assertEqual(self.hidden(ML.dock_rows(self.BASE, show_crm=True)), {"Accounts": 0, "CRM": 0, "Support": 1})

    def test_crm_row_detection(self):
        self.assertTrue(ML.has_crm_row(self.BASE))
        self.assertFalse(ML.has_crm_row([{"link_type": "Workspace", "link_to": "CRM"}]))
        self.assertFalse(ML.has_crm_row([]))

    def test_shipped_erpnext_dock_hides_crm_today(self):
        shipped = ROOT.parents[1] / "apps" / "erpnext" / "erpnext" / "dock" / "erpnext" / "erpnext.json"
        if not shipped.exists():
            self.skipTest("ERPNext not on this bench")
        rows = json.loads(shipped.read_text(encoding="utf-8"))["items"]
        self.assertTrue(ML.has_crm_row(rows))
        self.assertEqual(self.hidden(ML.reference_rows(rows, show_crm=True))["CRM"], 0)

    def test_studio_flag_and_install_wiring(self):
        api = (ROOT / "solvronix_desk" / "theme_api.py").read_text(encoding="utf-8")
        self.assertIn('"show_erpnext_crm": menu_layouts.crm_shown()', api)
        self.assertIn("menu_layouts.set_crm_shown(wanted)", api)
        setup = (ROOT / "solvronix_desk" / "setup.py").read_text(encoding="utf-8")
        self.assertIn("menu_layouts.install_defaults()", setup)
        self.assertIn("menu_layouts.finish_pending_defaults()", setup)
        layouts = (ROOT / "solvronix_desk" / "menu_layouts.py").read_text(encoding="utf-8")
        body = layouts[layouts.index("def install_defaults"):]
        self.assertLess(body.index("apply_if_possible()"), body.index("show_crm_if_possible()"))


class WiringTest(unittest.TestCase):
    def test_studio_flag_is_saved_and_reported(self):
        api = (ROOT / "solvronix_desk" / "theme_api.py").read_text(encoding="utf-8")
        self.assertIn("menu_layouts.set_layout(", api)
        self.assertIn('"grouped_finance_menus": menu_layouts.current_layout()', api)
        studio = (ROOT / "solvronix_desk" / "solvronix_desk" / "page" / "theme_studio" / "theme_studio.js").read_text(encoding="utf-8")
        self.assertIn('["grouped_finance_menus", "Grouped finance menus", "site-switch"', studio)
        self.assertIn('["show_erpnext_crm", "Show ERPNext CRM in navigation", "site-switch"', studio)
        setup = (ROOT / "solvronix_desk" / "setup.py").read_text(encoding="utf-8")
        self.assertIn("menu_layouts.install_defaults()", setup)


class OldFrappeTest(unittest.TestCase):
    """Frappe 16.0 - 16.49 has no Sidebar, Custom Sidebar or Dock doctype."""

    class Thrown(Exception):
        pass

    def fake_frappe(self, doctypes):
        test = self

        class DB:
            def exists(self, doctype, name=None):
                if doctype == "DocType":
                    return name in doctypes
                raise AssertionError("queried a table this Frappe does not have: " + doctype)

        class Defaults:
            values = {}

            def get_global_default(self, key):
                return self.values.get(key)

            def set_global_default(self, key, value):
                self.values[key] = value

            def clear_default(self, key):
                self.values.pop(key, None)

        class Frappe:
            db = DB()
            defaults = Defaults()
            logged = []

            def only_for(self, role):
                pass

            def throw(self, message, title=None):
                raise test.Thrown(message)

            def log_error(self, *args, **kwargs):
                self.logged.append(args)

        return Frappe()

    def run_with(self, doctypes, fn, *args):
        fake = self.fake_frappe(doctypes)
        original = ML._frappe
        ML._frappe = lambda: fake
        try:
            return fn(*args), fake
        finally:
            ML._frappe = original

    def test_install_on_old_frappe_waits_then_applies_once_on_16_50(self):
        calls = []
        saved = ML.apply_if_possible, ML.show_crm_if_possible
        ML.apply_if_possible = lambda: calls.append("grouped")
        ML.show_crm_if_possible = lambda: calls.append("crm")
        try:
            fake = self.fake_frappe(set())
            fake.defaults.values = {}
            original = ML._frappe
            ML._frappe = lambda: fake
            try:
                self.assertFalse(ML.install_defaults())
                self.assertEqual(calls, [])
                self.assertEqual(fake.defaults.values.get(ML.PENDING_KEY), "1")
                self.assertFalse(ML.finish_pending_defaults())  # still old Frappe
                self.assertEqual(calls, [])
                fake.db.exists = lambda doctype, name=None: doctype == "DocType" and name in {"Sidebar", "Custom Sidebar", "Dock"}
                self.assertTrue(ML.finish_pending_defaults())  # Frappe upgraded to 16.50+
                self.assertEqual(calls, ["grouped", "crm"])
                self.assertIsNone(fake.defaults.values.get(ML.PENDING_KEY))
                self.assertFalse(ML.finish_pending_defaults())  # only once
                self.assertEqual(calls, ["grouped", "crm"])
            finally:
                ML._frappe = original
        finally:
            ML.apply_if_possible, ML.show_crm_if_possible = saved

    def test_crm_default_is_not_set_on_old_frappe(self):
        result, fake = self.run_with(set(), ML.show_crm_if_possible)
        self.assertFalse(result)
        self.assertIsNone(fake.defaults.values.get(ML.CRM_SHOW_KEY))

    def test_supported_needs_all_three_doctypes(self):
        self.assertFalse(self.run_with(set(), ML.supported)[0])
        self.assertFalse(self.run_with({"Sidebar", "Dock"}, ML.supported)[0])
        self.assertTrue(self.run_with({"Sidebar", "Custom Sidebar", "Dock"}, ML.supported)[0])

    def test_install_skips_quietly(self):
        result, fake = self.run_with(set(), ML.apply_if_possible)
        self.assertFalse(result)
        self.assertEqual(fake.logged, [])

    def test_switching_on_explains_the_needed_version(self):
        for fn, args in ((ML.apply, ()), (ML.set_crm_shown, (True,))):
            with self.assertRaises(self.Thrown) as raised:
                self.run_with(set(), fn, *args)
            self.assertIn("16.50", str(raised.exception))

    def test_studio_locks_both_switches(self):
        api = (ROOT / "solvronix_desk" / "theme_api.py").read_text(encoding="utf-8")
        self.assertIn('"navigation_switches_supported": menu_layouts.supported()', api)
        studio = (ROOT / "solvronix_desk" / "solvronix_desk" / "page" / "theme_studio" / "theme_studio.js").read_text(encoding="utf-8")
        self.assertIn("flags.navigation_switches_supported === false", studio)
        # both menu switches carry the "needs the 16.50 dock" marker; announcements does not
        self.assertEqual(len(re.findall(r'"site-switch",\n[^\n]*, true\]', studio)), 2)


if __name__ == "__main__":
    unittest.main()
