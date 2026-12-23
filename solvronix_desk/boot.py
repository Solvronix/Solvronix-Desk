import frappe


def add_boot_data(bootinfo):
    """Populate all Solvronix first-paint data in Frappe's shared boot payload."""

    # ── 1. ROUTING ─────────────────────────────────────────────────────────────
    try:
        if frappe.db.get_single_value("Theme Settings", "enable_smart_home"):
            bootinfo.home_page = "smart-home"
        elif bootinfo.get("home_page") == "desktop" and frappe.db.get_single_value(
            "Theme Settings", "theme_enabled"
        ):
            # Frappe's own fallback home (bare /desk, Flow's Desk link, the
            # phone Home tab) is its unthemed app screen; use the themed one.
            # A home page set by the site admin is never replaced.
            bootinfo.home_page = "all-apps"
    except Exception:
        frappe.log_error("solvronix_desk: boot home_page check failed")
        pass

    # ── 2. RESOLVED THEME / BRANDING ───────────────────────────────────────────
    # Boot transport avoids extra API calls and visible first-paint theme shifts.
    try:
        s = frappe.get_single("Theme Settings")
        from solvronix_desk import chart_config, theme_engine
        config = theme_engine.resolve_config(s, frappe.session.user)
        bootinfo.st_brand  = config["brand_color"]
        bootinfo.st_accent = config["accent_color"]
        bootinfo.st_dark_mode_default = int(s.dark_mode_default or 0)

        # ── 3. PERSONALIZATION DEFAULTS ─────────────────────────────────────────
        # Per-user localStorage overrides still win client-side.
        theme_mode = config.get("preferred_mode") or getattr(s, "default_theme_mode", None) or ""
        if not theme_mode:
            # legacy fallback: old "Start in Dark Mode" checkbox
            theme_mode = "Dark" if s.dark_mode_default else "Light"
        bootinfo.st_theme_mode_default = theme_mode.lower()          # light | dark | auto
        bootinfo.st_density_default    = (config.get("density") or getattr(s, "default_density", None) or "Comfortable").lower()
        from solvronix_desk.api import FONT_SIZE_CSS
        bootinfo.st_font_size_default  = f'{config.get("base_font_px", 14)}px'
        bootinfo.st_branding = {
            "company_name": config.get("app_title") or s.company_name or "",
            "logo":         config.get("company_logo") or s.logo or "",
            "favicon":      config.get("favicon") or s.favicon or "",
            "tagline":      config.get("tagline") or "",
        }
        bootinfo.st_theme_config = config
        # Help menu without the vendor's sites, plus the site's own docs/support links
        try:
            from solvronix_desk import white_label
            white_label.apply_to_boot(bootinfo, config)
        except Exception:
            frappe.log_error("solvronix_desk: white label boot failed")
        # The admin's own app and module names ("ERPNext" -> "Acme ERP")
        try:
            from solvronix_desk import display_names
            display_names.apply_to_boot(bootinfo, config)
        except Exception:
            frappe.log_error("solvronix_desk: display names boot failed")
        bootinfo.st_progressive_forms = int(bool(config.get("progressive_forms")))
        bootinfo.st_chart_schema = chart_config.load_schema()
        bootinfo.st_theme_profiles = [
            {"id": p["id"], "name": p["name"], "builtin": p["builtin"]}
            for p in theme_engine.profiles(s)
        ]
        bootinfo.st_theme_flags = {
            "enabled": int(getattr(s, "theme_enabled", 1)),
            "allow_user_theme": int(getattr(s, "allow_user_theme", 1)),
            "locked": int(getattr(s, "theme_lock", 0)),
        }
        bootinfo.st_theme_schedule = theme_engine.schedule(s)
        active_profile = theme_engine.resolved_profile(s, frappe.session.user)
        bootinfo.st_active_theme_profile = active_profile["id"] if active_profile else ""
        # The viewer's own profile (personal choice, user/role/company rule or
        # schedule) when it differs from the site theme; Theme Studio then keeps
        # it on the Desk around the editor instead of painting the site draft.
        site_profile = str(getattr(s, "active_profile", "") or "")
        bootinfo.st_viewer_own_profile = (
            active_profile["id"] if active_profile and active_profile["id"] != site_profile else ""
        )
        # Feature announcements ("New in 3.0: Workspace Classic"); fail soft so
        # a bad state never costs the Desk its theme.
        try:
            from solvronix_desk import announcements
            bootinfo.st_announcements = announcements.pending_for(frappe.session.user, s)
        except Exception:
            frappe.log_error("solvronix_desk: announcements boot failed")
            bootinfo.st_announcements = []
        # ── 4. INSTALL-SCOPED SETUP GUIDE KEY ───────────────────────────────────
        # First 10 chars of creation timestamp.
        # Changes on every fresh install, so the localStorage dismiss key
        # becomes invalid after reinstall and the setup guide shows again.
        creation = frappe.db.get_single_value("Theme Settings", "creation") or ""
        bootinfo.st_install_key = str(creation)[:10].replace("-", "")
        # Feature flags must preserve an explicit zero; ``or 1`` would silently
        # re-enable a feature that an administrator switched off in Theme Studio.
        bootinfo.enable_command_palette = int(getattr(s, "enable_command_palette", 1))
        bootinfo.enable_smart_home = int(getattr(s, "enable_smart_home", 1))
    except Exception:
        # Fail soft: Desk must remain usable even if settings are mid-migration.
        frappe.log_error("solvronix_desk: boot data failed")
        bootinfo.st_brand  = "#1B3F7E"
        bootinfo.st_accent = "#F57C00"
        bootinfo.st_dark_mode_default = 0
        bootinfo.st_theme_mode_default = "light"
        bootinfo.st_density_default = "comfortable"
        bootinfo.st_font_size_default = "100%"
        bootinfo.st_branding = {}
        bootinfo.st_install_key = "v1"
        bootinfo.st_theme_config = {}
        bootinfo.st_chart_schema = {"version": 1, "groups": {}}
        bootinfo.st_theme_profiles = []
        bootinfo.st_theme_flags = {"enabled": 1, "allow_user_theme": 0, "locked": 1}
        bootinfo.st_theme_schedule = {"enabled": False}
        bootinfo.enable_command_palette = 1
        bootinfo.enable_smart_home = 1
        bootinfo.st_active_theme_profile = ""
        bootinfo.st_viewer_own_profile = ""
        bootinfo.st_display_names = {}
        bootinfo.st_progressive_forms = 0
