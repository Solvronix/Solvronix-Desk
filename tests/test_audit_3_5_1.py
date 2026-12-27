"""Regressions found by the 3.5.1 browser audit."""
import pathlib
import re
import unittest

APP = pathlib.Path(__file__).resolve().parents[1] / "solvronix_desk"


def read(path):
    return (APP / path).read_text(encoding="utf-8")


class AuditTest(unittest.TestCase):
    def test_split_login_shows_errors_on_every_v16(self):
        html = read("templates/login/split_login.html")
        self.assertIn('<span class="es-alert__title">', html)  # 16.50+
        self.assertIn("!login.show_error_banner", html)  # 16.0 - 16.25
        self.assertEqual(html.count('{{ banner("error") }}'), 3)  # sign in, forgot, email link
        self.assertIn('es-button sl-btn-primary" data-variant="solid"', html)

    def test_forgot_password_button_works_on_old_v16(self):
        # login.js only disables and enables it from 16.26 on; before, nothing would enable it.
        html = read("templates/login/split_login.html")
        button = html.split("btn-forgot", 1)[1].split(">", 1)[0]
        self.assertNotIn("disabled", button)

    def test_language_search_knows_english_names(self):
        source = read("public/js/solvronix_desk.js")
        self.assertIn('new Intl.DisplayNames(["en"], { type: "language" })', source)
        self.assertIn("englishName(l.code).toLowerCase()", source)

    def test_custom_variables_cannot_close_the_style_tag(self):
        source = read("theme_engine.py")
        self.assertIn("clean[name] = clean_css(css_value, 500)", source)
        self.assertNotIn('.replace("</style"', source)

    def test_unknown_chart_id_is_a_message_not_a_server_error(self):
        body = read("theme_api.py").split("def get_chart_preview", 1)[1].split("\ndef ", 1)[0]
        self.assertIn("except chart_config.ChartConfigError", body)

    def test_theme_change_reaches_every_open_desk(self):
        source = read("events.py")
        self.assertNotIn("room=", source.split("publish_realtime(", 1)[1].split("after_commit", 1)[0])

    def test_layout_change_never_reloads_over_unsaved_work(self):
        js = read("public/js/theme_runtime.js")
        self.assertLess(js.index("runtime.remote && hasUnsavedWork()"), js.index("if (reloadForLayout()) return;"))
        self.assertIn("runtime.remote = true", read("public/js/solvronix_desk.js"))

    def test_event_text_is_escaped(self):
        js = read("public/js/notification_center.js")
        self.assertIn("esc(ev.subject)", js)
        self.assertNotIn('(ev.subject || "")', js)

    def test_my_todos_counts_only_the_viewer(self):
        js = read("solvronix_desk/page/smart_home/smart_home.js")
        self.assertIn('filters: { status: "Open", allocated_to: this.user }', js)

    def test_full_height_pages_leave_room_for_the_top_bar(self):
        css = read("public/css/solvronix_desk.css")
        block = css.split("FULL-HEIGHT PAGES UNDER THE TOP BAR", 1)[1].split("Page buttons share", 1)[0]
        self.assertIn("max-height: calc(100dvh", block)
        self.assertNotRegex(block, r"(?<!max-)height: calc")

    def test_custom_css_cannot_close_its_style_element(self):
        source = read("theme_engine.py")
        body = source.split("def clean_css", 1)[1].split("\ndef ", 1)[0]
        scope = {"re": re}
        exec("def clean_css" + body, scope)
        for text in ("</style>", "<</style/style>", "<<</STYLE/style/style>"):
            self.assertNotIn("</style", scope["clean_css"](text, 500).lower())

    def test_arabic_covers_the_login_page(self):
        import csv
        with open(APP / "translations" / "ar.csv", encoding="utf-8", newline="") as handle:
            rows = {row[0]: row[1] for row in csv.reader(handle) if row}
        for text in ("Welcome back", "Sign in", "Forgot password?", "Back to sign in"):
            self.assertTrue(rows.get(text))
        for source, target in rows.items():
            self.assertEqual(sorted(re.findall(r"\{\w+\}", source)), sorted(re.findall(r"\{\w+\}", target)), source)


if __name__ == "__main__":
    unittest.main()
