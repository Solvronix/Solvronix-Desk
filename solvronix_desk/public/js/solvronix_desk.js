/* =============================================================================
   Solvronix Desk — Desk JavaScript
   Solvronix design system — original visual language for Frappe Desk
   Loaded on every Frappe desk page via app_include_js in hooks.py
   ============================================================================= */

/* ── INSTANT THEME APPLY (synchronous, before DOMContentLoaded) ──────────────
   Reads cached CSS from localStorage and injects it immediately so the page
   never shows Frappe's default blue colors, even on the very first render.
   The cache is populated/updated by injectDynamicTheme() after the API call.
   ─────────────────────────────────────────────────────────────────────────── */
(function () {
  window.stApplyThemeCss = function (css) {
    if (typeof css !== "string") return null;
    var elements = Array.prototype.slice.call(
      document.querySelectorAll('style[id="st-dynamic-theme"]')
    );
    var element = elements.shift() || document.createElement("style");
    element.id = "st-dynamic-theme";
    element.textContent = css;
    if (!element.parentNode) document.head.appendChild(element);
    elements.forEach(function (duplicate) { duplicate.remove(); });
    try { localStorage.setItem("st_theme_css", css); } catch (e) {}
    return element;
  };

  /* Keep a fixed-position dropdown inside the viewport. Call after it is
     shown and positioned: on phones a button near the right edge would push
     a 210px+ menu off screen. */
  window.stClampToViewport = function (el, gutter) {
    if (!el || !el.getBoundingClientRect) return;
    var g = gutter == null ? 8 : gutter;
    var vw = document.documentElement.clientWidth || window.innerWidth;
    if (el.offsetWidth > vw - g * 2) el.style.width = (vw - g * 2) + "px";
    var r = el.getBoundingClientRect();
    if (r.right > vw - g || r.left < g) {
      var left = Math.min(Math.max(r.left, g), vw - g - r.width);
      el.style.left = Math.max(g, left) + "px";
      el.style.right = "auto";
    }
  };

  try {
    var cached = localStorage.getItem("st_theme_css");
    var serverTheme = document.getElementById("st-dynamic-theme");
    if (!serverTheme && cached) {
      window.stApplyThemeCss(cached);
    } else if (serverTheme) {
      /* Server-rendered CSS is newer and authoritative. Never append a
         duplicate cached style after it, because the stale copy wins. */
      window.stApplyThemeCss(serverTheme.textContent || "");
    }
  } catch (e) {}
}());

