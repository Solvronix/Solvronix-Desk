"""Your names and logo on Frappe's /flow chat page (Frappe 16.60+).

/flow is its own page, not the Desk: the Desk boot, ``app_include_js`` and so
``display_names.js`` never run there, and Frappe writes "Flow" as fixed text in
the page title, the sidebar header and the logo. Like Frappe's own Flow launcher
(``frappe.flow.launcher.add_to_page``), an ``after_request`` hook adds a small
script to the page that applies the admin's App & module names, favicon and,
with "Hide Frappe links" on, the brand logo in place of Frappe's. With "Hide
installed apps" on (the default) the page's Apps menu lists only Desk.

Older Frappe has no /flow page, so the path check never matches and nothing runs.
"""

import json

import frappe

FLOW_ROOT = "flow"
SCRIPT = "/assets/solvronix_desk/js/flow_branding.js?v=3"


def is_flow_page(request, response):
    parts = (request.path or "").split("/")
    return (
        request.method == "GET"
        and response.status_code == 200
        and response.mimetype == "text/html"
        and len(parts) > 1
        and parts[1] == FLOW_ROOT
    )


def hide_apps(config):
    """On unless an administrator switched it off (an explicit 0/False, never a missing key)."""
    value = (config or {}).get("flow_hide_apps", True)
    return value not in (False, 0, "0", "false", "False")


def page_config(config):
    """What the page script needs; empty when there is nothing to change."""
    from solvronix_desk import display_names, theme_engine, white_label

    config = config or {}
    data = {
        "names": display_names.name_map(config),
        "hide_vendor_links": bool(white_label.enabled(config)),
        # /flow needs a login, so a /private/ logo loads there too
        "logo": theme_engine.clean_url(config.get("company_logo")) or "",
        "favicon": theme_engine.clean_url(config.get("favicon")) or "",
        "hide_apps": hide_apps(config),
    }
    if not (data["names"] or data["favicon"] or data["hide_apps"] or (data["hide_vendor_links"] and data["logo"])):
        return {}
    return data


def inject(html, data):
    head, body_end, tail = html.rpartition("</body>")
    if not body_end:
        return None
    payload = json.dumps(data).replace("</", "<\\/")
    # Not deferred: it must wrap fetch before Frappe's island module (deferred) asks for the apps
    script = '<script>window.st_flow_brand = {0};</script><script src="{1}"></script>'.format(payload, SCRIPT)
    return head + script + body_end + tail


def add_to_page(response, request):
    """after_request hook. Never breaks the page: on any problem it leaves it as Frappe sent it."""
    try:
        if not is_flow_page(request, response):
            return
        from solvronix_desk import theme_engine

        settings = frappe.get_cached_doc("Theme Settings")
        data = page_config(theme_engine.resolve_config(settings, frappe.session.user))
        if not data:
            return
        html = inject(response.get_data(as_text=True), data)
        if html is not None:
            response.set_data(html)
    except Exception:
        frappe.logger("solvronix_desk").exception("flow_branding: /flow left unbranded")
