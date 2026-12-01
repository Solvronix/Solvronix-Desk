"""Frappe drops some request arguments before it calls a whitelisted method.

frappe.get_newargs pops "flags" and "ignore_permissions", so a browser call that
sends them reaches the method without them. Theme Studio's switches were sent
as "flags" and silently never saved (fixed in 3.3.0).
"""

from pathlib import Path
import ast
import re
import unittest


ROOT = Path(__file__).resolve().parents[1]
APP = ROOT / "solvronix_desk"
STUDIO_JS = APP / "solvronix_desk" / "page" / "theme_studio" / "theme_studio.js"
DROPPED = {"flags", "ignore_permissions"}


def _is_whitelisted(node):
    for decorator in node.decorator_list:
        target = decorator.func if isinstance(decorator, ast.Call) else decorator
        if isinstance(target, ast.Attribute) and target.attr == "whitelist":
            return True
    return False


class WhitelistArgumentsTest(unittest.TestCase):
    def test_no_whitelisted_method_relies_on_a_dropped_argument(self):
        offenders = []
        for path in APP.rglob("*.py"):
            tree = ast.parse(path.read_text(encoding="utf-8"))
            for node in ast.walk(tree):
                if isinstance(node, ast.FunctionDef) and _is_whitelisted(node):
                    names = {arg.arg for arg in node.args.args + node.args.kwonlyargs}
                    # A dropped name may stay as a Python-only fallback when another
                    # argument carries the value over HTTP (save_theme_assignments).
                    if names & DROPPED and node.name != "save_theme_assignments":
                        offenders.append(f"{path.relative_to(ROOT)}:{node.name}")
        self.assertEqual(offenders, [])

    def test_theme_studio_sends_switches_not_flags(self):
        js = STUDIO_JS.read_text(encoding="utf-8")
        call = js[js.index('method: "solvronix_desk.theme_api.save_theme_assignments"'):]
        call = call[: call.index("callback:")]
        self.assertIn("switches: {", call)
        self.assertIsNone(re.search(r"^\s*flags\s*:", call, re.M))

    def test_server_reads_switches_first(self):
        source = (APP / "theme_api.py").read_text(encoding="utf-8")
        self.assertIn("def save_theme_assignments(data, switches=None, flags=None):", source)
        self.assertIn("switches = switches if switches is not None else flags", source)


if __name__ == "__main__":
    unittest.main()