(function () {
  "use strict";

  var ST = (window.solvronix_desk = window.solvronix_desk || {});
  /* display_names.js normally loads first; keep names unchanged without it. */
  if (typeof ST.displayName !== "function") ST.displayName = function (value) { return value; };

  /* workspace-list labels: start
     Rows of the workspace lists (All Options, module switcher). They show the
     admin's display name; links and grouping keep the original one, and
     data-search holds both so either name finds the row. */
  function escName(value) {
    return frappe.utils.escape_html(String(value == null ? "" : value));
  }

  /* What the user reads: the admin's name, else the translated title. */
  function shownName(original) {
    var name = ST.displayName(original == null ? "" : original);
    return String(window.__ && name ? __(name) : name);
  }

  function searchNames(original) {
    var name = String(original == null ? "" : original);
    var shown = shownName(name);
    return (shown === name ? name : shown + "\n" + name).toLowerCase();
  }
  /* also used by the app cards (module_cards.js) and the command palette */
  ST.shownName = shownName;
  ST.searchNames = searchNames;

  function moduleItemHtml(title, route) {
    return '<a class="st-module-item" href="/desk/' + escName(route) + '">' +
      '<span class="st-module-dot"></span>' +
      "<span>" + escName(shownName(title || route)) + "</span>" +
    "</a>";
  }

  function optionItemHtml(title, route) {
    return '<a class="st-op-item" href="/desk/' + escName(route) + '" data-title="' + escName(title) +
      '" data-search="' + escName(searchNames(title)) + '">' +
      '<span class="st-op-dot"></span>' +
      escName(shownName(title)) +
    "</a>";
  }

  function optionHeadHtml(name) {
    return '<div class="st-op-section-head">' +
      "<span>" + escName(shownName(name)) + "</span>" +
      '<span class="st-op-toggle">&#9660;</span>' +
    "</div>";
  }
  /* workspace-list labels: end */
  var COLLAPSE_KEY = "st_sidebar_collapsed";
  var FULL_WIDTH_KEY = "container_fullwidth";

  function isFullWidthEnabled() {
    try {
      return JSON.parse(localStorage.getItem(FULL_WIDTH_KEY) || "false") === true;
    } catch (e) {
      return false;
    }
  }

  function applyFullWidth(enabled) {
    var isEnabled = enabled === true;
    document.body.classList.toggle("full-width", isEnabled);
    try {
      localStorage.setItem(FULL_WIDTH_KEY, JSON.stringify(isEnabled));
    } catch (e) {}
    $(document.body).trigger("toggleFullWidth");
    return isEnabled;
  }

  function toggleFullWidth() {
    /* Keep the same storage key and body class as Frappe/ERPNext. */
    if (frappe.ui && frappe.ui.toolbar &&
        typeof frappe.ui.toolbar.toggle_full_width === "function") {
      frappe.ui.toolbar.toggle_full_width();
      return isFullWidthEnabled();
    }
    return applyFullWidth(!isFullWidthEnabled());
  }

  ST.isFullWidthEnabled = isFullWidthEnabled;
  ST.applyFullWidth = applyFullWidth;
  ST.toggleFullWidth = toggleFullWidth;

  /* ────────────────────────────────────────────────────────────────────────────
     1. DYNAMIC CSS FROM THEME SETTINGS
  ──────────────────────────────────────────────────────────────────────────── */
  function injectDynamicTheme() {
    frappe.call({
      method: "solvronix_desk.api.get_theme_css",
      callback: function (r) {
        if (!r.message) return;
        var css = r.message;
        window.stApplyThemeCss(css);
      },
    });
  }

  /* ────────────────────────────────────────────────────────────────────────────
     2. BRANDING — logo / favicon / title
  ──────────────────────────────────────────────────────────────────────────── */
  function injectBranding() {
    /* Use boot data — zero API call, instant, no layout shift from async delay */
    var b = (frappe.boot && frappe.boot.st_branding) || {};
    ST._branding = b;

    if (b.logo) {
      var $img = $(".navbar-brand img, .app-logo");
      if ($img.length) {
        $img.attr("src", b.logo);
      } else {
        $(".navbar-brand").prepend(
          '<img src="' + b.logo + '" height="30" style="margin-right:6px;vertical-align:middle;" alt="logo">'
        );
      }
    }

    if (b.favicon) {
      var $fav = $('link[rel="shortcut icon"], link[rel="icon"]');
      if ($fav.length) {
        $fav.attr("href", b.favicon);
      } else {
        $("head").append('<link rel="shortcut icon" href="' + b.favicon + '">');
      }
    }

    if (b.company_name) {
      ST._company_name = b.company_name;
      setupTitleUpdate();
    }

    /* Try immediately — sidebar may already exist on SPA navigation */
    injectSidebarBrandingHeader();
  }

  /* ────────────────────────────────────────────────────────────────────────────
     2b. SIDEBAR COMPANY HEADER — replaces Frappe's .sidebar-header
  ──────────────────────────────────────────────────────────────────────────── */
  function injectSidebarBrandingHeader() {
    /* Already injected */
    if (document.getElementById("st-company-header")) return;

    var sidebar = document.querySelector(".body-sidebar");
    if (!sidebar) return;           /* sidebar not rendered yet — sidebarReady() will retry */

    var b = ST._branding;
    if (!b) return;                 /* branding not fetched yet — injectBranding() will retry */

    /* Text-only by design: the logo icon already has its own dedicated,
       permanent home in the Icon Rail's brand tile (.st-rail-brand) at the
       far-left edge — showing it a second time here, next to the company
       name, duplicated it. This header is the company NAME only, nothing
       else, regardless of layout. */
    if (!b.company_name) return;    /* Nothing set → show nothing */

    var html = '<div id="st-company-header">' +
      '<span class="st-company-name">' + frappe.utils.escape_html(b.company_name) + '</span>' +
      '</div>';

    /* First thing in the sidebar, level with the Icon Rail's brand tile.
       Frappe 16.50+ puts a (usually empty) .standard-items-band above the
       items list; going after it pushed the header ~16px down. */
    var top = sidebar.querySelector(":scope > .standard-items-band") ||
      sidebar.querySelector(".body-sidebar-top");
    if (top) {
      top.insertAdjacentHTML("beforebegin", html);
    } else {
      sidebar.insertAdjacentHTML("afterbegin", html);
    }
  }

  /* ────────────────────────────────────────────────────────────────────────────
     3. BROWSER TAB TITLE
  ──────────────────────────────────────────────────────────────────────────── */
  function setupTitleUpdate() {
    if (typeof frappe.after_ajax !== "function") return;
    frappe.after_ajax(function () {
      if (!ST._company_name) return;
      var parts = document.title.split(" — ");
      var pageTitle = parts[parts.length - 1];
      document.title = ST._company_name + " — " + pageTitle;
    });
  }

  /* ────────────────────────────────────────────────────────────────────────────
     4. SIDEBAR COLLAPSE TOGGLE
  ──────────────────────────────────────────────────────────────────────────── */
  function injectSidebarCollapseToggle() {
    /* Frappe v16 handles sidebar collapse natively. */
  }

  /* ────────────────────────────────────────────────────────────────────────────
     4b. ICON RAIL — opt-in second sidebar column (Theme Studio: Sidebar Layout)
     Frappe's own frappe.ui.Sidebar still renders the workspace list column;
     this only adds a slim, always-visible app-icon rail beside it and swaps
     the list via normal frappe.set_route() routing — no second list renderer.
  ──────────────────────────────────────────────────────────────────────────── */
  function railEnabled() {
    var cfg = frappe.boot && frappe.boot.st_theme_config;
    return !!(cfg && cfg.sidebar_layout === "Icon Rail" && cfg.desk_layout !== "Workspace");
  }

  function removeIconRail() {
    document.body.classList.remove("st-sidebar-layout-rail");
    var el = document.getElementById("st-icon-rail");
    if (el && el.parentNode) el.parentNode.removeChild(el);
  }

  /* frappe.ui.Sidebar.setup() stamps data-title on .body-sidebar with the
     resolved workspace title (frappe/public/js/frappe/ui/sidebar/sidebar.js) —
     reading the DOM attribute avoids depending on the frappe.app.sidebar
     instance directly and matches this file's existing DOM-read approach
     (see patchNativeSidebar). */
  function activeSidebarTitle() {
    var $sidebar = $(".body-sidebar").first();
    return $sidebar.length ? String($sidebar.attr("data-title") || "").trim().toLowerCase() : "";
  }

  function syncRailHighlight() {
    var $rail = $("#st-icon-rail");
    if (!$rail.length) return;
    /* Smart Home / Today's View is a cross-app dashboard, not a real
       Workspace — Frappe's own sidebar has nothing to resolve for it and
       keeps showing whichever workspace's list was last active (e.g. the
       "Home" workspace's own Dashboard/Stock Entry/etc. items), which made
       the rail misleadingly highlight that workspace's app as if Today's
       View belonged to it. Show no active app here instead. */
    var route = frappe.get_route ? frappe.get_route() : [];
    var onSmartHome = route && route[0] === "smart-home";
    var activeApp = onSmartHome ? "" : railActiveApp($rail);
    $rail.find(".st-rail-app").each(function () {
      var appKey = String($(this).attr("data-app") || "");
      $(this).toggleClass("st-rail-active", !!appKey && appKey === activeApp);
    });
    renderRailModules($rail, activeApp);
  }

  /* Frappe 16.50+ knows which app owns the sidebar on screen; older Frappe
     only exposes the sidebar title, which is mapped back to an app through
     the workspace list the rail was built from. */
  function railActiveApp($rail) {
    var compat = ST.compat;
    var app = compat && compat.hasDock ? compat.currentApp() : null;
    if (app && $rail.find('.st-rail-app[data-app="' + app.app_name + '"]').length) {
      return app.app_name;
    }
    var titleToApp = ST._railTitleToApp || {};
    return titleToApp[activeSidebarTitle()] || "";
  }

  /* Frappe 16.50 moved module switching into its Dock. With the Icon Rail on,
     that Dock is switched off (frappe_compat.js) and the active app's modules
     are listed under its rail icon instead, using the Dock's own data, order
     and routing — so admin/user dock arrangements still apply. */
  function renderRailModules($rail, activeApp) {
    var compat = ST.compat;
    var $existing = $rail.find(".st-rail-modules");
    if (!compat || !compat.hasDock || !activeApp) {
      $existing.remove();
      $rail.removeData("st-modules-sig");
      return;
    }

    var app = compat.currentApp();
    var entries = app && app.app_name === activeApp ? compat.moduleEntries(app) : [];
    entries = entries.filter(function (entry) { return entry && entry.label; });
    if (entries.length < 2) {
      $existing.remove();
      $rail.removeData("st-modules-sig");
      return;
    }

    /* One navigation fires several refreshes; redraw only when something shown changed. */
    var sig = JSON.stringify([activeApp, entries.map(function (entry) {
      return [compat.entryKey(entry), entry.label, entry.icon, compat.isActiveEntry(entry)];
    })]);
    if ($existing.length && $rail.data("st-modules-sig") === sig) return;
    $rail.data("st-modules-sig", sig);
    $existing.remove();

    var $list = $('<div class="st-rail-modules" role="group"></div>')
      .attr("aria-label", __("Modules"));
    entries.forEach(function (entry) {
      var active = compat.isActiveEntry(entry);
      var $btn = $('<button type="button" class="st-rail-module"></button>')
        .toggleClass("st-rail-module-active", active)
        .attr({ title: ST.displayName(entry.label), "aria-label": ST.displayName(entry.label) })
        .append($('<span class="st-rail-module-icon"></span>').html(compat.entryIcon(entry)))
        .append($('<span class="st-rail-module-label st-rail-label"></span>').text(ST.displayName(entry.label)));
      if (active) $btn.attr("aria-current", "page");
      $btn.on("click", function () {
        if (!compat.openEntry(entry)) return;
        setTimeout(syncRailHighlight, 0);
      });
      $list.append($btn);
    });
    $rail.find('.st-rail-app[data-app="' + activeApp + '"]').after($list);
  }

  /* Sole place that renders the rail's logo tile — called at initial build
     AND whenever ST._branding changes live, so a published logo/name change
     never leaves the rail showing stale artwork the way a one-shot render
     would (the rest of injectIconRail() only runs once per page load). */
  function renderRailBrand() {
    var $brand = $("#st-icon-rail .st-rail-brand");
    if (!$brand.length) return;
    function esc(value) {
      return frappe.utils.escape_html(String(value || ""));
    }
    var branding = ST._branding || {};
    var brandInner = branding.logo
      ? '<img src="' + esc(branding.logo) + '" alt="' + esc(branding.company_name || "Logo") + '">'
      : '<span class="st-rail-brand-fallback">' + esc(String(branding.company_name || "S").charAt(0)) + '</span>';
    $brand.attr("title", branding.company_name || __("Home")).html(brandInner);
  }

  function keepListColumnExpanded() {
    /* The list column always shows fully expanded alongside the rail
       (matching the two-column reference layout) — reuse Frappe's own
       .expanded class/state rather than inventing new width/label CSS, since
       that's the exact mechanism classic Tree mode already uses correctly
       today. Re-applied on every injectIconRail() call (boot, page-change,
       live theme refresh) since it's harmless to repeat and cheap to check.

       Below Frappe's own sidebar breakpoint (frappe/public/scss/desk/
       sidebar.scss's media-breakpoint-down(sm), 768px) core CSS repurposes
       ".expanded" into a full-screen overlay + dimming scrim toggled by the
       user tapping the navbar brand. Forcing it here on every page-change
       would re-open that overlay right after the user taps it closed —
       leaving mobile Desk permanently covered by the list column and scrim
       under Icon Rail layout. Desktop/tablet-landscape keep the original
       always-expanded behavior; mobile keeps its native collapsed/overlay
       toggle untouched. */
    if (window.matchMedia && window.matchMedia("(max-width: 767px)").matches) return;
    /* Frappe 16.50+ owns the sidebar's open/closed state and saves the
       viewer's ☰ choice; forcing .expanded here undid a collapse on every
       page change. The tablet default lives in frappe_compat.js. */
    if (ST.compat && ST.compat.hasDock) return;
    var $container = $(".body-sidebar-container").first();
    if (!$container.length) return;
    $container.addClass("expanded");
    try { localStorage.setItem("sidebar-expanded", "true"); } catch (err) {}
  }

  function injectIconRail() {
    /* Frappe 16.50's Dock is drawn only when the rail is off; re-ask Frappe
       whenever the layout may have changed (boot, live theme switch). */
    var railWasOn = !!document.getElementById("st-icon-rail");
    if (railWasOn !== railEnabled() && ST.compat) ST.compat.refreshDock();
    if (!railEnabled()) {
      if (railWasOn) removeIconRail();
      return;
    }
    document.body.classList.add("st-sidebar-layout-rail");
    keepListColumnExpanded();
    if (document.getElementById("st-icon-rail")) {
      syncRailHighlight();
      return;
    }

    var $container = $(".body-sidebar-container").first();
    if (!$container.length) return; /* sidebarReady() retries until it exists */

    frappe.call({
      method: "solvronix_desk.api.get_workspaces",
      callback: function (r) {
        if (document.getElementById("st-icon-rail")) return;
        var message = (r && r.message) || {};
        /* Rail = one icon per installed app (not per workspace) — ERPNext
           alone can contribute a dozen top-level workspaces, which is too
           many to show as separate rail entries. get_workspaces() already
           tags each page with its owning app; group by that instead. */
        var pages = (message.pages || []).filter(function (page) {
          return !page.parent_page;
        });
        if (!pages.length) return;

        function esc(value) {
          return frappe.utils.escape_html(String(value || ""));
        }
        function routeFor(page) {
          return page.route ||
            ((frappe.router && frappe.router.slug) ? frappe.router.slug(page.name || page.title || "") : "");
        }

        /* First page per app (in the order the admin already arranged
           workspaces in) supplies the representative icon + fallback route;
           every page's title maps back to its app for highlight-sync. */
        var appOrder = [];
        var appReps = {};
        var titleToApp = {};
        pages.forEach(function (page) {
          var appKey = String(page.app || "");
          titleToApp[String(page.title || page.name || "").trim().toLowerCase()] = appKey;
          if (!appReps[appKey]) {
            appReps[appKey] = page;
            appOrder.push(appKey);
          }
        });
        ST._railTitleToApp = titleToApp;

        var appMeta = {};
        ((frappe.boot && frappe.boot.app_data) || []).forEach(function (a) {
          appMeta[a.app_name] = a;
        });

        /* Official app logo: App-type Desktop Icons first (hidden ones
           included — ERPNext's ships hidden), then app_data.app_logo_url.
           Core falls back to the framework logo (as a list) for apps that
           ship none; ignore that so those apps keep their workspace glyph. */
        var frameworkMeta = appMeta.frappe;
        var frameworkLogo = frameworkMeta && typeof frameworkMeta.app_logo_url === "string"
          ? frameworkMeta.app_logo_url : "";
        var appLogo = {};
        ((frappe.boot && frappe.boot.desktop_icons) || []).forEach(function (icon) {
          if (!icon || icon.icon_type !== "App" || !icon.app || appLogo[icon.app]) return;
          var url = icon.logo_url || icon.icon_image;
          if (typeof url === "string" && url) appLogo[icon.app] = url;
        });
        function logoFor(appKey) {
          if (appLogo[appKey]) return appLogo[appKey];
          var meta = appMeta[appKey];
          var url = meta && meta.app_logo_url;
          if (typeof url !== "string" || !url) return "";
          if (appKey !== "frappe" && frameworkLogo && url === frameworkLogo) return "";
          return url;
        }

        var items = appOrder.map(function (appKey) {
          var rep = appReps[appKey];
          var meta = appMeta[appKey];
          var title = (meta && meta.app_title) || shownName(rep.title || rep.name);
          var route = routeFor(rep);
          return { appKey: appKey, title: title, route: route, icon: rep.icon, logo: logoFor(appKey) };
        }).filter(function (item) { return item.route; });
        if (!items.length) return;

        var isCollapsed = false;
        try { isCollapsed = localStorage.getItem("st-rail-collapsed") === "true"; } catch (err) {}

        var html = '<nav id="st-icon-rail" aria-label="' + esc(__("Apps")) + '"' +
          (isCollapsed ? ' class="is-collapsed"' : '') + '>' +
          '<a class="st-rail-brand" href="/desk/home"></a>' +
          '<div class="st-rail-items">' +
            items.map(function (item) {
              var iconHtml = item.icon
                ? frappe.utils.icon(item.icon, "md")
                : '<span class="st-rail-app-fallback">' + esc(String(item.title).charAt(0)) + '</span>';
              var iconClass = "st-rail-app-icon";
              if (item.logo) {
                iconClass += " has-logo";
                iconHtml = '<img class="st-rail-app-logo" src="' + esc(item.logo) + '" alt="" loading="lazy" decoding="async">' +
                  '<span class="st-rail-app-glyph">' + iconHtml + '</span>';
              }
              return '<a class="st-rail-app" href="/desk/' + encodeURIComponent(item.route).replace(/%2F/gi, "/") + '" ' +
                'data-route="' + esc(item.route) + '" data-app="' + esc(item.appKey) + '" title="' + esc(item.title) + '">' +
                '<span class="' + iconClass + '">' + iconHtml + '</span>' +
                '<span class="st-rail-app-label st-rail-label">' + esc(item.title) + '</span></a>';
            }).join("") +
          '</div>' +
          '<button type="button" class="st-rail-collapse" title="' + esc(__("Toggle sidebar")) + '">' +
            '<span class="st-rail-collapse-icon">' + frappe.utils.icon(isCollapsed ? "chevron-right" : "chevron-left", "sm") + '</span>' +
            '<span class="st-rail-label">' + esc(__("Collapse")) + '</span>' +
          '</button>' +
        '</nav>';

        $container.before(html);
        var $rail = $("#st-icon-rail");
        renderRailBrand();

        /* Broken logo URL: drop back to the workspace glyph tile. */
        $rail.find(".st-rail-app-logo").on("error", function () {
          $(this).closest(".st-rail-app-icon").removeClass("has-logo");
          $(this).remove();
        });

        $rail.on("click", ".st-rail-app", function (e) {
          e.preventDefault();
          /* On Frappe 16.50+ an app opens where Frappe itself would open it
             (its declared route, else its first dock module). An app with
             its own UI outside the desk (e.g. CRM at /crm) is a page load,
             not a desk route. */
          var compat = ST.compat;
          var app = compat && compat.hasDock ? appMeta[$(this).attr("data-app")] : null;
          var route = (app && compat.appLandingRoute(app)) || $(this).attr("data-route");
          if (!route) return;
          if (compat && compat.openRoute) compat.openRoute(route);
          else frappe.set_route(route);
          setTimeout(syncRailHighlight, 0);
        });

        $rail.on("click", ".st-rail-collapse", function () {
          var collapsed = $rail.toggleClass("is-collapsed").hasClass("is-collapsed");
          try { localStorage.setItem("st-rail-collapsed", collapsed ? "true" : "false"); } catch (err) {}
          $(this).find(".st-rail-collapse-icon").html(frappe.utils.icon(collapsed ? "chevron-right" : "chevron-left", "sm"));
        });

        syncRailHighlight();
      },
    });
  }

  /* ────────────────────────────────────────────────────────────────────────────
     5. MODULE SWITCHER — search + keyboard nav
  ──────────────────────────────────────────────────────────────────────────── */
  function injectModuleSwitcher() {
    if (!frappe.desk) return;
    var $sidebar = $(".body-sidebar").first();
    if (!$sidebar.length || $sidebar.find("#st-module-switch-btn").length) return;

    frappe.call({
      method: "solvronix_desk.api.get_workspaces",
      callback: function (r) {
        if (!r.message) return;
        var pages = (r.message.pages || []).concat(r.message.private_pages || []);
        buildModuleSwitcher($sidebar, pages);
      },
    });
  }

  function buildModuleSwitcher($sidebar, pages) {
    if ($sidebar.find("#st-module-switch-btn").length) return;

    /* Group by category */
    var categories = {};
    pages.forEach(function (p) {
      var cat = p.category || "General";
      if (!categories[cat]) categories[cat] = [];
      categories[cat].push(p);
    });

    /* Button */
    var $btn = $(
      '<button id="st-module-switch-btn" title="Switch Workspace (Ctrl+M)">' +
        '<span style="font-size:13px;margin-right:6px;">&#9783;</span>' +
        "<span>Workspaces</span>" +
        '<span class="st-chevron">&#9660;</span>' +
      "</button>"
    );

    /* Dropdown (appended to body to escape overflow:hidden) */
    var $dropdown = $('<div id="st-module-switcher-dropdown" style="display:none;position:fixed;z-index:1050;"></div>');
    var $search = $('<input id="st-module-search" type="text" placeholder="Search workspaces…">');
    $dropdown.append($search);

    var currentItems = [];
    var focusIdx = -1;

    function slugify(s) {
      return encodeURIComponent((s || "").toLowerCase().replace(/\s+/g, "-"));
    }

    function rebuildItems(filter) {
      $dropdown.find(".st-module-category, .st-module-item").remove();
      currentItems = [];
      var lf = (filter || "").toLowerCase();

      Object.keys(categories).sort().forEach(function (cat) {
        var catItems = categories[cat].filter(function (p) {
          return !lf || searchNames(p.title).indexOf(lf) !== -1;
        });
        if (!catItems.length) return;

        $dropdown.append('<div class="st-module-category">' + escName(shownName(cat)) + "</div>");

        catItems.forEach(function (p) {
          var route = p.route || slugify(p.title);
          var $item = $(moduleItemHtml(p.title, route));
          $item.on("click", function () { closeDropdown(); });
          $dropdown.append($item);
          currentItems.push($item[0]);
        });
      });
    }

    rebuildItems("");

    $search.on("input", function () {
      rebuildItems($(this).val());
      focusIdx = -1;
    });

    $search.on("keydown", function (e) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        focusIdx = Math.min(focusIdx + 1, currentItems.length - 1);
        updateFocus();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        focusIdx = Math.max(focusIdx - 1, -1);
        updateFocus();
      } else if (e.key === "Enter" && focusIdx >= 0) {
        currentItems[focusIdx].click();
      } else if (e.key === "Escape") {
        closeDropdown();
      }
    });

    function updateFocus() {
      $(currentItems).each(function (i, el) {
        $(el).toggleClass("st-focused", i === focusIdx);
        if (i === focusIdx) el.scrollIntoView({ block: "nearest" });
      });
    }

    function openDropdown() {
      var rect = $btn[0].getBoundingClientRect();
      var isRTL = document.documentElement.dir === "rtl";
      var w = Math.max(rect.width, 220);
      var pos = { display: "block", top: rect.bottom + "px", width: w + "px" };
      if (isRTL) {
        pos.right = (window.innerWidth - rect.right) + "px";
        pos.left = "auto";
      } else {
        pos.left = rect.left + "px";
        pos.right = "auto";
      }
      $dropdown.css(pos);
      window.stClampToViewport($dropdown[0]);
      $btn.addClass("open");
      setTimeout(function () { $search.focus(); }, 50);
    }

    function closeDropdown() {
      $dropdown.hide();
      $btn.removeClass("open");
      $search.val("");
      rebuildItems("");
      focusIdx = -1;
    }

    $btn.on("click", function (e) {
      e.stopPropagation();
      if ($dropdown.is(":visible")) closeDropdown();
      else openDropdown();
    });

    $(document).on("click.st_module_close", function (e) {
      if (!$dropdown[0].contains(e.target) && e.target !== $btn[0]) closeDropdown();
    });

    $(document).on("keydown.st_module_switcher", function (e) {
      if (e.ctrlKey && (e.key === "m" || e.key === "M")) {
        e.preventDefault();
        if ($dropdown.is(":visible")) closeDropdown();
        else openDropdown();
      }
    });

    /* Place button after sidebar header */
    var $hdr = $sidebar.find("#st-sidebar-header");
    if ($hdr.length) {
      $hdr.after($btn);
    } else {
      $sidebar.prepend($btn);
    }
    $("body").append($dropdown);
  }


  /* ────────────────────────────────────────────────────────────────────────────
     6. BREADCRUMB BUILDER
  ──────────────────────────────────────────────────────────────────────────── */
  /* buildBreadcrumb removed — Frappe renders its own native breadcrumb */

  /* ────────────────────────────────────────────────────────────────────────────
     8. POWERED-BY BADGE
  ──────────────────────────────────────────────────────────────────────────── */
  function injectPoweredBy() {
    var $sidebar = $(".body-sidebar").first();
    if (!$sidebar.length || $sidebar.find("#st-powered-by").length) return;
    $sidebar.append('<div id="st-powered-by">Powered by <strong>Solvronix</strong></div>');
  }

  /* ────────────────────────────────────────────────────────────────────────────
     9a. SETUP GUIDE BANNER (first-run, System Manager only)
  ──────────────────────────────────────────────────────────────────────────── */
  /* Home and workspace pages only: on lists and forms the card pushed the data
     below the fold, most of all on phones. */
  function isSetupGuideRoute() {
    var route = frappe.get_route ? frappe.get_route() : [];
    var first = (route && route[0]) || "";
    return !first || first === "smart-home" || first === "Workspaces";
  }

  function injectSetupGuide() {
    /* Only System Manager */
    if (!frappe.user_roles || !frappe.user_roles.includes("System Manager")) return;
    var existing = document.getElementById("st-setup-guide");
    var page = (frappe.container && frappe.container.page) || document;
    if (!isSetupGuideRoute()) {
      if (existing) existing.remove();
      return;
    }
    /* Already on this page: keep it. On another (hidden) page: move it here. */
    if (existing && page !== document && page.contains(existing)) return;
    if (existing) existing.remove();

    var b = frappe.boot || {};
    var branding = b.st_branding || {};
    var brand    = (b.st_brand || "").toLowerCase().replace(/\s/g, "");

    /* Storage key is tied to the install: changes after every reinstall
       so a fresh install always shows the guide regardless of prior dismissal */
    var installKey = b.st_install_key || "v1";
    var storageKey = "st_setup_" + installKey;

    if (localStorage.getItem(storageKey) === "done") return;

    var step1done = !!branding.company_name;
    var step2done = !!brand;
    var step3done = !!branding.logo;
    var stepsDone = (step1done ? 1 : 0) + (step2done ? 1 : 0) + (step3done ? 1 : 0);

    /* Auto-dismiss once everything is configured */
    if (step1done && step2done && step3done) {
      localStorage.setItem(storageKey, "done");
      return;
    }

    function stepHtml(done, label) {
      var icon = done
        ? '<span class="st-sg-icon" style="font-size:14px">&#10003;</span>'
        : '<span class="st-sg-icon" style="font-size:14px">&#9675;</span>';
      return '<div class="st-sg-step' + (done ? " done" : "") + '">' + icon + label + "</div>";
    }

    var html =
      '<div id="st-setup-guide">' +
        '<button class="st-sg-dismiss" title="' + frappe._("Dismiss") + '">&times;</button>' +
        '<div class="st-sg-title">&#9881; ' + frappe._("Solvronix Desk Setup") + '</div>' +
        stepHtml(step1done, frappe._("Set your company name")) +
        stepHtml(step2done, frappe._("Choose a brand color")) +
        stepHtml(step3done, frappe._("Upload your logo")) +
        '<div class="st-sg-actions">' +
          '<a href="/desk/theme-studio" class="st-sg-open-btn">' + frappe._("Open Theme Studio") + ' &rarr;</a>' +
        "</div>" +
        /* Phones show only this line (see the phone block in solvronix_desk.css) */
        '<div class="st-sg-compact">' +
          frappe._("Setup {0} of 3", [stepsDone]) + ' &middot; ' +
          '<a href="/desk/theme-studio">' + frappe._("Open Theme Studio") + "</a>" +
        "</div>" +
      "</div>";

    var target = page.querySelector(".layout-main-section-wrapper") ||
                 page.querySelector(".layout-main") ||
                 document.querySelector(".layout-main-section-wrapper") ||
                 document.querySelector(".layout-main");
    if (!target) return;
    target.insertAdjacentHTML("afterbegin", html);

    document.getElementById("st-setup-guide")
      .querySelector(".st-sg-dismiss")
      .addEventListener("click", function () {
        localStorage.setItem(storageKey, "done");
        var el = document.getElementById("st-setup-guide");
        if (el) el.remove();
      });
  }

  /* ────────────────────────────────────────────────────────────────────────────
     9. TOP TOOLBAR — language switcher + all-options panel
  ──────────────────────────────────────────────────────────────────────────── */
  function injectTopToolbar() {
    if (document.getElementById("st-top-toolbar")) return;

    /* ── Build toolbar ── */
    var $tb = $('<div id="st-top-toolbar"></div>');

    /* Left: clock + Today's View (user moved to right avatar button) */
    var $left = $(
      '<div class="st-tb-left">' +
        '<span id="st-tb-clock"></span>' +
        '<span class="st-tb-sep"></span>' +
        '<a id="st-sh-link" href="/desk/smart-home" title="' + escName(__("Today's View")) + '">&#9732; ' + escName(__("Today's View")) + '</a>' +
      "</div>"
    );

    /* Clock ticker */
    function tickClock() {
      var now = new Date();
      var h = now.getHours().toString().padStart(2, "0");
      var m = now.getMinutes().toString().padStart(2, "0");
      var s = now.getSeconds().toString().padStart(2, "0");
      var el = document.getElementById("st-tb-clock");
      if (el && el.offsetParent !== null) el.textContent = h + ":" + m + ":" + s;
    }
    tickClock();
    setInterval(tickClock, 1000);

    /* Right: lang switcher + options button */
    var $right = $('<div class="st-tb-right"></div>');

    /* Language button */
    var currentLang = (frappe.boot && frappe.boot.lang) ? frappe.boot.lang : "en";
    var currentLabel = currentLang.toUpperCase();
    var $langWrap = $('<div id="st-lang-wrapper"></div>');
    var $langBtn = $(
      '<button id="st-lang-btn" title="' + frappe._("Change language") + '">' +
        '<span class="st-lang-globe">&#127760;</span>' +
        '<span id="st-lang-label">' + currentLabel + "</span>" +
        '<span class="st-lang-chevron">&#9660;</span>' +
      "</button>"
    );

    /* Language dropdown */
    var $langDrop = $('<div id="st-lang-dropdown"></div>');
    var $langSearch = $('<input id="st-lang-search" type="text" placeholder="' + escName(__("Search language…")) + '">');
    $langDrop.append($langSearch);
    $("body").append($langDrop);

    var _allLangs = [];

    /* The list shows native names (العربية); also find them by their English name. */
    var englishNames = null;
    try { englishNames = new Intl.DisplayNames(["en"], { type: "language" }); } catch (e) { /* older browser */ }
    function englishName(code) {
      try { return englishNames ? englishNames.of(code) || "" : ""; } catch (e) { return ""; }
    }

    function renderLangItems(filter) {
      $langDrop.find(".st-lang-item").remove();
      var lf = (filter || "").toLowerCase();
      var shown = _allLangs.filter(function (l) {
        return !lf || (l.label || "").toLowerCase().indexOf(lf) !== -1
                   || (l.code || "").toLowerCase().indexOf(lf) !== -1
                   || englishName(l.code).toLowerCase().indexOf(lf) !== -1;
      });
      shown.forEach(function (l) {
        var isActive = l.code === currentLang;
        var $item = $(
          '<button class="st-lang-item' + (isActive ? " st-active" : "") + '" data-code="' + l.code + '">' +
            '<span class="st-lang-flag">' + (l.flag || "&#127760;") + '</span>' +
            '<span>' + escName(l.label || l.code) + '</span>' +
            (isActive ? '<span class="st-lang-check">&#10003;</span>' : '') +
          "</button>"
        );
        $item.on("click", function () {
          var code = $(this).data("code");
          switchLanguage(code);
        });
        $langDrop.append($item);
      });
      if (!shown.length) {
        $langDrop.append('<div style="padding:16px;text-align:center;color:#aaa;font-size:12px;">' + escName(__("No languages found")) + '</div>');
      }
    }

    function openLangDrop() {
      var rect = $langBtn[0].getBoundingClientRect();
      var isRTL = document.documentElement.dir === "rtl";
      var pos = { display: "block", top: (rect.bottom + 4) + "px" };
      if (isRTL) {
        pos.right = (window.innerWidth - rect.right) + "px";
        pos.left = "auto";
      } else {
        pos.left = rect.left + "px";
        pos.right = "auto";
      }
      $langDrop.css(pos);
      window.stClampToViewport($langDrop[0]);
      $langBtn.addClass("open");
      setTimeout(function () { $langSearch.focus(); }, 40);

      /* Load languages if not cached */
      if (!_allLangs.length) {
        frappe.call({
          method: "solvronix_desk.api.get_available_languages",
          callback: function (r) {
            _allLangs = r.message || [];
            /* Also build from frappe.boot.lang_dict as fallback */
            if (!_allLangs.length && frappe.boot && frappe.boot.lang_dict) {
              Object.keys(frappe.boot.lang_dict).forEach(function (name) {
                _allLangs.push({ code: frappe.boot.lang_dict[name], label: name, flag: "" });
              });
            }
            _allLangs.sort(function (a, b) { return (a.label || "").localeCompare(b.label || ""); });
            renderLangItems("");
          },
        });
      } else {
        renderLangItems("");
      }
    }

    function closeLangDrop() {
      $langDrop.hide();
      $langBtn.removeClass("open");
      $langSearch.val("");
    }

    $langSearch.on("input", function () { renderLangItems($(this).val()); });
    $langSearch.on("keydown", function (e) {
      if (e.key === "Escape") closeLangDrop();
    });
    $langBtn.on("click", function (e) {
      e.stopPropagation();
      if ($langDrop.is(":visible")) closeLangDrop();
      else openLangDrop();
    });
    $(document).on("click.st_lang_close", function (e) {
      if (!$langDrop[0].contains(e.target) && e.target !== $langBtn[0]) closeLangDrop();
    });

    /* Search bar — opens the command palette */
    var $searchBar = $(
      '<button id="st-tb-search" title="' + escName(__("Search")) + ' (Ctrl+K)">' +
        '<svg width="13" height="13" viewBox="0 0 13 13" fill="none"><circle cx="5.5" cy="5.5" r="4" stroke="currentColor" stroke-width="1.4"/><path d="M8.5 8.5L11 11" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>' +
        '<span class="st-tb-search-text">' + escName(__("Search")) + '…</span>' +
        '<span class="st-tb-search-kbd">Ctrl K</span>' +
      '</button>'
    );
    $searchBar.on("click", function () {
      var cp = window.solvronix_desk && window.solvronix_desk.cp;
      if (cp && cp.open) { cp.open(); }
      else { document.dispatchEvent(new KeyboardEvent("keydown", { key: "k", ctrlKey: true, bubbles: true })); }
    });
    $right.append($searchBar);
    $right.append('<span class="st-tb-sep"></span>');

    /* Dark/Light toggle — icon filled in by dark_mode.js stUpdateToggleIcon() */
    var $darkToggle = $('<button id="st-dark-toggle" class="st-tb-btn st-tb-qn-btn" title="Toggle dark/light mode"></button>');
    $darkToggle.on("click", function () {
      if (window.stToggleDark) window.stToggleDark();
    });
    $right.append($darkToggle);

    /* Quick-nav shortcuts. Home only shows on phones, where the toolbar's
       left side (Today's View link) is hidden; on wider screens it repeated
       that link (3.3.0). */
    var $qnav = $('<div id="st-tb-quicknav"></div>');
    [
      { icon: "&#8962;", title: frappe._("Home"),  route: "smart-home", cls: "st-tb-qn-home" },
      { icon: "&#9998;", title: frappe._("To-Do"), route: "todo", cls: "st-tb-qn-todo" },
    ].forEach(function (item) {
      var $btn = $('<button class="st-tb-qn-btn ' + item.cls + '" title="' + item.title + '">' + item.icon + "</button>");
      $btn.on("click", function () { frappe.set_route(item.route); });
      $qnav.append($btn);
    });
    $right.append($qnav);
    /* Bell placeholder — Frappe's native .desktop-notifications is moved here by moveNativeBell() */
    $right.append('<span id="st-tb-bell-anchor"></span>');
    $right.append('<span class="st-tb-sep"></span>');

    $langWrap.append($langBtn);
    $right.append($langWrap);
    $right.append('<span class="st-tb-sep"></span>');

    /* All Options button */
    var $opBtn = $(
      '<button id="st-options-btn" title="' + frappe._("All Options") + '" aria-label="' + frappe._("All Options") + '">' +
        '<span class="st-options-icon" aria-hidden="true">&#9776;</span>' +
        '<span class="st-options-label">' + frappe._("All Options") + "</span>" +
      "</button>"
    );
    $opBtn.on("click", openOptionsPanel);
    $right.append($opBtn);

    /* User avatar button — replaces the sidebar bottom user section */
    var fullName  = (frappe.session && frappe.session.user_fullname) || "User";
    var userEmail = (frappe.session && frappe.session.user) || "";
    var initials  = fullName.split(" ").slice(0, 2)
                      .map(function (w) { return w.charAt(0); })
                      .join("").toUpperCase() || "?";

    /* Check for a profile picture in frappe.boot.user_info */
    var userInfo  = frappe.boot && frappe.boot.user_info && frappe.boot.user_info[userEmail];
    var userImage = userInfo && userInfo.image;
    var avatarInner = userImage
      ? '<img src="' + userImage + '" alt="' + frappe.utils.escape_html(fullName) + '">'
      : initials;
    var avatarLargeInner = userImage
      ? '<img src="' + userImage + '" alt="' + frappe.utils.escape_html(fullName) + '">'
      : initials;

    var $userBtn = $(
      '<button id="st-user-btn" title="' + frappe._("Account") + '">' +
        '<span class="st-user-av' + (userImage ? ' st-user-av-img' : '') + '">' + avatarInner + '</span>' +
        '<svg class="st-user-chevron" width="10" height="10" viewBox="0 0 10 10" fill="none">' +
          '<path d="M2 3.5L5 6.5L8 3.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>' +
        '</svg>' +
      '</button>'
    );

    /* Build dropdown */
    var $userDrop = $(
      '<div id="st-user-dropdown">' +
        '<div class="st-ud-header">' +
          '<div class="st-ud-av' + (userImage ? ' st-user-av-img' : '') + '">' + avatarLargeInner + '</div>' +
          '<div class="st-ud-info">' +
            '<span class="st-ud-name">' + frappe.utils.escape_html(fullName) + '</span>' +
            '<span class="st-ud-email">' + frappe.utils.escape_html(userEmail) + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="st-ud-divider"></div>' +
        '<div id="st-ud-apps"></div>' +
        '<button class="st-ud-item" data-action="edit-profile">' +
          '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9.5 2.5L11.5 4.5M2 12H4L11 5L9 3L2 10V12Z" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
          escName(__("Edit Profile")) +
        '</button>' +
        '<button class="st-ud-item" data-action="toggle-theme">' +
          '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M7 1v1M7 12v1M1 7H2M12 7h1M2.9 2.9l.7.7M10.4 10.4l.7.7M2.9 11.1l.7-.7M10.4 3.6l.7-.7M9.5 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg>' +
          escName(__("Toggle Theme")) +
        '</button>' +
        '<button class="st-ud-item" data-action="toggle-full-width" aria-pressed="false">' +
          '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5 2H2v3M9 2h3v3M5 12H2V9M9 12h3V9M2 5l3-3M12 5L9 2M2 9l3 3M12 9l-3 3" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
          '<span>' + escName(__("Toggle Full Width")) + '</span>' +
          '<span class="st-ud-state" aria-hidden="true">&#10003;</span>' +
        '</button>' +
        '<button class="st-ud-item" data-action="reset-layout">' +
          '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M2 7a5 5 0 1 1 1.1 3.1M2 11V7.5H5.5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
          escName(__("Reset Desktop Layout")) +
        '</button>' +
        '<div class="st-ud-divider"></div>' +
        '<button class="st-ud-item st-ud-logout" data-action="logout">' +
          '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5 2H3a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h2M9 10l3-3-3-3M12 7H5.5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
          escName(__("Log out")) +
        '</button>' +
      '</div>'
    );
    $("body").append($userDrop);

    var $fullWidthItem = $userDrop.find('[data-action="toggle-full-width"]');
    function syncFullWidthItem() {
      var enabled = isFullWidthEnabled();
      $fullWidthItem
        .toggleClass("st-active", enabled)
        .attr("aria-pressed", enabled ? "true" : "false");
    }
    syncFullWidthItem();
    $(document.body).on("toggleFullWidth.st_user_menu", syncFullWidthItem);

    /* ── Populate installed apps grid ── */
    (function () {
      var versions = (frappe.boot && frappe.boot.versions) || {};
      var APP_META = {
        frappe:          { title: "Frappe",        color: "#0089ff" },
        erpnext:         { title: "ERPNext",        color: "#2490EF" },
        hrms:            { title: "HRMS",           color: "#f68b00" },
        crm:             { title: "CRM",            color: "#00a36c" },
        education:       { title: "Education",      color: "#8e44ad" },
        healthcare:      { title: "Healthcare",     color: "#27ae60" },
        drive:           { title: "Drive",          color: "#ff6b35" },
        insights:        { title: "Insights",       color: "#7c3aed" },
        payments:        { title: "Payments",       color: "#0ea5e9" },
        edvronix:        { title: "Edvronix",       color: "#e8610a" },
        gymronix:        { title: "Gymronix",       color: "#e84310" },
        solvronix_desk:  { title: "Solvronix Desk", color: "#e8610a" },
        school_fee_override: { title: "Fee Override", color: "#0891b2" },
      };

      var appNames = Object.keys(versions);
      if (!appNames.length) return;

      var html = '<div class="st-ud-section-label">' + escName(__("Installed Apps")) + '</div>' +
                 '<div class="st-ud-apps-grid">';
      appNames.forEach(function (name) {
        var meta = APP_META[name] || {};
        /* __() so App & module names apply here too */
        var title = __(meta.title || name.replace(/_/g, " ").replace(/\b\w/g, function (c) { return c.toUpperCase(); }));
        var color = meta.color || "#6b7280";
        var letter = title.charAt(0).toUpperCase();
        var ver = versions[name] || "";
        html += '<div class="st-ud-app-tile" title="' + title + ' v' + ver + '">' +
                  '<span class="st-ud-app-icon" style="background:' + color + '">' + letter + '</span>' +
                  '<span class="st-ud-app-name">' + title + '</span>' +
                  '<span class="st-ud-app-ver">' + ver + '</span>' +
                '</div>';
      });
      html += '</div><div class="st-ud-divider"></div>';

      document.getElementById("st-ud-apps").innerHTML = html;
    }());

    function openUserDrop() {
      var rect = $userBtn[0].getBoundingClientRect();
      var isRTL = document.documentElement.dir === "rtl";
      var pos = { top: (rect.bottom + 8) + "px" };
      if (isRTL) {
        pos.left = rect.left + "px";
        pos.right = "auto";
      } else {
        pos.right = (window.innerWidth - rect.right) + "px";
        pos.left = "auto";
      }
      $userDrop.css(pos).addClass("open");
      window.stClampToViewport($userDrop[0]);
      $userBtn.addClass("active");
    }
    function closeUserDrop() {
      $userDrop.removeClass("open");
      $userBtn.removeClass("active");
    }

    $userBtn.on("click", function (e) {
      e.stopPropagation();
      if ($userDrop.hasClass("open")) { closeUserDrop(); }
      else { openUserDrop(); }
    });
    $(document).on("click.st_user_drop", function (e) {
      if (!$userDrop[0].contains(e.target) && !$userBtn[0].contains(e.target)) {
        closeUserDrop();
      }
    });
    /* Fixed dropdowns are placed from the button's rect, so a rotation leaves
       them stranded. Not on resize: the phone keyboard opening fires resize
       while the language search has focus. */
    $(window).off("orientationchange.st_drop").on("orientationchange.st_drop", function () {
      closeUserDrop();
      closeLangDrop();
    });

    $userDrop.on("click", "[data-action]", function () {
      var action = $(this).data("action");
      closeUserDrop();
      if (action === "edit-profile") {
        frappe.set_route("Form", "User", frappe.session.user);
      } else if (action === "toggle-theme") {
        if (window.stSetDark) {
          var isDark = document.documentElement.getAttribute("data-theme") === "dark";
          window.stSetDark(!isDark);
        } else if (frappe.ui && frappe.ui.ThemeSwitcher) {
          new frappe.ui.ThemeSwitcher().show();
        }
      } else if (action === "toggle-full-width") {
        toggleFullWidth();
        syncFullWidthItem();
        frappe.show_alert({
          message: frappe._(isFullWidthEnabled() ? "Full width enabled" : "Full width disabled"),
          indicator: "green",
        }, 2);
      } else if (action === "reset-layout") {
        frappe.confirm(frappe._("Reset your desktop layout to default?"), function () {
          frappe.call({
            method: "solvronix_desk.api.reset_workspace_for_user",
            callback: function () { window.location.reload(); },
          });
        });
      } else if (action === "logout") {
        frappe.app.logout();
      }
    });

    $right.append('<span class="st-tb-sep"></span>');
    $right.append($userBtn);

    $tb.append($left).append($right);
    $("body").prepend($tb);
    $("body").addClass("st-has-toolbar");

    /* ── Build options panel ── */
    buildOptionsPanel();
  }

  /* ── Move Frappe's native notification bell into our toolbar ── */
  function moveNativeBell() {
    var $anchor = $("#st-tb-bell-anchor");
    if (!$anchor.length) return;

    var $bell = $(".desktop-notifications").first();
    if (!$bell.length) return;

    /* Already moved — nothing to do */
    if ($bell.closest("#st-top-toolbar").length) return;

    $bell.insertAfter($anchor);
  }

  /* ── Language switch ── */
  function switchLanguage(code) {
    frappe.call({
      method: "solvronix_desk.api.set_user_language",
      args: { lang_code: code },
      callback: function () {
        frappe.show_alert({ message: frappe._("Language updated. Reloading…"), indicator: "green" });
        setTimeout(function () {
          // Frappe embeds boot (including lang+translations) directly in desk.html.
          // A normal reload can get a cached 304 response with the old boot.
          // Saving the current route to localStorage lets Frappe restore it after a
          // fresh navigation. Adding a timestamp to the URL forces the browser to
          // bypass its HTTP cache and bfcache for a guaranteed fresh page fetch.
          try {
            var route = frappe.router && frappe.router.current_route;
            if (route && route.length) {
              localStorage.setItem("session_last_route", route.join("/"));
            }
          } catch (e) {}
          window.location.replace("/desk?_lang_reload=" + Date.now());
        }, 900);
      },
      error: function () {
        frappe.show_alert({ message: frappe._("Could not update language."), indicator: "red" });
      },
    });
  }

  /* ── All-Options slide panel ── */
  function buildOptionsPanel() {
    if (document.getElementById("st-options-panel")) return;

    var $overlay = $('<div id="st-options-overlay"></div>');
    var $panel = $('<div id="st-options-panel"></div>');

    var $head = $(
      '<div id="st-options-panel-head">' +
        '<h3>&#9783; ' + frappe._("All Options") + '</h3>' +
        '<button id="st-options-panel-close" title="' + frappe._("Close") + '">&#10005;</button>' +
      "</div>"
    );
    var $searchWrap = $(
      '<div id="st-options-search-wrap">' +
        '<input id="st-options-search" type="text" placeholder="&#128269; ' + frappe._("Search workspaces & options…") + '">' +
      "</div>"
    );
    var $body = $('<div id="st-options-body"><p class="st-op-empty">' + frappe._("Loading…") + '</p></div>');

    $panel.append($head).append($searchWrap).append(buildAppearanceSection()).append($body);
    $("body").append($overlay).append($panel);

    /* Close handlers */
    $("#st-options-panel-close, #st-options-overlay").on("click", closeOptionsPanel);
    $(document).on("keydown.st_options", function (e) {
      if (e.key === "Escape") closeOptionsPanel();
    });

    /* Search filter */
    $searchWrap.find("#st-options-search").on("input", function () {
      filterOptionsPanel($(this).val());
    });

    /* Load workspace data */
    frappe.call({
      method: "solvronix_desk.api.get_workspaces",
      callback: function (r) {
        if (!r.message) return;
        var pages = (r.message.pages || []).concat(r.message.private_pages || []);
        renderOptionsPanel(pages);
      },
    });
  }

  /* ── Appearance controls (density / font size / theme mode) ──
     Sits at the top of the All-Options panel. State + persistence live in
     personalization.js (stSetDensity, stAdjustFont) and dark_mode.js
     (stSetThemeMode) — this only renders the controls. */
  function buildAppearanceSection() {
    var $sec = $(
      '<div id="st-op-appearance">' +
        '<div class="st-op-section-head"><span>' + frappe._("Appearance") + '</span></div>' +

        '<div class="st-ap-row">' +
          '<span class="st-ap-label">' + frappe._("Theme") + '</span>' +
          '<div class="st-ap-seg" data-group="theme">' +
            '<button data-mode="light">' + frappe._("Light") + '</button>' +
            '<button data-mode="dark">' + frappe._("Dark") + '</button>' +
            '<button data-mode="auto">' + frappe._("Auto") + '</button>' +
          '</div>' +
        '</div>' +

        '<div class="st-ap-row">' +
          '<span class="st-ap-label">' + frappe._("Density") + '</span>' +
          '<div class="st-ap-seg" data-group="density">' +
            '<button data-mode="comfortable">' + frappe._("Comfortable") + '</button>' +
            '<button data-mode="compact">' + frappe._("Compact") + '</button>' +
          '</div>' +
        '</div>' +

        '<div class="st-ap-row">' +
          '<span class="st-ap-label">' + frappe._("Font Size") + '</span>' +
          '<div class="st-ap-seg" data-group="font">' +
            '<button data-font="-1" title="' + frappe._("Smaller") + '">A&minus;</button>' +
            '<button data-font="0" title="' + frappe._("Reset to default") + '">A</button>' +
            '<button data-font="1" title="' + frappe._("Larger") + '">A+</button>' +
          '</div>' +
        '</div>' +
      '</div>'
    );

    function refreshActive() {
      var theme = window.stGetThemeMode ? window.stGetThemeMode() : "light";
      $sec.find('[data-group="theme"] button').each(function () {
        $(this).toggleClass("st-active", $(this).data("mode") === theme);
      });
      var density = window.stGetDensity ? window.stGetDensity() : "comfortable";
      $sec.find('[data-group="density"] button').each(function () {
        $(this).toggleClass("st-active", $(this).data("mode") === density);
      });
      var scale = window.stGetFontScale ? window.stGetFontScale() : null;
      $sec.find('[data-font="0"]').toggleClass("st-active", scale === null || scale === 100);
    }

    $sec.on("click", '[data-group="theme"] button', function () {
      if (window.stSetThemeMode) window.stSetThemeMode($(this).data("mode"));
      refreshActive();
    });
    $sec.on("click", '[data-group="density"] button', function () {
      if (window.stSetDensity) window.stSetDensity($(this).data("mode"));
      refreshActive();
    });
    $sec.on("click", '[data-group="font"] button', function () {
      if (window.stAdjustFont) window.stAdjustFont(parseInt($(this).data("font"), 10));
      refreshActive();
    });

    /* Theme Studio is lazy-loaded and its page script can remain cached across
       app upgrades. Bridge its mode control from this versioned global asset so
       Studio -> toolbar/All Options synchronization is reliable as well. */
    $(document).off("change.st_theme_mode_bridge", '.st-theme-studio [data-setting="preferred_mode"]')
      .on("change.st_theme_mode_bridge", '.st-theme-studio [data-setting="preferred_mode"]', function () {
        if (window.stSetThemeMode) window.stSetThemeMode($(this).val());
      });

    /* Stay in sync when the theme is changed from the toolbar toggle */
    document.addEventListener("st:density-changed", refreshActive);
    document.addEventListener("st:font-changed", refreshActive);
    window.addEventListener("st:theme-changed", refreshActive);
    refreshActive();
    /* Refresh on open as well, including after another tab changes the user. */
    $sec.data("st-refresh", refreshActive);

    return $sec;
  }

  var _optionsSections = [];

  function renderOptionsPanel(pages) {
    var $body = $("#st-options-body");
    $body.empty();
    _optionsSections = [];

    if (!pages || !pages.length) {
      $body.html('<p class="st-op-empty">' + frappe._("No workspaces found.") + '</p>');
      return;
    }

    /* Group pages by category (parent_page or module) */
    var groups = {};
    pages.forEach(function (p) {
      var grp = p.parent_page || p.module || p.app || frappe._("General");
      if (!groups[grp]) groups[grp] = [];
      groups[grp].push(p);
    });

    /* Also collect top-level pages (no parent) as their own group */
    var roots = pages.filter(function (p) { return !p.parent_page; });
    if (roots.length && !groups["Workspaces"]) {
      groups = {};
      groups[frappe._("All Workspaces")] = roots;
      pages.forEach(function (p) {
        if (p.parent_page) {
          if (!groups[p.parent_page]) groups[p.parent_page] = [];
          groups[p.parent_page].push(p);
        }
      });
    }

    Object.keys(groups).sort().forEach(function (grpName) {
      var items = groups[grpName];
      if (!items.length) return;

      var sectionId = "st-op-sec-" + grpName.replace(/\s+/g, "-").toLowerCase();
      var $sec = $('<div class="st-op-section" data-section="' + escName(grpName) + '"></div>');
      var $sh = $(optionHeadHtml(grpName));
      var $items = $('<div class="st-op-items" id="' + escName(sectionId) + '"></div>');

      items.forEach(function (p) {
        var slug = p.route || (frappe.router && frappe.router.slug(p.title || p.name)) || encodeURIComponent((p.title || p.name || "").toLowerCase());
        var $a = $(optionItemHtml(p.title || p.name, slug));
        $a.on("click", function (e) {
          closeOptionsPanel();
        });
        $items.append($a);
      });

      $sh.on("click", function () {
        $sh.toggleClass("collapsed");
        $items.toggleClass("hidden");
      });

      $sec.append($sh).append($items);
      $body.append($sec);
      _optionsSections.push({ name: grpName, $sec: $sec, $items: $items });
    });
  }

  function filterOptionsPanel(query) {
    var q = (query || "").toLowerCase();
    $("#st-op-no-results").remove();
    if (!q) {
      /* Show all */
      $(".st-op-section").show();
      $(".st-op-item").show();
      $(".st-op-section-head").removeClass("collapsed");
      $(".st-op-items").removeClass("hidden");
      return;
    }
    var anyVisibleAtAll = false;
    $(".st-op-section").each(function () {
      var $sec = $(this);
      var $items = $sec.find(".st-op-item");
      var anyVisible = false;
      $items.each(function () {
        var match = ($(this).attr("data-search") || "").indexOf(q) !== -1;
        $(this).toggle(match);
        if (match) anyVisible = true;
      });
      $sec.toggle(anyVisible);
      if (anyVisible) {
        anyVisibleAtAll = true;
        $sec.find(".st-op-section-head").removeClass("collapsed");
        $sec.find(".st-op-items").removeClass("hidden");
      }
    });
    /* No section matched — say so instead of leaving the panel silently
       blank. Reuses the exact same translatable string command_palette.js
       already shows for its own (separate) search surface. */
    if (!anyVisibleAtAll) {
      $("#st-options-body").append(
        '<p id="st-op-no-results" class="st-op-empty">' +
        frappe.utils.escape_html(frappe._('No results for "{0}"', [query])) +
        '</p>'
      );
    }
  }

  function openOptionsPanel() {
    $("#st-options-overlay").addClass("open");
    var refresh = $("#st-op-appearance").data("st-refresh");
    if (refresh) refresh();
    setTimeout(function () {
      $("#st-options-panel").addClass("open");
      $("#st-options-search").focus();
    }, 10);
  }

  function closeOptionsPanel() {
    $("#st-options-panel").removeClass("open");
    $("#st-options-overlay").removeClass("open");
    $("#st-options-search").val("");
    filterOptionsPanel("");
  }

  /* ────────────────────────────────────────────────────────────────────────────
     NATIVE SIDEBAR PATCHES
     - Hide Frappe's "Notification" item (theme provides bottom icons instead)
     - Redirect "Search" item click → theme command palette
  ──────────────────────────────────────────────────────────────────────────── */
  function patchNativeSidebar() {
    $(".body-sidebar .standard-sidebar-item").each(function () {
      var label = $(this).find(".sidebar-item-label").text().trim().toLowerCase();
      if (label === "notification" || label === "notifications" || label === "search") {
        $(this).addClass("st-native-hidden");
      }
    });
  }

  function installWorkspaceBlockPickerLayerFix() {
    if (ST._workspaceBlockPickerLayerFix) return;
    ST._workspaceBlockPickerLayerFix = true;

    var activeBlock = null;
    var refreshQueued = false;
    var clearTimer = null;

    function isWorkspaceEditor() {
      return document.body.getAttribute("data-page-route") === "Workspaces" &&
             !!document.querySelector("#editorjs");
    }

    function clearActiveBlock() {
      if (activeBlock) {
        activeBlock.classList.remove("st-editorjs-popover-host");
        activeBlock = null;
      }
    }

    function promoteBlock(block) {
      if (!block) return;
      if (activeBlock && activeBlock !== block) {
        activeBlock.classList.remove("st-editorjs-popover-host");
      }
      activeBlock = block;
      activeBlock.classList.add("st-editorjs-popover-host");
    }

    function closestBlockFromY(y) {
      var blocks = Array.prototype.slice.call(document.querySelectorAll("#editorjs .ce-block"));
      var nearest = null;
      var nearestDistance = Infinity;

      blocks.forEach(function (block) {
        var rect = block.getBoundingClientRect();
        if (rect.top <= y && y <= rect.bottom) {
          nearest = block;
          nearestDistance = 0;
          return;
        }
        var distance = Math.min(Math.abs(rect.top - y), Math.abs(rect.bottom - y));
        if (distance < nearestDistance) {
          nearest = block;
          nearestDistance = distance;
        }
      });

      return nearest;
    }

    function eventBlock(e) {
      var target = e.target && e.target.closest ? e.target : null;
      var block = target && target.closest("#editorjs .ce-block");
      return block || closestBlockFromY(e.clientY || 0);
    }

    function hasVisiblePopover() {
      var popovers = Array.prototype.slice.call(document.querySelectorAll("#editorjs .ce-popover, #editorjs .ce-popover--opened"));
      return popovers.some(function (popover) {
        var style = window.getComputedStyle(popover);
        var rect = popover.getBoundingClientRect();
        return style.display !== "none" &&
               style.visibility !== "hidden" &&
               rect.width > 0 &&
               rect.height > 0;
      });
    }

    function scheduleClearIfClosed() {
      if (clearTimer) clearTimeout(clearTimer);
      clearTimer = setTimeout(function () {
        if (!hasVisiblePopover()) clearActiveBlock();
      }, 160);
    }

    function refresh() {
      refreshQueued = false;
      if (!isWorkspaceEditor()) {
        clearActiveBlock();
        return;
      }
      if (!hasVisiblePopover()) scheduleClearIfClosed();
    }

    function queueRefresh() {
      if (refreshQueued) return;
      refreshQueued = true;
      requestAnimationFrame(refresh);
    }

    document.addEventListener("pointerdown", function (e) {
      if (!isWorkspaceEditor()) return;
      var target = e.target && e.target.closest ? e.target : null;
      if (!target || !target.closest(".ce-toolbar__plus, .ce-toolbar__settings-btn")) return;
      if (clearTimer) clearTimeout(clearTimer);
      promoteBlock(eventBlock(e));
      queueRefresh();
    }, true);

    document.addEventListener("focusin", function (e) {
      if (!isWorkspaceEditor()) return;
      var target = e.target && e.target.closest ? e.target : null;
      var block = target && target.closest("#editorjs .ce-block");
      if (block && hasVisiblePopover()) promoteBlock(block);
    }, true);

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") scheduleClearIfClosed();
    }, true);

    var observer = new MutationObserver(queueRefresh);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["class", "style"]
    });
  }

  /* Capture-phase interceptor — fires before Frappe's bubbling click on Search item */
  document.addEventListener("click", function (e) {
    var anchor = e.target.closest(".body-sidebar .item-anchor, .body-sidebar .sidebar-item");
    if (!anchor) return;
    var labelEl = anchor.querySelector(".sidebar-item-label");
    if (!labelEl) return;
    if (labelEl.textContent.trim().toLowerCase() === "search") {
      e.preventDefault();
      e.stopImmediatePropagation();
      var cp = window.solvronix_desk && window.solvronix_desk.cp;
      if (cp) { cp.open(); }
    }
  }, true);

  /* ────────────────────────────────────────────────────────────────────────────
     BOOT SEQUENCE
  ──────────────────────────────────────────────────────────────────────────── */
  frappe.provide("solvronix_desk");

  function sidebarReady(cb) {
    var start = Date.now();
    function check() {
      var $s = $(".body-sidebar").first();
      if ($s.length) {
        cb($s);
      } else if (Date.now() - start < 10000) {
        requestAnimationFrame(check);
      }
    }
    requestAnimationFrame(check);
  }

  function onDeskReady() {
    /* Setup Wizard should stay Frappe's clean, standalone onboarding flow —
       no theme chrome (toolbar/branding/etc.) until setup actually completes. */
    if (frappe.boot && !frappe.boot.setup_complete) return;

    injectDynamicTheme();
    injectBranding();
    setupTitleUpdate();
    injectTopToolbar();
    installWorkspaceBlockPickerLayerFix();

    sidebarReady(function () {
      injectSidebarCollapseToggle();
      injectSidebarBrandingHeader();   /* retry — branding may already be cached */
      injectIconRail();
      patchNativeSidebar();
      injectPoweredBy();
    });

    injectSetupGuide();

    if (frappe.router && frappe.router.on) {
      frappe.router.on("change", syncRailHighlight);
    }

    /* Move Frappe's native notification bell into toolbar after desktop page renders */
    setTimeout(moveNativeBell, 800);
    $(document).on("page-change", function () {
      injectIconRail();
      patchNativeSidebar();
      injectPoweredBy();
      injectSetupGuide();
      setTimeout(moveNativeBell, 400);
      setTimeout(syncRailHighlight, 0);
    });

    /* bootinfo.home_page owns the initial Smart Home redirect. Redirecting here
       can race Frappe's asynchronous deep-link parser and replace the target page. */
  }

  $(document).ready(onDeskReady);

  /* ────────────────────────────────────────────────────────────────────────────
     LIVE THEME UPDATE
     events.py publishes "st_theme_changed" via frappe.publish_realtime after
     Theme Settings is saved. All connected desk users receive it instantly.
  ──────────────────────────────────────────────────────────────────────────── */
  $(document).ready(function () {
    frappe.realtime.on("st_theme_changed", function (data) {
      if (data && data.refresh && !data.css) {
        frappe.call({
          method: "solvronix_desk.theme_api.get_resolved_theme_runtime",
          callback: function (response) {
            var runtime = response && response.message;
            if (!runtime) return;
            /* theme_runtime.js applies colours, mode and layout as one step */
            runtime.remote = true;
            window.dispatchEvent(new CustomEvent("st-theme-runtime-refresh", { detail: runtime }));
          },
        });
      }
      /* 1. Apply new CSS variables immediately — update in-place, no flash */
      var css = data && data.css;
      if (css) {
        window.stApplyThemeCss(css);
      }

      /* 2. Refresh branding header if company/logo changed */
      var branding = data && data.branding;
      if (branding) {
        ST._branding = branding;
        if (branding.favicon) {
          $('link[rel="shortcut icon"], link[rel="icon"]').attr("href", branding.favicon);
        }
        var old = document.getElementById("st-company-header");
        if (old) old.parentNode.removeChild(old);
        injectSidebarBrandingHeader();
        renderRailBrand();
      }

      /* 3. Subtle confirmation */
      frappe.show_alert({ message: frappe._("Theme updated"), indicator: "green" }, 2);
    });
  });

  /* ── ICON RAIL: APPLY LAYOUT CHANGES LIVE, NO RELOAD ────────────────────────
     frappe.boot.st_theme_config is only embedded once, at the last full page
     load — it never refreshes on its own during SPA navigation. Every other
     Theme Studio setting (colors, fonts) already applies live via CSS
     variables; sidebar layout needs its own patch since railEnabled() reads
     boot data, not CSS. Reuses the same "st-theme-runtime-refresh" event
     theme_runtime.js/chart_runtime.js already listen for — runtime.config
     already carries sidebar_layout/icon_rail_* since they're part of
     DEFAULT_CONFIG. */
  window.addEventListener("st-theme-runtime-refresh", function (event) {
    var runtime = event.detail;
    var config = runtime && runtime.config;
    if (!config) return;
    var cfg = (frappe.boot.st_theme_config = frappe.boot.st_theme_config || {});
    cfg.sidebar_layout = config.sidebar_layout;
    if (!runtime.preview) cfg.desk_layout = config.desk_layout;
    cfg.icon_rail_width = config.icon_rail_width;
    cfg.icon_rail_background = config.icon_rail_background;
    cfg.icon_rail_active_color = config.icon_rail_active_color;
    /* config is the fully resolved theme (theme_engine.resolve_config),
       so its identity fields are already protected against the profile-
       blanking bug — a more reliable branding source than relying solely
       on the ad-hoc "branding" payload the st_theme_changed socket event
       carries, which no other code path (schedule/user/role switches) sends. */
    ST._branding = {
      company_name: config.app_title || "",
      logo: config.company_logo || "",
      favicon: config.favicon || "",
      tagline: config.tagline || "",
    };
    injectIconRail();
    renderRailBrand();
    syncRailHighlight();
  });

  /* ── THEME SETTINGS FORM: LIVE APPLY ON SAVE ────────────────────────────────
     frappe.realtime can miss the event if the socket reconnects right as the
     user saves. This form hook fires synchronously on the same page — guaranteed.
  ──────────────────────────────────────────────────────────────────────────── */
  frappe.ui.form.on("Theme Settings", {
    after_save: function (frm) {
      /* Re-fetch the new CSS variables and inject them immediately */
      frappe.call({
        method: "solvronix_desk.api.get_theme_css",
        callback: function (r) {
          var css = r && r.message;
          if (!css) return;
          window.stApplyThemeCss(css);

          /* Refresh sidebar branding header with latest doc values */
          ST._branding = {
            company_name: frm.doc.company_name || "",
            logo:         frm.doc.logo         || "",
            favicon:      frm.doc.favicon       || "",
            tagline:      frm.doc.tagline       || "",
          };
          var old = document.getElementById("st-company-header");
          if (old) old.parentNode.removeChild(old);
          injectSidebarBrandingHeader();
          renderRailBrand();
          if (frm.doc.favicon) {
            $('link[rel="shortcut icon"], link[rel="icon"]').attr("href", frm.doc.favicon);
          }
        }
      });
    }
  });

  /* MutationObserver — re-applies sidebar patches after SPA nav re-renders it */
  var _observer = new MutationObserver(function (mutations) {
    if (mutations.some(function (m) { return m.addedNodes.length > 0; })) {
      patchNativeSidebar();
    }
  });
  if (document.body) {
    _observer.observe(document.body, { childList: true, subtree: false });
  } else {
    document.addEventListener("DOMContentLoaded", function () {
      _observer.observe(document.body, { childList: true, subtree: false });
    });
  }
})();
