/* =============================================
   Solvronix Desk — Sidebar Enhancement v4
   Frappe v16 handles expand/collapse via
   .body-sidebar-container.expanded and
   localStorage("sidebar-expanded").
   This adds: tooltip-on-hover, chevron sync,
   and mirrors state to "st_sidebar_expanded".
   ============================================= */

(function () {
  "use strict";

  var ST = (window.solvronix_desk = window.solvronix_desk || {});

  ST.sidebar_enhance = {

    _tooltip: null,
    _pointer: "",

    init: function () {
      if (this._done) return;
      this._done = true;
      this._sync_localstorage();
      this._watch_pointer();
      this._setup_tooltips();
      this._mute_touch_tooltips();
      this._watch_state();
    },

    /* If user previously saved st_sidebar_expanded, mirror it to Frappe's key
       so the sidebar opens in the correct state on first load. */
    _sync_localstorage: function () {
      var stKey = localStorage.getItem("st_sidebar_expanded");
      if (stKey !== null) {
        localStorage.setItem("sidebar-expanded", stKey === "1" ? "1" : "0");
      }
    },

    /* Remember what the user points with. A tap also sends fake mouse events,
       so mouseenter alone cannot tell a finger from a mouse. Checked per event,
       not per device: a laptop can have both. */
    _watch_pointer: function () {
      var self = this;
      ["pointerover", "pointerdown"].forEach(function (name) {
        document.addEventListener(name, function (e) {
          self._pointer = e.pointerType || "";
        }, true);
      });
    },

    _is_touch: function () {
      return this._pointer === "touch";
    },

    /* Show label as tooltip when hovering a sidebar item in collapsed mode. */
    _setup_tooltips: function () {
      var self = this;
      var tip = document.createElement("div");
      tip.className = "st-sidebar-tooltip";
      document.body.appendChild(tip);
      this._tooltip = tip;

      function hide() {
        tip.classList.remove("visible");
      }

      $(document).on("mouseenter", ".standard-sidebar-item", function (e) {
        if (self._is_touch()) return;
        var container = document.querySelector(".body-sidebar-container");
        if (!container || container.classList.contains("expanded")) return;
        var label = this.querySelector(".sidebar-item-label");
        if (!label) return;
        var text = (label.textContent || "").trim();
        if (!text) return;
        tip.textContent = text;
        tip.style.top = (e.clientY - 12) + "px";
        tip.classList.add("visible");
      });

      $(document).on("mouseleave", ".standard-sidebar-item", hide);

      /* mouseleave never comes when the item is removed under the pointer
         (page change, menu closing), so anything that moves on hides it too. */
      $(document).on("page-change sidebar-expand sidebar_expand", hide);
      ["pointerdown", "click", "scroll"].forEach(function (name) {
        document.addEventListener(name, hide, { capture: true, passive: true });
      });
    },

    /* Frappe's hover tooltips on buttons stay open after a tap as well.
       Tooltips opened by a click or by code are left alone. */
    _mute_touch_tooltips: function () {
      var self = this;
      $(document).on("show.bs.tooltip", function (e) {
        if (!self._is_touch()) return;
        var tooltip = $(e.target).data("bs.tooltip");
        var trigger = (tooltip && tooltip.config && tooltip.config.trigger) || "hover";
        if (trigger.indexOf("hover") !== -1) e.preventDefault();
      });
    },

    /* Keep st_sidebar_expanded in sync whenever Frappe fires its events. */
    _watch_state: function () {
      $(document).on("sidebar_expand", function () {
        localStorage.setItem("st_sidebar_expanded", "1");
      });
      $(document).on("sidebar_collapse", function () {
        localStorage.setItem("st_sidebar_expanded", "0");
      });
    }
  };

  function tryInit() {
    setTimeout(function () {
      ST.sidebar_enhance.init();
    }, 600);
  }

  $(document).ready(tryInit);
  $(document).on("page-change", tryInit);

}());
