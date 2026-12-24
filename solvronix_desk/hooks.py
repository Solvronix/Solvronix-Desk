# ── APP METADATA ───────────────────────────────────────────────────────────────
app_name = "solvronix_desk"
app_title = "Solvronix Desk"
app_publisher = "Solvronix"
app_description = "Professional white-label theme for Frappe/ERPNext"
app_email = "sales@solvronix.com"
app_license = "MIT"
app_color = "#E8610A"
app_icon = "octicon octicon-paintcan"
app_version = "3.5.1"

required_apps = []

# ── PUBLIC LOGIN ASSETS ────────────────────────────────────────────────────────
web_include_css = ["/assets/solvronix_desk/css/login.css?v=12"]
web_include_js = ["/assets/solvronix_desk/js/login_theme.js?v=9"]

# ── AUTHENTICATED DESK ASSETS ──────────────────────────────────────────────────
# Query versions are bumped whenever an asset changes to invalidate browser cache.
app_include_css = [
    "/assets/solvronix_desk/css/solvronix_desk.css?v=80",
    "/assets/solvronix_desk/css/sidebar.css?v=46",
    "/assets/solvronix_desk/css/command_palette.css?v=7",
    "/assets/solvronix_desk/css/smart_home.css?v=11",
    "/assets/solvronix_desk/css/progressive_forms.css?v=6",
    "/assets/solvronix_desk/css/notification_center.css?v=7",
    "/assets/solvronix_desk/css/polish.css?v=4",
    "/assets/solvronix_desk/css/dark_mode.css?v=22",
    "/assets/solvronix_desk/css/module_cards.css?v=5",
    "/assets/solvronix_desk/css/density.css?v=4",
    "/assets/solvronix_desk/css/theme_studio.css?v=28",
    "/assets/solvronix_desk/css/grid_row_slide_panel.css?v=2",
    "/assets/solvronix_desk/css/workspace_layout.css?v=13",
    "/assets/solvronix_desk/css/announcements.css?v=5",
    "/assets/solvronix_desk/css/activity_panel.css?v=1",
    "/assets/solvronix_desk/css/stat_buttons.css?v=3",
    "/assets/solvronix_desk/css/dashboard_filter.css?v=2",
    "/assets/solvronix_desk/css/invoice_tabs.css?v=1",
    "/assets/solvronix_desk/css/white_label.css?v=1",
]
app_include_js = [
    "/assets/solvronix_desk/js/frappe_compat.js?v=7",
    "/assets/solvronix_desk/js/display_names.js?v=1",
    "/assets/solvronix_desk/js/dark_mode.js?v=12",
    "/assets/solvronix_desk/js/personalization.js?v=1",
    "/assets/solvronix_desk/js/solvronix_desk.js?v=79",
    "/assets/solvronix_desk/js/sidebar.js?v=3",
    "/assets/solvronix_desk/js/command_palette.js?v=11",
    "/assets/solvronix_desk/js/progressive_forms.js?v=5",
    "/assets/solvronix_desk/js/notification_center.js?v=6",
    "/assets/solvronix_desk/js/module_cards.js?v=14",
    "/assets/solvronix_desk/js/theme_runtime.js?v=13",
    "/assets/solvronix_desk/js/chart_runtime.js?v=6",
    "/assets/solvronix_desk/js/grid_row_slide_panel.js?v=1",
    "/assets/solvronix_desk/js/workspace_layout.js?v=11",
    "/assets/solvronix_desk/js/announcements.js?v=3",
    "/assets/solvronix_desk/js/activity_panel.js?v=1",
    "/assets/solvronix_desk/js/stat_buttons.js?v=2",
    "/assets/solvronix_desk/js/dashboard_filter.js?v=2",
    "/assets/solvronix_desk/js/quick_entry_extras.js?v=1",
    "/assets/solvronix_desk/js/invoice_tabs.js?v=1",
    "/assets/solvronix_desk/js/white_label.js?v=2",
]

# ── BOOT / INSTALL / DOCUMENT LIFECYCLE HOOKS ──────────────────────────────────
boot_session = "solvronix_desk.boot.add_boot_data"

after_install = "solvronix_desk.setup.after_install"
after_migrate = "solvronix_desk.setup.after_migrate"

# Your names and logo on Frappe's /flow chat page (Frappe 16.60+): see flow_branding.py
after_request = ["solvronix_desk.flow_branding.add_to_page"]

# Notification read state: see solvronix_desk/notifications.py
override_whitelisted_methods = {
    "frappe.desk.doctype.notification_log.notification_log.get_notification_logs": "solvronix_desk.notifications.get_notification_logs",
}

doc_events = {
    "Theme Settings": {
        "on_update": "solvronix_desk.events.theme_settings_on_update",
    },
    "Company": {
        "after_insert": "solvronix_desk.events.company_after_insert",
    },
}
