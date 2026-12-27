/* =============================================================================
   Solvronix Theme Studio — Runtime
   Applies resolved theme context, profile choices, layout flags, and safe
   administrator extensions throughout Frappe's single-page Desk lifecycle.
   ============================================================================= */
(function () {
  "use strict";

  /* Boot values provide a zero-request first paint; realtime refresh can replace
     these references later without reinstalling listeners. */
  var config = (window.frappe && frappe.boot && frappe.boot.st_theme_config) || {};
  var flags = (window.frappe && frappe.boot && frappe.boot.st_theme_flags) || {};
  var profiles = (window.frappe && frappe.boot && frappe.boot.st_theme_profiles) || [];
  var chartSchema = (window.frappe && frappe.boot && frappe.boot.st_chart_schema) || {};
  var scheduleTimer = null;
  function layoutOf(source) {
    return source && source.desk_layout === "Workspace" ? "Workspace" : "Standard";
  }
  var viewerLayout = layoutOf(config);
  var viewerSidebarLayout = config.sidebar_layout || null;

  /* The desk layout and the sidebar layout rebuild Frappe's navigation
     (top app bar, Icon Rail, dock, sidebar state), which only boots cleanly
     on a page load. A real change of either (profile switch, publish)
     reloads the page instead of patching the live Desk. Never inside a
     preview frame or on Theme Studio, and at most once per 10 s. */
  function needsReload(next) {
    if (!next) return false;
    var layoutChanged = layoutOf(next) !== viewerLayout;
    var sidebarChanged = !!next.sidebar_layout && !!viewerSidebarLayout &&
      next.sidebar_layout !== viewerSidebarLayout;
    return layoutChanged || sidebarChanged;
  }

  /* A form with unsaved changes, open or left in another tab of this Desk. */
  function hasUnsavedWork() {
    var docs = window.locals || {};
    return Object.keys(docs).some(function (doctype) {
      return Object.keys(docs[doctype] || {}).some(function (name) {
        var doc = docs[doctype][name];
        return !!(doc && doc.__unsaved && !doc.parenttype);
      });
    });
  }

  function reloadForLayout() {
    try {
      if (window.top !== window || window.__stPreviewDeskLayout) return false;
      if (String(window.location.pathname || "").indexOf("/theme-studio") !== -1) return false;
      var last = Number(window.sessionStorage.getItem("st-layout-reload") || 0);
      if (Date.now() - last < 10000) return false;
      window.sessionStorage.setItem("st-layout-reload", String(Date.now()));
    } catch (e) {
      return false;
    }
    window.location.reload();
    return true;
  }
  var appliedClassMappings = [];

  /* ── 1. ROUTE CONTEXT ─────────────────────────────────────────────────────
     Expose the current page/DocType/workspace as HTML attributes for scoped CSS. */
  /* Theme Studio previews its draft through <style id="st-studio-draft">
     and removes it in on_page_hide. If that hook is skipped (some routes
     leave the page without hiding it), the draft keeps painting the site
     palette over the viewer's own profile. Outside Studio it never belongs. */
  function clearStaleStudioDraft(route) {
    var inStudio = route.indexOf("theme-studio") !== -1 ||
      String(window.location && window.location.pathname || "").indexOf("/theme-studio") !== -1;
    if (inStudio) return;
    var draft = document.getElementById("st-studio-draft");
    if (draft && draft.parentNode) draft.parentNode.removeChild(draft);
  }

  function setRouteContext() {
    var route = [];
    try { route = frappe.get_route ? frappe.get_route() : []; } catch (e) {}
    if (!Array.isArray(route)) route = [];
    clearStaleStudioDraft(route);
    var html = document.documentElement;
    ["data-st-page", "data-st-doctype", "data-st-workspace"].forEach(function (name) {
      html.removeAttribute(name);
    });
    if (!route.length) return;
    var first = String(route[0] || "");
    if (first === "Form" || first === "List" || first === "Tree" || first === "Report") {
      if (route[1]) html.setAttribute("data-st-doctype", String(route[1]));
    } else if (first === "Workspaces" || first === "workspace") {
      if (route[1]) html.setAttribute("data-st-workspace", String(route[1]));
    } else {
      html.setAttribute("data-st-page", first);
      if (first === "home" && route[1]) html.setAttribute("data-st-workspace", String(route[1]));
    }
    applyClassMappings();
  }

  /* ── 2. ADMINISTRATOR CLASS MAPPINGS ──────────────────────────────────────
     Remove the previous mapping set before applying the newest resolved config. */
  function applyClassMappings() {
    appliedClassMappings.forEach(function (mapping) {
      try {
        document.querySelectorAll(mapping.selector).forEach(function (element) {
          element.classList.remove(mapping.class_name);
        });
      } catch (e) {}
    });
    appliedClassMappings = [];
    (config.class_mappings || []).forEach(function (mapping) {
      try {
        document.querySelectorAll(mapping.selector).forEach(function (element) {
          element.classList.add(mapping.class_name);
        });
        appliedClassMappings.push(mapping);
      } catch (e) {
        /* Invalid custom selectors fail soft. */
      }
    });
  }

  /* ── 3. LAYOUT PREFERENCES ────────────────────────────────────────────────
     Data attributes feed CSS variants; the sidebar needs a small behavior hook. */
  function applyLayoutPreferences() {
    document.documentElement.setAttribute(
      "data-st-density",
      String(config.density || "Comfortable").toLowerCase()
    );
    document.documentElement.setAttribute(
      "data-st-shortcuts",
      String(config.shortcut_style || "Soft").toLowerCase()
    );
    document.documentElement.setAttribute(
      "data-st-icons",
      String(config.module_icon_style || "Tinted").toLowerCase()
    );
    document.documentElement.setAttribute(
      "data-st-empty-state",
      String(config.empty_state_style || "Illustrated").toLowerCase()
    );

    /* Feature controls share the same runtime channel as visual preferences so
       publishing Theme Studio updates every open Desk session immediately. */
    var commandPaletteEnabled = config.enable_command_palette !== false;
    var smartHomeEnabled = config.enable_smart_home !== false;
    if (window.frappe && frappe.boot) {
      frappe.boot.enable_command_palette = commandPaletteEnabled ? 1 : 0;
      frappe.boot.enable_smart_home = smartHomeEnabled ? 1 : 0;
    }
    var searchTrigger = document.getElementById("st-tb-search");
    var smartHomeLink = document.getElementById("st-sh-link");
    if (searchTrigger) searchTrigger.hidden = !commandPaletteEnabled;
    if (smartHomeLink) smartHomeLink.hidden = !smartHomeEnabled;

    /* Desk layout: workspace_layout.js reads boot config, so keep it in step
       and tell it when the layout changed (Studio publish, profile switch). */
    /* Theme Studio's workspace preview frame shows the draft's layout,
       whatever the viewer's own profile says (set by theme_studio.js). */
    var deskLayout = window.__stPreviewDeskLayout || viewerLayout;
    if (window.frappe && frappe.boot) {
      var bootConfig = (frappe.boot.st_theme_config = frappe.boot.st_theme_config || {});
      var previousLayout = bootConfig.desk_layout === "Workspace" ? "Workspace" : "Standard";
      bootConfig.desk_layout = deskLayout;
      if (previousLayout !== deskLayout) {
        window.dispatchEvent(new CustomEvent("st-layout-change", { detail: { desk_layout: deskLayout } }));
      }
    }
    if (deskLayout === "Workspace") return;

    var sidebar = document.querySelector(".body-sidebar-container");
    if (sidebar && sidebar.dataset.stThemeMode !== config.sidebar_mode) {
      sidebar.classList.toggle("expanded", config.sidebar_mode === "Expanded");
      sidebar.dataset.stThemeMode = config.sidebar_mode || "Compact";
    }
    if (sidebar && config.sidebar_auto_collapse && !sidebar.__stAutoCollapseHandler) {
      sidebar.__stAutoCollapseHandler = function () {
        sidebar.classList.remove("expanded");
      };
      sidebar.dataset.stAutoCollapse = "1";
      sidebar.addEventListener("mouseleave", sidebar.__stAutoCollapseHandler);
    } else if (sidebar && !config.sidebar_auto_collapse && sidebar.__stAutoCollapseHandler) {
      sidebar.removeEventListener("mouseleave", sidebar.__stAutoCollapseHandler);
      delete sidebar.__stAutoCollapseHandler;
      delete sidebar.dataset.stAutoCollapse;
    }
  }

  /* ── 4. OPTIONAL PER-USER PROFILE SELECTOR ────────────────────────────────
     Install once inside the shared Appearance panel when site policy allows it. */
  function installUserThemeSelector() {
    if (!flags.allow_user_theme || flags.locked || !profiles.length) {
      /* An admin may lock the choice while this Desk is open. */
      var stale = document.querySelector(".st-theme-profile-row");
      if (stale) stale.remove();
      return;
    }
    var host = document.getElementById("st-op-appearance");
    if (!host || document.getElementById("st-user-theme-profile")) return;
    var row = document.createElement("div");
    row.className = "st-op-appearance-row st-theme-profile-row";
    row.innerHTML =
      '<span class="st-op-app-label">' + (frappe._ ? frappe._("Theme profile") : "Theme profile") + '</span>' +
      '<select id="st-user-theme-profile" class="form-control input-xs"></select>';
    var select = row.querySelector("select");
    select.innerHTML = '<option value="">' + (frappe._ ? frappe._("Site default") : "Site default") + "</option>" +
      profiles.map(function (profile) {
        return '<option value="' + frappe.utils.escape_html(profile.id) + '">' +
          frappe.utils.escape_html(profile.name) + "</option>";
      }).join("");
    select.value = (frappe.boot && frappe.boot.st_active_theme_profile) || "";
    select.addEventListener("change", function () {
      frappe.call({
        method: "solvronix_desk.theme_api.set_user_theme_profile",
        args: { profile_id: select.value },
        freeze: true,
        callback: function (response) {
          var runtime = response && response.message;
          applyRuntime(runtime);
          frappe.show_alert({ message: __("Theme profile applied"), indicator: "green" });
        }
      });
    });
    host.appendChild(row);
  }

  /* ── 5. TRUSTED CUSTOM JAVASCRIPT ─────────────────────────────────────────
     Executes once per page session and only when explicitly enabled by a manager. */
  function executeCustomJavaScript() {
    if (!config.enable_custom_js || !config.custom_js || window.__stCustomJsExecuted) return;
    window.__stCustomJsExecuted = true;
    try {
      /* System Manager-authored code. Deliberately opt-in and disabled by default. */
      new Function("frappe", "config", '"use strict";\n' + config.custom_js)(frappe, config);
    } catch (error) {
      if (window.console) console.error("Solvronix custom theme JavaScript failed", error);
    }
  }

  /* ── 6. ATOMIC RUNTIME REFRESH ────────────────────────────────────────────
     CSS, config, mode, mappings, selector, and schedule move as one state update. */
  function applyRuntime(runtime) {
    /* Reload before painting anything, so the old layout never flashes. */
    if (runtime && !runtime.preview && runtime.config && needsReload(runtime.config)) {
      /* Someone else published while this user has unsaved changes: keep the
         page as it is and say so; the new layout comes with the next reload. */
      if (runtime.remote && hasUnsavedWork()) {
        frappe.show_alert({ message: __("Your Desk has a new layout. Save your work and reload the page to see it."), indicator: "blue" }, 15);
        return;
      }
      if (reloadForLayout()) return;
    }
    if (!runtime) return;
    if (Object.prototype.hasOwnProperty.call(runtime, "css")) {
      if (window.stApplyThemeCss) window.stApplyThemeCss(runtime.css || "");
    }
    config = runtime.config || config;
    chartSchema = runtime.chart_schema || chartSchema;
    flags = runtime.flags || flags;
    profiles = runtime.profiles || profiles;
    var preferredMode = String(runtime.preferred_mode || "").toLowerCase();
    if (runtime.preview && preferredMode && window.stApplyThemeMode) {
      window.stApplyThemeMode(preferredMode);
    } else if (preferredMode && window.stApplyResolvedThemeMode) {
      window.stApplyResolvedThemeMode(preferredMode);
    } else if (preferredMode && window.stApplyDark) {
      window.stApplyDark(
        preferredMode === "dark" ||
        (preferredMode === "auto" && window.matchMedia &&
          window.matchMedia("(prefers-color-scheme: dark)").matches)
      );
    }
    /* Theme Studio previews push the site draft to the whole Desk; only a real
       runtime (boot, publish, profile switch) may change the viewer's layout.
       The Studio's own preview frame shows the draft layout. */
    if (!runtime.preview && runtime.config) {
      viewerLayout = layoutOf(runtime.config);
      if (runtime.config.sidebar_layout) viewerSidebarLayout = runtime.config.sidebar_layout;
    }
    applyLayoutPreferences();
    applyClassMappings();
    if (window.solvronixChartRuntime && typeof solvronixChartRuntime.setConfig === "function") {
      solvronixChartRuntime.setConfig(config, chartSchema);
    }
    installUserThemeSelector();
    if (!runtime.preview) executeCustomJavaScript();
    var selector = document.getElementById("st-user-theme-profile");
    if (selector && Object.prototype.hasOwnProperty.call(runtime, "active_profile")) {
      selector.value = runtime.active_profile || "";
    }
    if (Object.prototype.hasOwnProperty.call(runtime, "schedule")) {
      ensureScheduleTimer(runtime.schedule);
    }
  }

  /* Keep only one minute timer alive while schedule resolution is enabled. */
  function ensureScheduleTimer(schedule) {
    schedule = schedule || {};
    if (schedule.enabled && !scheduleTimer) {
      scheduleTimer = window.setInterval(refreshScheduledTheme, 60000);
    } else if (!schedule.enabled && scheduleTimer) {
      window.clearInterval(scheduleTimer);
      scheduleTimer = null;
    }
  }

  /* Server time and assignment rules remain authoritative for scheduled themes. */
  function refreshScheduledTheme() {
    frappe.call({
      method: "solvronix_desk.theme_api.get_resolved_theme_runtime",
      callback: function (response) {
        var runtime = response && response.message;
        applyRuntime(runtime && Object.assign({ remote: true }, runtime));
      }
    });
  }

  /* ── 7. BOOT / SPA OBSERVERS ──────────────────────────────────────────────
     Route and DOM observers reapply behavior when Frappe replaces page fragments. */
  function ready() {
    setRouteContext();
    window.addEventListener("st-theme-runtime-refresh", function (event) {
      applyRuntime(event.detail || {});
    });
    if (frappe.router && frappe.router.on) frappe.router.on("change", setRouteContext);
    var observer = new MutationObserver(function () {
      applyLayoutPreferences();
      applyClassMappings();
      installUserThemeSelector();
    });
    observer.observe(document.body, { childList: true, subtree: true });
    if (config && Object.keys(config).length) {
      applyLayoutPreferences();
      applyClassMappings();
      installUserThemeSelector();
      executeCustomJavaScript();
      ensureScheduleTimer((frappe.boot && frappe.boot.st_theme_schedule) || {});
    } else {
      refreshScheduledTheme();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", ready);
  } else {
    ready();
  }
}());
