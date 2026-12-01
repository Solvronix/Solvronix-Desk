"""App & module display names: clean rows, boot payload rewrite, nothing else touched."""

from pathlib import Path
import importlib.util
import unittest

ROOT = Path(__file__).resolve().parents[1]
SPEC = importlib.util.spec_from_file_location("display_names", ROOT / "solvronix_desk" / "display_names.py")
DN = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(DN)


def boot():
    return {
        "__messages": {"Stock": "Lager"},
        "app_data": [{"app_name": "erpnext", "app_title": "ERPNext"}, {"app_name": "hrms", "app_title": "Frappe HR"}],
        "module_sidebars": {"Accounting": {"label": "Accounting", "name": "Accounting"}, "Stock": {"label": "Stock"}},
        "desktop_icons": [{"label": "ERPNext", "app": "erpnext"}],
    }


class CleanMapTest(unittest.TestCase):
    def test_rows_are_trimmed_unique_and_meaningful(self):
        rows = DN.clean_map([
            {"original": "  ERPNext ", "name": " Acme   ERP "},
            {"original": "ERPNext", "name": "Second"},
            {"original": "Stock", "name": "Stock"},
            {"original": "", "name": "x"},
            {"original": "Selling", "name": ""},
            "not a row",
            {"original": "<b>x</b>", "name": "y"},
            {"original": "Buying", "name": "<script>"},
        ])
        self.assertEqual(rows, [{"original": "ERPNext", "name": "Acme ERP"}])

    def test_limits_and_dict_input(self):
        rows = DN.clean_map([{"original": "A%d" % i, "name": "B%d" % i} for i in range(100)])
        self.assertEqual(len(rows), DN.MAX_ROWS)
        long = DN.clean_map([{"original": "x" * 500, "name": "y" * 500}])[0]
        self.assertEqual(len(long["original"]), DN.MAX_LENGTH)
        self.assertEqual(DN.clean_map({"ERPNext": "Acme"}), [{"original": "ERPNext", "name": "Acme"}])
        self.assertEqual(DN.clean_map(None), [])
        self.assertEqual(DN.clean_map("text"), [])


class BootTest(unittest.TestCase):
    CONFIG = {"display_names": [{"original": "ERPNext", "name": "Acme ERP"}, {"original": "Accounting", "name": "Finance"}]}

    def test_names_reach_messages_app_titles_and_sidebar_labels(self):
        info = boot()
        DN.apply_to_boot(info, self.CONFIG)
        self.assertEqual(info["st_display_names"], {"ERPNext": "Acme ERP", "Accounting": "Finance"})
        self.assertEqual(info["__messages"], {"Stock": "Lager", "ERPNext": "Acme ERP", "Accounting": "Finance"})
        self.assertEqual(info["app_data"][0]["app_title"], "Acme ERP")
        self.assertEqual(info["app_data"][1]["app_title"], "Frappe HR")
        self.assertEqual(info["module_sidebars"]["Accounting"]["label"], "Finance")
        self.assertEqual(info["module_sidebars"]["Accounting"]["name"], "Accounting")
        self.assertIn("Accounting", info["module_sidebars"])  # the shell key is a route, never renamed

    def test_desktop_icons_and_app_names_are_never_touched(self):
        info = boot()
        DN.apply_to_boot(info, self.CONFIG)
        self.assertEqual(info["desktop_icons"], [{"label": "ERPNext", "app": "erpnext"}])
        self.assertEqual(info["app_data"][0]["app_name"], "erpnext")

    def test_switched_off_or_empty_is_a_no_op(self):
        for config in ({**self.CONFIG, "display_names_enabled": False}, {}, None):
            info = boot()
            DN.apply_to_boot(info, config)
            self.assertEqual(info["st_display_names"], {})
            expected = boot()
            expected["st_display_names"] = {}
            self.assertEqual(info, expected)

    def test_older_frappe_without_sidebars_or_messages(self):
        info = {"app_data": None}
        DN.apply_to_boot(info, self.CONFIG)
        self.assertEqual(info["__messages"], {"ERPNext": "Acme ERP", "Accounting": "Finance"})

    def test_config_registry_and_boot_wiring(self):
        engine = (ROOT / "solvronix_desk" / "theme_engine.py").read_text(encoding="utf-8")
        self.assertIn('"display_names_enabled": True', engine)
        self.assertIn('"display_names": []', engine)
        self.assertIn('display_names.clean_map(raw.get("display_names"', engine)
        boot_src = (ROOT / "solvronix_desk" / "boot.py").read_text(encoding="utf-8")
        self.assertIn("display_names.apply_to_boot(bootinfo, config)", boot_src)
        hooks = (ROOT / "solvronix_desk" / "hooks.py").read_text(encoding="utf-8")
        self.assertLess(hooks.index("display_names.js?v=1"), hooks.index("solvronix_desk.js?v="))


if __name__ == "__main__":
    unittest.main()
