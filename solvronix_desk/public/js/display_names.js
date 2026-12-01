/* ================================================================
   Solvronix Desk — App & module display names
   The admin's names (Theme Studio → "App & module names", sent as
   frappe.boot.st_display_names by display_names.py) replace the original
   app and module names wherever the Desk shows them.
     - Frappe already shows these names through __(); the server adds the
       pairs to frappe._messages, and this script makes __() prefer them in
       every language (a translated session keeps its own words otherwise).
     - Solvronix Desk's own navigation (rail, app grid, top bar, command
       palette) calls solvronix_desk.displayName(original) for the label
       and keeps the original name for routes and lookups.
   Nothing is renamed in the database; with no rows this script does nothing.
   ================================================================ */
(function () {
  "use strict";

  var ST = (window.solvronix_desk = window.solvronix_desk || {});
  var names = (window.frappe && frappe.boot && frappe.boot.st_display_names) || {};
  var has = Object.prototype.hasOwnProperty;

  function displayName(original) {
    var key = original == null ? "" : String(original);
    return has.call(names, key) ? names[key] : key;
  }

  ST.displayNames = names;
  ST.displayName = displayName;

  if (!Object.keys(names).length) return;

  if (window.frappe) {
    frappe._messages = frappe._messages || {};
    Object.keys(names).forEach(function (key) { frappe._messages[key] = names[key]; });
  }

  var original__ = window.__;
  if (typeof original__ === "function" && !original__.st_display_names) {
    var wrapped = function (txt, replace, context) {
      if (typeof txt === "string" && !context && has.call(names, txt)) {
        return original__.call(this, names[txt], replace);
      }
      return original__.apply(this, arguments);
    };
    wrapped.st_display_names = true;
    window.__ = wrapped;
  }
})();
