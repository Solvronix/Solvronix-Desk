"""Your own names for apps and modules, wherever the Desk shows them.

An administrator lists pairs in Theme Studio ("ERPNext" -> "Acme ERP", "Accounting" -> "Finance").
Nothing is renamed in the database: app names, module names, DocTypes, routes and permissions
stay as they are, so updates and links keep working.

How the names reach the screen:

* Frappe shows most app and module names through ``__()``, which looks them up in
  ``frappe._messages`` (filled from ``bootinfo["__messages"]``). ``apply_to_boot`` adds the pairs
  there, so the sidebar header, app switcher, apps screen, workspace titles and browser-tab
  titles change without touching Frappe's code.
* A few places print the raw label: the dock rows and app slot read ``app_data[].app_title`` and
  ``module_sidebars[*].label``. Those two are display-only (routes use the shell keys and app
  names), so ``apply_to_boot`` rewrites them in the boot payload.
* ``bootinfo.st_display_names`` carries the map to ``public/js/display_names.js``, which also
  covers translated sessions and Solvronix Desk's own navigation.

``desktop_icons`` labels are left alone: they are record names that link icons to their app.
"""

MAX_ROWS = 60
MAX_LENGTH = 140


def enabled(config):
    """On unless an administrator switched it off (an explicit 0/False, never a missing key)."""
    value = (config or {}).get("display_names_enabled", True)
    return value not in (False, 0, "0", "false", "False")


def clean_map(rows):
    """Untrusted rows -> list of {"original", "name"}: trimmed, unique, no markup, capped."""
    if isinstance(rows, dict):
        rows = [{"original": key, "name": value} for key, value in rows.items()]
    clean, seen = [], set()
    for row in rows if isinstance(rows, list) else []:
        if not isinstance(row, dict):
            continue
        original = " ".join(str(row.get("original") or "").split())[:MAX_LENGTH]
        name = " ".join(str(row.get("name") or "").split())[:MAX_LENGTH]
        if not original or not name or original == name or original in seen:
            continue
        if any(char in original + name for char in "<>"):
            continue
        seen.add(original)
        clean.append({"original": original, "name": name})
        if len(clean) >= MAX_ROWS:
            break
    return clean


def name_map(config):
    """{original: name} for the boot payload, empty when the feature is off."""
    if not enabled(config):
        return {}
    return {row["original"]: row["name"] for row in clean_map((config or {}).get("display_names"))}


def apply_to_boot(bootinfo, config):
    """Put the admin's names into the boot payload; a no-op with no rows or with the switch off."""
    names = name_map(config)
    bootinfo["st_display_names"] = names
    if not names:
        return

    messages = bootinfo.get("__messages")
    if not isinstance(messages, dict):
        messages = {}
    messages.update(names)
    bootinfo["__messages"] = messages

    for app in bootinfo.get("app_data") or []:
        if isinstance(app, dict) and app.get("app_title") in names:
            app["app_title"] = names[app["app_title"]]

    sidebars = bootinfo.get("module_sidebars")
    if isinstance(sidebars, dict):
        for sidebar in sidebars.values():
            if isinstance(sidebar, dict) and sidebar.get("label") in names:
                sidebar["label"] = names[sidebar["label"]]
