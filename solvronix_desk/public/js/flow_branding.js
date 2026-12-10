/* =============================================================================
   Solvronix Desk — /flow branding (Frappe 16.60+)
   flow_branding.py adds this script to Frappe's /flow chat page with
   window.st_flow_brand = {names, hide_vendor_links, logo, favicon, hide_apps}.
   The page is a separate app that writes "Flow" as fixed text, so names are
   applied to text nodes and attributes as the app renders. Only whole labels
   are renamed ("Flow", "ERPNext"), never words inside a chat message.
   Frappe mounts the chat as an island inside an open shadow root
   (div.frappe-island), so shadow roots are walked and watched too.
   hide_apps: the sidebar menu's Apps list is Desk plus frappe.apps.get_apps.
   That one call is answered with an empty list, so only Desk is offered. The
   script loads without defer, so fetch is wrapped before the island asks.
   ============================================================================= */
(function () {
  "use strict";

  var brand = window.st_flow_brand || {};
  var names = brand.names || {};
  var flowName = names.Flow || "";
  var vendorLogo = /\/assets\/frappe\/images\/(frappe-framework-logo|frappe-logo|flow)\.(svg|png)/;
  var ATTRS = ["aria-label", "alt", "title"];
  var OBSERVE = {
    childList: true, subtree: true, characterData: true,
    attributes: true, attributeFilter: ATTRS.concat(["placeholder", "src"]),
  };
  var watched = typeof WeakSet === "function" ? new WeakSet() : null;
  var observer = null;
  var APPS_METHOD = "/api/method/frappe.apps.get_apps";

  function isAppsCall(input) {
    var url = typeof input === "string" ? input : (input && input.url) || String(input || "");
    try {
      return new URL(url, window.location.href).pathname === APPS_METHOD;
    } catch (e) {
      return false;
    }
  }

  function filterApps() {
    if (!brand.hide_apps || typeof window.fetch !== "function" || typeof Response !== "function") return;
    var fetch = window.fetch;
    window.fetch = function (input) {
      if (isAppsCall(input)) {
        return Promise.resolve(new Response('{"message":[]}', {
          status: 200, headers: { "Content-Type": "application/json" },
        }));
      }
      return fetch.apply(this, arguments);
    };
  }
  filterApps();

  function renameText(node) {
    var text = node.nodeValue, label = text && text.trim();
    if (label && Object.prototype.hasOwnProperty.call(names, label)) {
      node.nodeValue = text.replace(label, names[label]);
    }
  }

  function renameElement(el) {
    ATTRS.forEach(function (attr) {
      var value = el.getAttribute && el.getAttribute(attr);
      if (value && Object.prototype.hasOwnProperty.call(names, value)) el.setAttribute(attr, names[value]);
    });
    /* "Ask Flow…" — the box placeholder names the assistant */
    if (flowName && el.placeholder && /\bFlow\b/.test(el.placeholder)) {
      el.placeholder = el.placeholder.replace(/\bFlow\b/, flowName);
    }
    if (brand.hide_vendor_links && brand.logo && el.tagName === "IMG" && vendorLogo.test(el.getAttribute("src") || "")) {
      el.setAttribute("src", brand.logo);
    }
  }

  /* A shadow root is walked once and then watched like the page. */
  function enterShadow(host) {
    var root = host.shadowRoot;
    if (!root || (watched && watched.has(root))) return;
    if (watched) watched.add(root);
    walk(root);
    if (observer) observer.observe(root, OBSERVE);
  }

  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) return renameText(root);
    if (root.nodeType !== 1 && root.nodeType !== 11) return;
    if (root.nodeType === 1) {
      renameElement(root);
      if (root.shadowRoot) enterShadow(root);
    }
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    var node;
    while ((node = walker.nextNode())) {
      if (node.nodeType === 3) {
        renameText(node);
      } else {
        renameElement(node);
        if (node.shadowRoot) enterShadow(node);
      }
    }
  }

  function fixTitle() {
    if (flowName && /\bFlow\b/.test(document.title)) {
      document.title = document.title.replace(/\bFlow\b/, flowName);
    }
  }

  function fixFavicon() {
    if (!brand.favicon) return;
    document.querySelectorAll('link[rel~="icon"]').forEach(function (link) {
      if (link.getAttribute("href") !== brand.favicon) link.setAttribute("href", brand.favicon);
    });
  }

  function start() {
    if (window.MutationObserver) {
      /* Renamed text no longer matches an original name, so the observer settles. */
      observer = new MutationObserver(function (records) {
        records.forEach(function (record) {
          if (record.type === "characterData") renameText(record.target);
          else if (record.type === "attributes") renameElement(record.target);
          else record.addedNodes.forEach(walk);
        });
        fixTitle();
      });
      observer.observe(document.documentElement, OBSERVE);
    }
    walk(document.body);
    fixTitle();
    fixFavicon();
    /* attachShadow fires no mutation: look for new islands while the page starts. */
    var tries = 0;
    var timer = setInterval(function () {
      document.querySelectorAll(".frappe-island").forEach(enterShadow);
      if (++tries >= 40) clearInterval(timer);
    }, 250);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
