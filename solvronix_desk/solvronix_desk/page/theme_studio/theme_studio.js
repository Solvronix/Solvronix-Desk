/* =============================================================================
   Solvronix Desk — Theme Studio
   Visual token editor, live Desk preview, profiles, history, and deployment.
   ============================================================================= */
frappe.provide("solvronix_desk");

/* ── 1. DECLARATIVE CONTROL SCHEMA ───────────────────────────────────────────
   One definition drives navigation, field rendering, search, and section reset. */
solvronix_desk.theme_studio_sections = [
	{
		id: "colors", title: "Main colours", index: "01",
		help: "Start with Brand / primary: most other colours follow it. The preview on the right changes as you edit. Nothing reaches your users until you click Publish theme.",
		description: "Core surfaces, content, links, borders, and semantic status colours.",
		controls: [
			["preferred_mode", "Theme mode", "select", ["Light", "Dark", "Auto"]],
			["brand_color", "Brand / primary", "color"], ["accent_color", "Accent", "color"],
			["page_background", "Page background", "color"], ["card_background", "Card background", "color"],
			["text_color", "Text", "color"], ["muted_text_color", "Muted text", "color"],
			["link_color", "Links", "color"], ["border_color", "Borders", "color"],
			["success_color", "Success", "color"], ["warning_color", "Warning", "color"],
			["error_color", "Error", "color"], ["info_color", "Info", "color"],
		],
	},
	{
		id: "navigation", title: "Navbar & sidebar", index: "02",
		help: "Colours and behaviour of the top bar and the left sidebar. Choose Icon Rail for a slim column of app icons. Publish theme to apply.",
		description: "Navigation colours, behaviour, width, icons, active states, and logo placement.",
		controls: [
			["navbar_background", "Top toolbar", "color"], ["toolbar_text_color", "Toolbar text (auto if empty)", "optional-color"],
			["sidebar_background", "Sidebar background", "color"], ["sidebar_text_color", "Sidebar text (auto if empty)", "optional-color"],
			["sidebar_icon_color", "Sidebar icons (auto if empty)", "optional-color"], ["sidebar_active_color", "Active menu", "color"],
			["sidebar_active_text_color", "Active menu text (auto if empty)", "optional-color"],
			["sidebar_hover_color", "Menu hover", "color"], ["sidebar_width", "Expanded width", "range", 200, 360, "px"],
			["sidebar_mode", "Initial sidebar", "select", ["Compact", "Expanded"]],
			["sidebar_auto_collapse", "Auto-collapse on mouse leave", "check"],
			["sidebar_layout", "Sidebar layout", "select", ["Tree", "Icon Rail"]],
			["icon_rail_width", "Icon rail width", "range", 60, 120, "px"],
			["icon_rail_background", "Icon rail background (auto if empty)", "optional-color"],
			["icon_rail_active_color", "Icon rail active colour (auto if empty)", "optional-color"],
			["logo_size", "Logo size", "range", 16, 64, "px"], ["logo_position", "Logo position", "select", ["Left", "Center"]],
		],
	},
	{
		id: "menus", title: "Navigation & menus", index: "03",
		help: "The three switches save the moment you click them and change the menus for every user; the page then reloads. App & module names, the form option and the assistant-page option below apply when you click Publish theme. Hide installed apps leaves only a Desk link in the assistant page's Apps menu, so it no longer lists ERPNext, HR and your other apps. Nothing is renamed in the database.",
		description: "How the menus are arranged, which apps show, and what your apps and modules are called.",
		/* "site-switch" saves on click: [key, label, "site-switch", what-changes note, needs the 16.50 dock] */
		controls: [
			["grouped_finance_menus", "Grouped finance menus", "site-switch",
				"Accounts loses Sales/Purchase Invoice, Banking, Taxes, Budget and setup pages; they move to new Invoicing, Banking, Taxes, Budget and Accounts Setup apps.", true],
			["show_erpnext_crm", "Show ERPNext CRM in navigation", "site-switch",
				"Leads, Opportunities and the rest of ERPNext's CRM module appear in the ERPNext dock and the Icon Rail.", true],
			["show_announcements", "Show feature announcements", "site-switch",
				"System Managers see a short \"New in this version\" note after an update."],
			["", "Applied when you publish the theme", "heading"],
			["display_names_enabled", "Use my own app & module names", "check"],
			["display_names", "App & module names", "name-map"],
			["progressive_forms", "Collapse optional fields on saved forms (Show / Hide button)", "check"],
			["flow_hide_apps", "Hide installed apps on the assistant page (/flow)", "check",
				"The assistant page's Apps menu offers only a way back to Desk, not ERPNext, HR and your other apps (Frappe 16.60+)."],
		],
	},
	{
		id: "controls", title: "Buttons & fields", index: "04",
		help: "Buttons, inputs, checkboxes and focus colours. Keep the focus colour easy to see for people who use the keyboard.",
		description: "Buttons, inputs, focus treatment, dropdowns, toggles, and disabled states.",
		controls: [
			["primary_button_color", "Primary button", "color"], ["secondary_button_color", "Secondary button", "color"],
			["secondary_button_text", "Secondary button text", "color"], ["button_radius", "Button radius", "range", 0, 24, "px"],
			["button_height", "Button height", "range", 26, 52, "px"], ["button_padding", "Horizontal padding", "range", 6, 30, "px"],
			["input_background", "Input background", "color"], ["input_border_color", "Input border", "color"],
			["focus_color", "Focus colour", "color"], ["checkbox_color", "Checkbox & toggle", "color"],
			["dropdown_background", "Dropdown background", "color"], ["readonly_background", "Read-only background", "color"],
			["disabled_opacity", "Disabled opacity", "range", 20, 80, "%"],
		],
	},
	{
		id: "typography", title: "Typography", index: "05",
		help: "Font, sizes and line height. A web font URL must point to a stylesheet, for example a Google Fonts link.",
		description: "Font family, scale, weights, line-height, labels, tables, and web fonts.",
		controls: [
			["font_family", "Font family", "text"],
			["custom_font_url", "Google / local font stylesheet URL", "text"],
			["base_font_px", "Base font size", "range", 11, 20, "px"],
			["heading_scale", "Heading scale", "range", 100, 180, "%"],
			["font_weight", "Body weight", "select", [300, 400, 500, 600, 700]],
			["line_height", "Line height", "range", 120, 200, "%"],
			["label_font_size", "Form label size", "range", 10, 16, "px"],
			["table_font_size", "Table / report size", "range", 10, 18, "px"],
		],
	},
	{
		id: "data", title: "Cards, lists & tables", index: "06",
		help: "Cards, list rows and report tables. Compact density fits more rows on the screen.",
		description: "Card depth, table rhythm, row states, report grids, and display density.",
		controls: [
			["shadow_style", "Card shadow", "select", ["None", "Soft", "Elevated"]],
			["card_radius", "Card radius", "range", 0, 30, "px"],
			["list_row_height", "List row height", "range", 28, 64, "px"],
			["alternate_row_color", "Alternate row", "color"], ["table_header_color", "Table header", "color"],
			["selected_row_color", "Selected row", "color"], ["row_hover_color", "Row hover", "color"],
			["density", "Display density", "select", ["Comfortable", "Compact"]],
			["report_grid_color", "Report grid lines", "color"],
		],
	},
	{
		id: "workspace", title: "Workspace & dashboard", index: "07",
		help: "Workspace cards, shortcuts, number cards and charts. Chart System lets you restyle every chart or a single one.",
		description: "Workspace cards, shortcuts, number cards, charts, icons, width, and empty states.",
		controls: [
			["workspace_card_color", "Workspace cards", "color"], ["shortcut_style", "Shortcut design", "select", ["Solid", "Outline", "Soft"]],
			["number_card_color", "Number cards", "color"], ["chart_background", "Chart background", "color"],
			["chart_palette", "Chart palette", "palette"], ["module_icon_style", "Module icons", "select", ["Plain", "Tinted", "Solid"]],
			["workspace_width", "Workspace width", "range", 900, 1920, "px"],
			["empty_state_style", "Empty states", "select", ["Minimal", "Illustrated"]],
		],
	},
	{
		id: "features", title: "Smart Home & features", index: "08",
		help: "Turn optional Desk features on or off for the whole site.",
		description: "Choose the optional Desk experiences available across the site.",
		controls: [
			["enable_smart_home", "Enable Smart Home as the default Desk page", "check"],
			["enable_command_palette", "Enable Command Palette (Ctrl+K)", "check"],
		],
	},
	{
		id: "branding", title: "Login & branding", index: "09",
		help: "Your logo, name and login page. Hide Frappe links removes vendor help and promotions; add your own documentation and support links instead.",
		description: "Company identity, login artwork, messages, favicon, footer, and platform credit.",
		controls: [
			["company_logo", "Company logo", "attach-image"], ["favicon", "Favicon", "attach-image"],
			["app_title", "Company / app name", "text"], ["tagline", "Tagline", "text"],
			["login_bg_image", "Login background image", "attach-image"],
			["login_background", "Login background", "color"], ["login_gradient_to", "Gradient end", "color"],
			["login_gradient_angle", "Gradient angle", "range", 0, 360, "°"],
			["login_card_opacity", "Login card opacity", "range", 55, 100, "%"],
			["login_heading", "Welcome heading", "text"], ["login_description", "Welcome description", "textarea"],
			["footer_text", "Footer text", "text"], ["hide_powered", "Hide “Powered by Frappe”", "check"],
			["hide_vendor_links", "Hide Frappe links, promotions and help", "check"],
			["help_url", "Your documentation URL (https://)", "text"], ["support_url", "Your support URL (https://)", "text"],
		],
	},
	{
		id: "layout", title: "Layout", index: "10",
		help: "Page width, spacing and form behaviour. Each option shows right away in the preview.",
		description: "Page width, spacing, global shape, sticky regions, and compact forms.",
		controls: [
			["desk_layout", "Desk layout", "select", ["Standard", "Workspace"]],
			["layout_mode", "Page layout", "select", ["Full Width", "Boxed"]],
			["page_margin", "Page margins", "range", 0, 64, "px"],
			["form_column_gap", "Form column gap", "range", 8, 48, "px"],
			["section_spacing", "Section spacing", "range", 8, 64, "px"],
			["corner_radius", "Global radius", "range", 0, 24, "px"],
			["header_height", "Toolbar height", "range", 32, 64, "px"],
			["sticky_navbar", "Sticky top toolbar", "check"], ["sticky_form_toolbar", "Sticky form toolbar", "check"],
			["compact_forms", "Compact forms", "check"],
			["grid_row_slide_panel", "Slide-in child table row editor", "check"],
			["activity_panel", "Activity side panel on forms (wide screens)", "check"],
			["stat_buttons", "Stat buttons (linked-document counts) on forms", "check"],
			["dashboard_filter", "Dashboard date filter on workspaces", "check"],
			["quick_entry_save_new", "Save & New in quick-entry pop-ups", "check"],
			["invoice_tabs", "Sales | Purchase tabs on invoice lists", "check"],
		],
	},
	{
		id: "accessibility", title: "Accessibility", index: "11",
		help: "Contrast checks and helpers. Block publish when WCAG AA fails stops a theme with hard-to-read colours from going live.",
		description: "WCAG checks, high contrast, large text, focus visibility, and colour-blind palettes.",
		controls: [
			["high_contrast", "High-contrast mode", "check"], ["large_text", "Large text mode", "check"],
			["focus_outline_width", "Focus outline", "range", 1, 5, "px"],
			["colorblind_palette", "Status palette", "select", ["Default", "Deuteranopia", "Protanopia", "Tritanopia"]],
			["enforce_wcag", "Block publish when WCAG AA fails", "check"],
		],
	},
	{
		id: "advanced", title: "Developer options", index: "12",
		help: "Custom CSS, JavaScript and rules for trusted administrators. A mistake here can break the Desk: use Profiles & deployment, Version history to restore a working theme.",
		description: "Power tools for trusted administrators. Invalid rules can affect Desk functionality.",
		controls: [
			["custom_css", "Custom CSS", "code-css"], ["enable_custom_js", "Enable custom JavaScript", "check"],
			["custom_js", "Custom JavaScript", "code-js"], ["custom_variables", "Custom CSS variables (JSON)", "json"],
			["scoped_rules", "Scoped rules (JSON)", "json"],
			["class_mappings", "Class mappings (JSON)", "json"], ["raw_theme_json", "Raw theme JSON", "raw-json"],
		],
	},
	{
		id: "operations", title: "Profiles & deployment", index: "13",
		help: "Save and apply theme profiles, choose who gets which theme (users, roles, companies), restore an earlier version, schedule a theme, or clear the theme cache.",
		description: "Presets, drafts, assignments, versions, import/export, scheduling, and cache controls.",
		controls: [["operations", "Operations", "operations"]],
	},
];

/* Same list as theme_engine.SITE_POLICY_FIELDS: site rules a theme profile never changes. */
solvronix_desk.SITE_POLICY_FIELDS = [
	"display_names_enabled", "display_names", "hide_vendor_links",
	"help_url", "support_url", "hide_powered", "progressive_forms", "flow_hide_apps",
];

/* Assignment pick-lists <-> the {target: profile id} maps the server stores. */
solvronix_desk.assignment_map_to_rows = function (map) {
	return Object.keys(map || {}).sort().map(function (target) {
		return { target: target, profile: map[target] };
	});
};

solvronix_desk.assignment_rows_to_map = function (rows) {
	var map = {}, duplicate = "";
	(rows || []).forEach(function (row) {
		var target = String((row && row.target) || "").trim(), profile = String((row && row.profile) || "").trim();
		if (!target || !profile) return;
		if (Object.prototype.hasOwnProperty.call(map, target) && !duplicate) duplicate = target;
		map[target] = profile;
	});
	return { map: map, duplicate: duplicate };
};

/* Built-in profiles introduced by the current major release ("New" badge). */
var ST_NEW_PROFILES = ["builtin-workspace"];

/* ── 2. FRAPPE PAGE LIFECYCLE ────────────────────────────────────────────────
   Preserve unsaved local edits across SPA page shows; remove preview on leave. */
frappe.pages["theme-studio"].on_page_load = function (wrapper) {
	var page = frappe.ui.make_app_page({
		parent: wrapper,
		title: __("Theme Studio"),
		single_column: true,
	});
	var studio = new solvronix_desk.ThemeStudio(wrapper, page);
	frappe.pages["theme-studio"].studio = studio;
	studio.load();
};

frappe.pages["theme-studio"].on_page_show = function () {
	var studio = frappe.pages["theme-studio"].studio;
	if (studio) {
		if (!studio.page_active) {
			studio.page_active = true;
			studio.lifecycle_generation = (studio.lifecycle_generation || 0) + 1;
		}
		if ((!studio.config || !studio.state) && typeof studio._request_initial_state === "function") {
			studio._request_initial_state();
		} else {
			studio.refresh_if_clean();
		}
		if (studio.dirty) studio.apply();
		studio._resume_workspace_preview();
		if (studio.state) studio._load_requested_profile();
	}
};

frappe.pages["theme-studio"].on_page_hide = function () {
	var studio = frappe.pages["theme-studio"].studio;
	if (studio) {
		studio.page_active = false;
		studio.lifecycle_generation = (studio.lifecycle_generation || 0) + 1;
		studio.state_request_active = false;
		studio.state_request_generation = (studio.state_request_generation || 0) + 1;
		clearTimeout(studio.preview_timer);
		studio.preview_timer = null;
		studio.remove_draft();
		studio._pause_workspace_preview();
	}
};

/* ── 3. STUDIO CONTROLLER / SERVER STATE ───────────────────────────────────── */
solvronix_desk.ThemeStudio = class ThemeStudio {
	constructor(wrapper, page) {
		this.wrapper = $(wrapper);
		this.page = page;
		this.config = null;
		this.saved = null;
		this.history = [];
		this.future = [];
		this.dirty = false;
		this.dragged = null;
		this.state = null;
		this.active_section = this._requested_section() || "colors";
		this.active_profile = "";
		this.published_profile = "";
		this.selected_inspector = null;
		this.selected_chart_id = null;
		this.selected_chart_preview_kind = null;
		this.selected_chart_preview_element = null;
		this.selected_chart_preview_data = null;
		this.chart_preview_request_generation = 0;
		this.chart_invalid = Object.create(null);
		this.effective_visual_config = null;
		this.preview_timer = null;
		this.page_active = true;
		this.lifecycle_generation = 1;
		this.state_request_active = false;
		this.state_request_generation = 0;
		this.workspace_groups = [];
		this.workspace_routes = Object.create(null);
		this.workspace_preview_css = "";
		this.workspace_url = "";
		this.workspace_load_generation = 0;
		this.workspace_request_active = false;
		this.workspace_paused = false;
		this.original_dark = document.documentElement.getAttribute("data-theme") === "dark";
		this.original_mode = window.stGetAppliedThemeMode ? window.stGetAppliedThemeMode() : (this.original_dark ? "dark" : "light");
	}

	/* Load the resolved profile, published baseline, flags, and deployment data. */
	load() {
		var self = this;
		this.page.set_primary_action(__("Publish theme"), function () { self.save(); }, "check");
		this.page.add_menu_item(__("Open raw Theme Settings"), function () {
			try { sessionStorage.setItem("st_allow_raw_theme_settings", "1"); } catch (e) {}
			frappe.set_route("Form", "Theme Settings");
		});
		this.page.add_menu_item(__("Reset to saved"), function () { self.reset(); });
		this.$root = $('<div class="sts-loading"><div class="sts-loader"></div><span>' +
			__("Preparing your studio…") + "</span></div>").appendTo(this.wrapper.find(".page-content"));

		this._request_initial_state();
	}

	_request_initial_state() {
		if (!this.page_active || this.state_request_active) return false;
		var self = this;
		var generation = this.lifecycle_generation;
		var requestGeneration = (this.state_request_generation || 0) + 1;
		this.state_request_generation = requestGeneration;
		this.state_request_active = true;
		frappe.call({
			method: "solvronix_desk.theme_api.get_theme_studio_state",
			callback: function (r) {
				if (
					!self.page_active || generation !== self.lifecycle_generation ||
					requestGeneration !== self.state_request_generation
				) return;
				self.state_request_active = false;
				if (!r.message) return;
				self.state = r.message;
				self.config = self._clone(r.message.config);
				self.saved = self._clone(r.message.published);
				self.active_profile = (r.message.flags && r.message.flags.active_profile) || "";
				self.published_profile = self.active_profile;
				self.dirty = JSON.stringify(self.config) !== JSON.stringify(self.saved);
				self.render();
				self._load_requested_profile();
			},
			error: function () {
				if (
					!self.page_active || generation !== self.lifecycle_generation ||
					requestGeneration !== self.state_request_generation
				) return;
				self.state_request_active = false;
				self.$root.html('<div class="sts-error">' + __("Theme Studio could not be loaded.") + "</div>");
			},
		});
		return true;
	}

	/* External changes are safe to pull only when no local draft would be lost. */
	refresh_if_clean() {
		if (!this.page_active || !this.config || this.dirty) return;
		var self = this, generation = this.lifecycle_generation;
		frappe.call({
			method: "solvronix_desk.theme_api.get_theme_studio_state",
			callback: function (r) {
				if (!self.page_active || generation !== self.lifecycle_generation) return;
				if (!r.message) return;
				self.state = r.message;
				self.config = self._clone(r.message.config);
				self.saved = self._clone(r.message.published);
				self.active_profile = (r.message.flags && r.message.flags.active_profile) || "";
				self.published_profile = self.active_profile;
				self.apply();
			},
		});
	}

	/* ── 4. EDITOR SHELL / CONTROL FACTORIES ─────────────────────────────────
	   Render from the schema, then cache nodes updated repeatedly by preview. */
	render() {
		this.$root.off();
		this.$root.removeClass("sts-loading").addClass("st-theme-studio")
			.attr("data-sts-pane", this.mobile_pane || "controls").html(
			'<div class="sts-pane-switch" role="tablist" aria-label="' + __("Theme Studio view") + '">' +
				'<button type="button" role="tab" data-sts-pane="controls">' + __("Controls") + "</button>" +
				'<button type="button" role="tab" data-sts-pane="preview">' + __("Preview") + "</button>" +
			"</div>" +
			'<aside class="sts-controls">' +
				'<div class="sts-eyebrow">' + __("DESIGN SYSTEM") + "</div>" +
				'<h2>' + __("Make it unmistakably yours.") + "</h2>" +
				'<p class="sts-intro">' + __("Every theme token, assignment, and deployment control in one place.") + "</p>" +
				this._profile_bar_html() +
				'<div class="sts-control-search"><span>⌕</span><input type="search" id="sts-control-search" placeholder="' + __("Search theme controls…") + '"></div>' +
				this._tabs_html() +
				'<div class="sts-control-panels">' + this._sections_html() + "</div>" +
			"</aside>" +
			'<main class="sts-workbench">' +
				'<div class="sts-toolbar">' +
					'<div class="sts-device-switch" role="group" aria-label="' + __("Preview size") + '">' +
						'<button class="active" data-device="desktop" title="' + __("Desktop") + '">' + this._icon("desktop") + "</button>" +
						'<button data-device="tablet" title="' + __("Tablet") + '">' + this._icon("tablet") + "</button>" +
						'<button data-device="mobile" title="' + __("Mobile") + '">' + this._icon("mobile") + "</button>" +
					"</div>" +
					'<div class="sts-scene-switch" role="group">' +
						'<button class="active" data-preview-scene="dashboard">' + __("Dashboard") + "</button>" +
						'<button data-preview-scene="form">' + __("Form") + "</button>" +
						'<button data-preview-scene="table">' + __("Table") + "</button>" +
						'<button data-preview-scene="login">' + __("Login") + "</button>" +
						'<button data-preview-scene="workspace">' + __("Workspace") + "</button>" +
						'<button data-preview-scene="charts">' + __("Charts") + "</button>" +
					"</div>" +
					this._workspace_selector_html(this.workspace_groups) +
					'<div class="sts-toolbar-note"><i></i>' + __("Live preview") + "</div>" +
					'<button class="sts-compare-btn" data-action="compare">' + __("Compare with default") + "</button>" +
					'<button class="sts-draft-btn" data-action="save-draft">' + __("Save draft") + "</button>" +
					'<div class="sts-history">' +
						'<button data-action="undo" title="' + __("Undo") + '">' + this._icon("undo") + "</button>" +
						'<button data-action="redo" title="' + __("Redo") + '">' + this._icon("redo") + "</button>" +
					"</div>" +
				"</div>" +
				'<div class="sts-stage">' +
					'<div class="sts-viewer-note" role="status" hidden></div>' +
					'<div class="sts-preview-frame" id="st-theme-studio-preview">' +
						'<div class="sts-browser-bar"><span></span><span></span><span></span><div class="sts-browser-address">' +
							'<img data-favicon-preview alt="" hidden><span><b data-app-title>Solvronix Desk</b>' +
							'<small data-app-tagline>desk.solvronix.local</small></span></div></div>' +
						this._navbar_html() +
						'<div class="sts-app-shell">' +
							this._sidebar_html() +
							'<div class="sts-preview-main">' +
								'<div class="sts-preview-page">' +
									'<div class="sts-scene active" data-scene="dashboard">' +
										'<div class="sts-preview-heading" data-inspector="dashboard.heading"><div><small>' + __("WORKSPACE") + '</small><h3>' + __("Good morning, Ayesha") + '</h3></div><button>' + __("Create new") + "</button></div>" +
										'<div class="sts-drop-hint">' + this._icon("move") + __("Drag cards to rearrange your layout") + "</div>" +
										'<div class="sts-empty-state"><i>◇</i><span>' + __("No pending approvals") + "</span></div>" +
										'<div class="sts-canvas" id="sts-canvas"></div>' +
									"</div>" +
									this._form_scene_html() +
									this._table_scene_html() +
									this._login_scene_html() +
									this._charts_scene_html() +
								"</div>" +
							"</div>" +
						"</div>" +
						this._workspace_scene_html() +
					"</div>" +
				"</div>" +
				'<section class="sts-context-inspector" id="sts-context-inspector" aria-live="polite"></section>' +
			"</main>"
		);
		this.$preview = this.$root.find("#st-theme-studio-preview");
		this.$canvas = this.$root.find("#sts-canvas");
		this.$inspector = this.$root.find("#sts-context-inspector");
		this.$workspace_scene = this.$root.find(".sts-workspace-preview");
		this.$workspace_iframe = this.$root.find("#sts-workspace-iframe");
		this.bind();
		this._show_pane(this.mobile_pane || "controls");
		this._sync_profile_actions();
		this.render_blocks();
		this._render_inspector();
		this.apply();
		this._load_workspaces();
		this.$root.toggleClass("is-dirty", this.dirty);
	}

	/* Profile controls adapt to built-in versus user-created theme ownership. */
	_profile_bar_html() {
		var self = this;
		var profiles = (this.state && this.state.profiles) || [];
		return '<div class="sts-profile-bar"><label class="sts-label">' + __("Theme profile") + '</label><div class="sts-profile-select-row">' +
			'<select id="sts-profile-select"><option value=""' + (!self.active_profile ? " selected" : "") + ">" + __("Current custom theme") + "</option>" + profiles.map(function (profile) {
				return '<option value="' + self._esc(profile.id) + '"' +
					(profile.id === self.active_profile ? " selected" : "") + ">" +
					self._esc(profile.name) + (profile.builtin ? " · " + __("Built-in") : "") +
					(ST_NEW_PROFILES.indexOf(profile.id) !== -1 ? " · " + __("New") : "") + "</option>";
			}).join("") + '</select><button type="button" data-profile-action="apply" title="' + __("Load selected profile") + '">' + __("Load") + "</button></div>" +
			'<div class="sts-profile-actions">' +
				'<button type="button" data-profile-action="create">' + __("Save as new") + "</button>" +
				'<button type="button" data-profile-action="update">' + __("Update") + "</button>" +
				'<button type="button" data-profile-action="duplicate">' + __("Duplicate") + "</button>" +
				'<button type="button" data-profile-action="rename">' + __("Rename") + "</button>" +
				'<button type="button" data-profile-action="delete">' + __("Delete") + "</button>" +
			"</div></div>";
	}

	/* Preview elements map to existing schema keys, keeping the contextual
	   inspector and full category panels on one canonical configuration model. */
	_inspector_catalog() {
		var catalog = {
			"navigation.toolbar": { title: "Top toolbar", scene: "Global", keys: ["navbar_background", "toolbar_text_color", "header_height", "sticky_navbar"] },
			"navigation.sidebar": { title: "Sidebar", scene: "Global", keys: ["sidebar_background", "sidebar_text_color", "sidebar_icon_color", "sidebar_active_color", "sidebar_hover_color", "sidebar_width", "sidebar_mode", "sidebar_layout", "icon_rail_width", "icon_rail_background", "icon_rail_active_color"] },
			"dashboard.heading": { title: "Dashboard heading", scene: "Dashboard", keys: ["page_background", "text_color", "heading_scale", "primary_button_color", "button_radius"] },
			"dashboard.metrics": { title: "Number cards", scene: "Dashboard", keys: ["number_card_color", "text_color", "muted_text_color", "card_radius", "shadow_style"] },
			"dashboard.chart": { title: "Chart card", scene: "Dashboard", keys: ["chart_background", "chart_palette", "text_color", "card_radius", "shadow_style"] },
			"dashboard.activity": { title: "Activity card", scene: "Dashboard", keys: ["workspace_card_color", "text_color", "muted_text_color", "border_color", "card_radius"] },
			"dashboard.shortcuts": { title: "Quick actions", scene: "Dashboard", keys: ["workspace_card_color", "shortcut_style", "primary_button_color", "button_radius", "card_radius"] },
			"workspace.background": { title: "Workspace background", scene: "Workspace", keys: ["page_background", "text_color", "muted_text_color"] },
			"workspace.card": { title: "Workspace card", scene: "Workspace", keys: ["workspace_card_color", "text_color", "muted_text_color", "border_color", "card_radius", "shadow_style"] },
			"workspace.text": { title: "Workspace text", scene: "Workspace", keys: ["text_color", "muted_text_color", "link_color"] },
			"workspace.button": { title: "Workspace button", scene: "Workspace", keys: ["primary_button_color", "secondary_button_color", "secondary_button_text", "button_radius", "shadow_style"] },
			"form.heading": { title: "Form heading", scene: "Form", keys: ["page_background", "text_color", "heading_scale", "primary_button_color", "button_radius"] },
			"form.card": { title: "Form card", scene: "Form", keys: ["card_background", "border_color", "card_radius", "shadow_style", "section_spacing"] },
			"form.fields": { title: "Form fields", scene: "Form", keys: ["input_background", "input_border_color", "focus_color", "readonly_background", "label_font_size", "button_radius", "button_height", "form_column_gap"] },
			"form.actions": { title: "Form actions", scene: "Form", keys: ["primary_button_color", "secondary_button_color", "secondary_button_text", "button_radius", "button_height", "button_padding"] },
			"table.heading": { title: "Table heading", scene: "Table", keys: ["page_background", "text_color", "heading_scale", "primary_button_color", "button_radius"] },
			"table.grid": { title: "Data table", scene: "Table", keys: ["table_header_color", "alternate_row_color", "selected_row_color", "row_hover_color", "list_row_height", "table_font_size", "border_color", "card_radius"] },
			"table.status": { title: "Status badges", scene: "Table", keys: ["success_color", "warning_color", "error_color", "info_color", "colorblind_palette"] },
			"login.background": { title: "Login background", scene: "Login", keys: ["login_bg_image", "login_background", "login_gradient_to", "login_gradient_angle"] },
			"login.branding": { title: "Login branding", scene: "Login", keys: ["company_logo", "app_title", "login_heading", "login_description"] },
			"login.card": { title: "Login card", scene: "Login", keys: ["card_background", "text_color", "muted_text_color", "login_card_opacity", "card_radius", "shadow_style"] },
			"login.fields": { title: "Login fields", scene: "Login", keys: ["input_background", "input_border_color", "focus_color", "label_font_size", "button_radius", "button_height"] },
			"login.button": { title: "Login button", scene: "Login", keys: ["accent_color", "button_radius", "button_height", "button_padding"] },
			"login.footer": { title: "Login footer", scene: "Login", keys: ["footer_text", "hide_powered", "muted_text_color"] },
		};
		var selection = this.workspace_selection;
		if (selection && selection.id === "workspace.button" && selection.variant === "shortcut") {
			catalog["workspace.button"] = {
				title: "Workspace shortcut", scene: "Workspace",
				keys: ["brand_color", "shortcut_style", "card_background", "card_radius", "shadow_style"],
			};
		}
		if (selection && selection.id === "workspace.card" && selection.variant === "number-card") {
			catalog["workspace.card"] = {
				title: "Number card", scene: "Workspace",
				keys: ["number_card_color", "text_color", "muted_text_color", "border_color", "card_radius", "shadow_style"],
			};
		}
		return catalog;
	}

	_definition_for(key) {
		var definition = null;
		solvronix_desk.theme_studio_sections.some(function (section) {
			definition = section.controls.find(function (item) { return item[0] === key; }) || null;
			return !!definition;
		});
		return definition;
	}

	_section_for_key(key) {
		var section = solvronix_desk.theme_studio_sections.find(function (item) {
			return item.controls.some(function (definition) { return definition[0] === key; });
		});
		return section && section.id;
	}

	_render_inspector() {
		if (!this.$inspector || !this.$inspector.length) return;
		if ((this.selected_inspector === "workspace.chart" || this.selected_inspector === "charts.chart") &&
			(this.selected_chart_id || this.selected_inspector === "charts.chart")) {
			this._render_chart_inspector();
			return;
		}
		var item = this._inspector_catalog()[this.selected_inspector];
		if (!item) {
			this.selected_inspector = null;
			this.$inspector.removeClass("is-open").empty().removeAttr("data-side style");
			this.$preview && this.$preview.find(".is-inspected").removeClass("is-inspected");
			return;
		}
		var self = this;
		var controls = item.keys.map(function (key) {
			var definition = self._definition_for(key);
			return definition ? self._render_control(definition, "inspector") : "";
		}).join("");
		var section = this._section_for_key(item.keys[0]);
		this.$inspector.addClass("is-open").html(
			'<div class="sts-inspector-head"><div><small>' + __(item.scene) + '</small><b>' + __(item.title) +
			'</b></div><button type="button" data-inspector-close title="' + __("Close inspector") + '">×</button></div>' +
			'<p>' + __("Changes apply instantly to the preview and published theme.") + '</p><div class="sts-inspector-controls">' +
			controls + '</div><button type="button" class="sts-inspector-more" data-open-control-section="' + section + '">' +
			__("Open full settings section") + "</button>"
		);
		this._restore_inspector_highlight();
	}

	_render_chart_inspector() {
		var self = this;
		var entry = ((this.state && this.state.chart_registry) || []).find(function (item) { return item.id === self.selected_chart_id; }) || {};
		var runtimeCapability = this.workspace_selection && this.workspace_selection.capabilities;
		var capability = runtimeCapability || (entry.family === "number_card" ? "sparkline" : "full");
		var individual = !!this.selected_chart_id;
		var label = entry.label || entry.title || (individual ? this.selected_chart_id : __("Global chart preview"));
		this.$inspector.addClass("is-open").html(
			'<div class="sts-inspector-head"><div><small>' + __(individual ? "Individual chart" : "Global chart defaults") + '</small><b>' + this._esc(label) +
			'</b></div><button type="button" data-inspector-close title="' + __("Close inspector") + '">×</button></div>' +
			'<p>' + __("Only explicit overrides are stored. Reset a property to inherit the global chart value.") + '</p><div class="sts-inspector-controls sts-chart-controls">' +
			this._chart_controls_html(individual ? "individual" : "global", this.selected_chart_id || "", capability) +
			(individual ? this._chart_series_controls_html(this.selected_chart_id, (this.workspace_selection && this.workspace_selection.series) || []) : "") +
			'</div>' + (individual ? '<button type="button" class="sts-inspector-more" data-reset-chart="' + this._esc(this.selected_chart_id) + '">' + __("Reset this chart to global defaults") + "</button>" : "")
		);
		this._restore_inspector_highlight();
	}

	/* Phones (≤760px) show one pane at a time: the settings rail or the
	   preview. Above that both panes sit side by side and the switch is hidden. */
	_show_pane(name) {
		var pane = name === "preview" ? "preview" : "controls";
		this.mobile_pane = pane;
		var root = this.$root && this.$root[0];
		if (!root || typeof root.querySelectorAll !== "function") return;
		root.setAttribute("data-sts-pane", pane);
		Array.prototype.forEach.call(root.querySelectorAll(".sts-pane-switch [data-sts-pane]"), function (button) {
			var active = button.getAttribute("data-sts-pane") === pane;
			button.classList.toggle("active", active);
			button.setAttribute("aria-selected", active ? "true" : "false");
		});
		this._fit_preview();
	}

	/* The preview is drawn at a real device width (690/780/390px). When the
	   stage is narrower, zoom the frame down instead of scrolling it sideways. */
	_fit_preview() {
		var frame = this.$preview && this.$preview[0];
		var root = this.$root && this.$root[0];
		var stage = root && typeof root.querySelector === "function" ? root.querySelector(".sts-stage") : null;
		if (!frame || !stage || typeof window.getComputedStyle !== "function") return;
		var frames = Array.prototype.slice.call(stage.querySelectorAll(".sts-preview-frame"));
		frames.forEach(function (item) { item.style.zoom = ""; });
		if (!stage.clientWidth) return;
		/* Side-by-side comparison only happens on wide screens (CSS stacks it
		   below 1050px), where both frames already fit. */
		if (stage.classList.contains("is-comparing") && !(window.matchMedia && window.matchMedia("(max-width: 1050px)").matches)) return;
		var device = frame.getAttribute("data-device") || "desktop";
		var natural = { tablet: 780, mobile: 390 }[device] || 690;
		var styles = window.getComputedStyle(stage);
		var avail = stage.clientWidth - (parseFloat(styles.paddingLeft) || 0) - (parseFloat(styles.paddingRight) || 0);
		if (!(avail > 0 && avail < natural)) return;
		var zoom = String(Math.floor((avail / natural) * 1000) / 1000);
		frames.forEach(function (item) { item.style.zoom = zoom; });
	}

	/* Keep the contextual editor beside its selected preview item. It prefers
	   the right edge, falls back to the left, and stays inside the viewport. */
	_position_inspector(element) {
		if (!element || !this.$inspector || !this.$inspector.hasClass("is-open")) return;
		if (window.matchMedia && window.matchMedia("(max-width: 760px)").matches) {
			this.$inspector.attr("data-side", "sheet").css({ left: "", top: "", width: "", visibility: "visible" });
			return;
		}
		var target = element.getBoundingClientRect();
		var gap = 14;
		var edge = 12;
		var width = Math.min(330, window.innerWidth - edge * 2);
		this.$inspector.css({ width: width + "px", visibility: "hidden" });
		var height = this.$inspector.outerHeight();
		var roomRight = window.innerWidth - target.right - gap;
		var roomLeft = target.left - gap;
		var side = roomRight >= width || roomRight >= roomLeft ? "right" : "left";
		var left = side === "right" ? target.right + gap : target.left - width - gap;
		left = Math.max(edge, Math.min(left, window.innerWidth - width - edge));
		var top = Math.max(edge, Math.min(target.top, window.innerHeight - height - edge));
		this.$inspector.attr("data-side", side).css({ left: left + "px", top: top + "px", visibility: "visible" });
	}

	_select_inspector(id, element) {
		if (!this._inspector_catalog()[id]) return;
		this.selected_inspector = id;
		this.$preview.find(".is-inspected").removeClass("is-inspected");
		$(element).addClass("is-inspected");
		this._render_inspector();
		this._position_inspector(element);
	}

	_restore_inspector_highlight() {
		if (!this.selected_inspector) return;
		if (this.selected_inspector === "charts.chart") {
			if (!this.$preview) return;
			this.$preview.find(".is-inspected").removeClass("is-inspected");
			var chartElement = this.$preview.find('[data-chart-preview-kind="' + (this.selected_chart_preview_kind || "line") + '"]:visible').first().addClass("is-inspected")[0];
			this.selected_chart_preview_element = chartElement || null;
			this._position_inspector(chartElement);
			return;
		}
		if (String(this.selected_inspector).indexOf("workspace.") === 0) {
			if (this.selected_inspector !== "workspace.chart" || (this.workspace_selection && this.workspace_selection.element)) {
				this._schedule_workspace_reanchor();
			}
			return;
		}
		if (!this.$preview) return;
		this.$preview.find(".is-inspected").removeClass("is-inspected");
		var element = this.$preview.find('[data-inspector="' + this.selected_inspector + '"]:visible').first().addClass("is-inspected")[0];
		this._position_inspector(element);
	}

	_workspace_target_anchor() {
		try {
			var selection = this.workspace_selection;
			var frame = this.$workspace_iframe && this.$workspace_iframe.length && this.$workspace_iframe[0];
			var element = selection && selection.element;
			if (!element || !frame || element.isConnected === false) return null;
			if (typeof element.getBoundingClientRect !== "function" || typeof frame.getBoundingClientRect !== "function") return null;

			var selectedRect = element.getBoundingClientRect();
			var frameRect = frame.getBoundingClientRect();
			var validRect = function (rect) {
				if (!rect) return false;
				var values = [rect.left, rect.top, rect.right, rect.bottom, rect.width, rect.height];
				if (!values.every(Number.isFinite) || rect.width <= 0 || rect.height <= 0) return false;
				return Math.abs(rect.right - rect.left - rect.width) <= 0.01 &&
					Math.abs(rect.bottom - rect.top - rect.height) <= 0.01;
			};
			if (!validRect(selectedRect) || !validRect(frameRect)) return null;

			var viewportRight = Number(window.innerWidth);
			var viewportBottom = Number(window.innerHeight);
			if (!Number.isFinite(viewportRight) || !Number.isFinite(viewportBottom) || viewportRight <= 0 || viewportBottom <= 0) return null;
			var frameLeft = Math.max(0, frameRect.left);
			var frameTop = Math.max(0, frameRect.top);
			var frameRight = Math.min(viewportRight, frameRect.right);
			var frameBottom = Math.min(viewportBottom, frameRect.bottom);
			var left = Math.max(frameLeft, frameRect.left + selectedRect.left);
			var top = Math.max(frameTop, frameRect.top + selectedRect.top);
			var right = Math.min(frameRight, frameRect.left + selectedRect.right);
			var bottom = Math.min(frameBottom, frameRect.top + selectedRect.bottom);
			if (![left, top, right, bottom].every(Number.isFinite) || right <= left || bottom <= top) return null;
			var visibleRect = {
				left: left,
				top: top,
				right: right,
				bottom: bottom,
				width: right - left,
				height: bottom - top,
			};
			return { getBoundingClientRect: function () { return visibleRect; } };
		} catch (e) {
			return null;
		}
	}

	_clear_workspace_selection(closeInspector) {
		try {
			var selection = this.workspace_selection;
			if (selection && selection.element && selection.element.classList) {
				selection.element.classList.remove("st-theme-workspace-inspected");
			}
		} catch (e) {}
		try { this.workspace_selection = null; } catch (e) {}
		if (closeInspector === false) return;
		try {
			if (typeof this.selected_inspector !== "string" || this.selected_inspector.indexOf("workspace.") !== 0) return;
			this.selected_inspector = null;
			try { this._render_inspector(); } catch (e) {}
		} catch (e) {}
	}

	_reanchor_workspace_inspector() {
		try { this.workspace_reanchor_pending = false; } catch (e) {}
		try {
			var anchor = this._workspace_target_anchor();
			if (!anchor) {
				this._clear_workspace_selection();
				return;
			}
			this._position_inspector(anchor);
		} catch (e) {}
	}

	_schedule_workspace_reanchor() {
		try {
			if (this.workspace_reanchor_pending) return false;
			this.workspace_reanchor_pending = true;
			var self = this;
			var callback = function () {
				try { self._reanchor_workspace_inspector(); }
				catch (e) { try { self.workspace_reanchor_pending = false; } catch (ignored) {} }
			};
			try {
				if (typeof window.requestAnimationFrame === "function") {
					window.requestAnimationFrame(callback);
					return true;
				}
			} catch (e) {}
			try {
				setTimeout(callback, 0);
				return true;
			} catch (e) {
				this.workspace_reanchor_pending = false;
				return false;
			}
		} catch (e) {
			try { this.workspace_reanchor_pending = false; } catch (ignored) {}
			return false;
		}
	}

	_sync_setting_inputs(key, source) {
		var value = this.config[key];
		this.$root.find('[data-setting="' + key + '"]').each(function () {
			if (this === source) return;
			var $control = $(this);
			if (this.type === "checkbox") $control.prop("checked", !!value);
			else if ($control.data("palette")) $control.val((value || []).join(", "));
			else if (this.type !== "color" || value) $control.val(value);
		});
		this.$root.find('[data-hex="' + key + '"]').val(value || "");
		var $outputs = this.$root.find('[data-output="' + key + '"]');
		$outputs.each(function () { $(this).text(value + ($(this).data("unit") || "")); });
	}

	_use_custom_status_palette(key) {
		if (["success_color", "warning_color", "error_color", "info_color"].indexOf(key) === -1) return false;
		if (this.config.colorblind_palette === "Default") return false;
		this.config.colorblind_palette = "Default";
		this._sync_setting_inputs("colorblind_palette");
		return true;
	}

	_effective_color_values(visual) {
		var c = visual || {};
		var values = {};
		solvronix_desk.theme_studio_sections.forEach(function (section) {
			section.controls.forEach(function (definition) {
				if (definition[2] === "color" || definition[2] === "optional-color") {
					values[definition[0]] = c[definition[0]];
				}
			});
		});
		Object.assign(values, {
			navbar_background: c.navbar_background || this._mix_hex(c.brand_color, "#000000", 0.4),
			toolbar_text_color: c.toolbar_text_color || this._contrast(c.navbar_background || c.brand_color),
			sidebar_background: c.sidebar_background || "#FFFFFF",
			sidebar_text_color: c.sidebar_text_color || this._contrast(c.sidebar_background || "#FFFFFF"),
			sidebar_icon_color: c.sidebar_icon_color || c.sidebar_text_color || this._contrast(c.sidebar_background || "#FFFFFF"),
			sidebar_active_color: c.sidebar_active_color || c.accent_color,
			sidebar_active_text_color: c.sidebar_active_text_color || this._contrast(c.sidebar_active_color),
			sidebar_hover_color: c.sidebar_hover_color || this._mix_hex(c.sidebar_background, c.text_color, 0.88),
			icon_rail_background: c.icon_rail_background || c.accent_color,
			icon_rail_active_color: c.icon_rail_active_color || c.accent_color,
			page_background: c.page_background || "#F3F5F7",
			card_background: c.card_background || "#FFFFFF",
			workspace_card_color: c.workspace_card_color || c.card_background || "#FFFFFF",
			number_card_color: c.number_card_color || c.card_background || "#FFFFFF",
			chart_background: c.chart_background || c.card_background || "#FFFFFF",
			text_color: c.text_color || "#19202D",
			muted_text_color: c.muted_text_color || "#697386",
			border_color: c.border_color || "#E1E5EA",
			link_color: c.link_color || c.brand_color,
			primary_button_color: c.primary_button_color || c.accent_color,
			login_card_color: c.card_background || "#FFFFFF",
			login_text_color: c.text_color || "#19202D",
			login_muted_color: c.muted_text_color || "#697386",
			login_input_color: c.input_background || "#F9FAFB",
			login_input_border_color: c.input_border_color || "#C9CDD4",
			login_button_color: c.accent_color || "#F57C00",
			login_link_color: c.brand_color || "#1B3F7E",
			chart_primary_color: (c.chart_palette || [])[0] || c.brand_color,
			chart_secondary_color: (c.chart_palette || [])[1] || c.accent_color,
		});
		Object.keys(values).forEach(function (key) {
			var value = String(values[key] || "");
			if (/^#[0-9A-F]{6}$/i.test(value)) values[key] = value.toUpperCase();
		});
		return values;
	}

	_sync_effective_color_inputs(visual) {
		if (!this.$root) return;
		var values = this._effective_color_values(visual);
		var active = document.activeElement;
		Object.keys(values).forEach(function (key) {
			var value = String(values[key] || "").toUpperCase();
			if (!/^#[0-9A-F]{6}$/.test(value)) return;
			this.$root.find('[data-setting="' + key + '"]').each(function () {
				if (this.type === "color") this.value = value;
			});
			this.$root.find('[data-hex="' + key + '"]').each(function () {
				if (this !== active) this.value = value;
			});
		}, this);
	}

	_tabs_html() {
		var self = this;
		return '<nav class="sts-tabs" aria-label="' + __("Theme categories") + '">' +
			solvronix_desk.theme_studio_sections.map(function (section) {
				return '<button type="button" data-section-tab="' + section.id + '" class="' +
					(section.id === self.active_section ? "active" : "") + '"><b>' + section.index +
					"</b><span>" + __(section.title) + "</span></button>";
			}).join("") + "</nav>";
	}

	_sections_html() {
		var self = this;
		return solvronix_desk.theme_studio_sections.map(function (section) {
			return '<section class="sts-section sts-control-panel' +
				(section.id === self.active_section ? " active" : "") + '" data-section="' + section.id + '">' +
				'<div class="sts-section-title"><span>' + section.index + "</span>" + __(section.title) +
					'<button type="button" data-reset-section="' + section.id + '">' + __("Reset section") + "</button>" +
					(section.help ? '<button type="button" class="sts-help-toggle" data-section-help="' + section.id +
						'" aria-expanded="false" title="' + __("What is this?") + '">?</button>' : "") + "</div>" +
				(section.help ? '<div class="sts-help" data-help-for="' + section.id + '" hidden>' + __(section.help) + "</div>" : "") +
				'<p class="sts-section-copy">' + __(section.description) + "</p>" +
				section.controls.map(function (definition) { return self._render_control(definition); }).join("") +
				(section.id === "workspace" ? self._chart_system_html() : "") +
			"</section>";
		}).join("");
	}

	_chart_schema() {
		return (this.state && this.state.chart_schema) || { version: 1, groups: {} };
	}

	_chart_system_defaults() {
		var result = {};
		var groups = this._chart_schema().groups || {};
		Object.keys(groups).forEach(function (group) {
			result[group] = {};
			Object.keys(groups[group] || {}).forEach(function (key) {
				result[group][key] = this._clone(groups[group][key].default);
			}, this);
		}, this);
		return result;
	}

	_chart_mode_defaults() {
		var system = this._chart_system_defaults();
		if (this.workspace_preview_theme !== "dark") return system;
		return this._chart_merge(system, {
			surface: { background: "#1A1D27", card_background: "#20242F", border_color: "#343A46" },
			series_defaults: { palette: ["#7AA2F7", "#FF9E64", "#73DACA", "#7DCFFF", "#BB9AF7"] },
			axes: { axis_color: "#6F7A8A", grid_color: "#343A46", label_color: "#AEB7C5" },
			legend: { text_color: "#D8DEE8" },
			labels: { text_color: "#E8EDF5" },
			tooltip: { background: "#232834", text_color: "#F3F5F8", border_color: "#3B4352" },
		});
	}

	_chart_merge(target, source) {
		target = target || {};
		Object.keys(source || {}).forEach(function (key) {
			var value = source[key];
			if (value && typeof value === "object" && !Array.isArray(value)) {
				target[key] = this._chart_merge(target[key] || {}, value);
			} else {
				target[key] = this._clone(value);
			}
		}, this);
		return target;
	}

	_chart_has_path(source, path) {
		return this._chart_path_parts(path).every(function (part) {
			if (!source || !Object.prototype.hasOwnProperty.call(source, part)) return false;
			source = source[part];
			return true;
		});
	}

	_chart_path(source, path) {
		this._chart_path_parts(path).forEach(function (part) { source = source && source[part]; });
		return source;
	}

	_chart_path_parts(path) {
		var text = String(path || ""), parts = text.split(".");
		if (parts[0] === "series" && parts.length > 3) return ["series", parts.slice(1, -1).join("."), parts[parts.length - 1]];
		return parts;
	}

	_chart_effective_state(chartId) {
		var system = this._chart_mode_defaults();
		var globalValues = (this.config && this.config.chart_defaults) || {};
		var individual = ((this.config && this.config.chart_overrides) || {})[chartId] || {};
		var values = this._chart_merge(this._chart_merge(this._clone(system), globalValues), individual);
		var ownership = {};
		var groups = this._chart_schema().groups || {};
		Object.keys(groups).forEach(function (group) {
			Object.keys(groups[group] || {}).forEach(function (key) {
				var path = group + "." + key;
				ownership[path] = this._chart_has_path(individual, path) ? "individual" :
					(this._chart_has_path(globalValues, path) ? "global" : "system");
			}, this);
		}, this);
		return { values: values, ownership: ownership };
	}

	_set_chart_path(target, path, value) {
		var parts = this._chart_path_parts(path), leaf = parts.pop();
		parts.forEach(function (part) { target = target[part] || (target[part] = {}); });
		target[leaf] = this._clone(value);
	}

	_delete_chart_path(target, path) {
		var parts = this._chart_path_parts(path), parents = [], cursor = target;
		for (var i = 0; i < parts.length - 1; i++) {
			if (!cursor || !Object.prototype.hasOwnProperty.call(cursor, parts[i])) return;
			parents.push([cursor, parts[i]]);
			cursor = cursor[parts[i]];
		}
		if (cursor) delete cursor[parts[parts.length - 1]];
		for (var j = parents.length - 1; j >= 0; j--) {
			if (!Object.keys(parents[j][0][parents[j][1]] || {}).length) delete parents[j][0][parents[j][1]];
		}
	}

	_set_chart_value(scope, chartId, path, value) {
		if (!this._chart_definition(path) || (scope === "global" && String(path).indexOf("series.") === 0)) return false;
		this._checkpoint();
		this.config.chart_system_version = this._chart_schema().version || 1;
		this.config.chart_defaults = this.config.chart_defaults || {};
		this.config.chart_overrides = this.config.chart_overrides || {};
		var target = this.config.chart_defaults;
		if (scope === "individual") {
			if (!chartId) return false;
			target = this.config.chart_overrides[chartId] || (this.config.chart_overrides[chartId] = {});
		}
		this._set_chart_path(target, path, value);
		if (scope === "global" && path === "surface.background") {
			this.config.chart_background = value;
			try { this._sync_setting_inputs("chart_background"); } catch (e) {}
		}
		if (scope === "global" && path === "series_defaults.palette") {
			this.config.chart_palette = this._clone(value);
			try { this._sync_setting_inputs("chart_palette"); } catch (e) {}
		}
		this.changed();
		return true;
	}

	_reset_chart_property(scope, chartId, path) {
		if (!this._chart_definition(path) || (scope === "global" && String(path).indexOf("series.") === 0)) return false;
		this._checkpoint();
		var target = scope === "global" ? (this.config.chart_defaults || {}) :
			(((this.config.chart_overrides || {})[chartId]) || {});
		this._delete_chart_path(target, path);
		if (scope === "individual" && chartId && !Object.keys(target).length) delete this.config.chart_overrides[chartId];
		if (scope === "global" && path === "surface.background") this.config.chart_background = this._chart_path(this._chart_system_defaults(), path);
		if (scope === "global" && path === "series_defaults.palette") this.config.chart_palette = this._clone(this._chart_path(this._chart_system_defaults(), path));
		this._clear_chart_invalid(scope, chartId, path);
		this.changed();
		return true;
	}

	_clear_chart_invalid(scope, chartId, path) {
		var prefix = String(scope || "global") + ":" + String(chartId || "") + ":";
		Object.keys(this.chart_invalid || {}).forEach(function (key) {
			if (path ? key === prefix + path : key.indexOf(prefix) === 0) delete this.chart_invalid[key];
		}, this);
	}

	_reset_chart(chartId) {
		if (!chartId) return;
		this._checkpoint();
		delete (this.config.chart_overrides || {})[chartId];
		this._clear_chart_invalid("individual", chartId);
		this.changed();
	}

	_reset_global_charts() {
		this._checkpoint();
		var system = this._chart_system_defaults();
		this.config.chart_defaults = {};
		this.config.chart_background = system.surface.background;
		this.config.chart_palette = this._clone(system.series_defaults.palette);
		this._clear_chart_invalid("global", "");
		this.changed();
	}

	_chart_capability_allows(definition, capability) {
		var kind = typeof capability === "string" ? capability : (capability && capability.kind) || "full";
		var groups = capability && capability.groups;
		if (groups && groups.indexOf && groups.indexOf(this._chart_rendering_group) === -1) return false;
		return kind !== "sparkline" || (definition.applies_to || []).indexOf("sparkline") !== -1;
	}

	_chart_controls_html(scope, chartId, capability) {
		var self = this, groups = this._chart_schema().groups || {};
		var resolved = this._chart_effective_state(chartId || "");
		var quickPaths = [
			"chart.type", "chart.height", "surface.background",
			"series_defaults.palette", "legend.visible",
			"labels.data_labels_visible", "animation.enabled",
		];
		var quick = [], advanced = [];
		var groupLabels = {
			chart: __("Chart layout"), surface: __("Card & surface"),
			series_defaults: __("Series styling"), axes: __("Axes & grid"),
			legend: __("Legend"), labels: __("Labels"), tooltip: __("Tooltip"),
			animation: __("Motion"), interaction: __("Interaction"), advanced: __("Technical limits"),
		};
		Object.keys(groups).forEach(function (group) {
			self._chart_rendering_group = group;
			var groupAdvanced = [];
			Object.keys(groups[group] || {}).forEach(function (key) {
				var definition = groups[group][key], path = group + "." + key;
				if (!self._chart_capability_allows(definition, capability)) return;
				var value = self._chart_path(resolved.values, path);
				var owner = scope === "global" ? (self._chart_has_path(self.config.chart_defaults || {}, path) ? "global" : "system") : resolved.ownership[path];
				var control = self._chart_control_html(scope, chartId, path, definition, value, owner);
				if (quickPaths.indexOf(path) !== -1) quick.push(control);
				else groupAdvanced.push(control);
			});
			if (groupAdvanced.length) advanced.push(
				'<details class="sts-chart-group"><summary>' + self._esc(groupLabels[group] || group.replace(/_/g, " ")) + "</summary>" +
				groupAdvanced.join("") + "</details>"
			);
		});
		return '<div class="sts-chart-quick"><div class="sts-chart-quick-head"><b>' + __("Quick settings") + '</b><span>' +
			__("The controls most people need") + "</span></div>" + quick.join("") + "</div>" +
			'<details class="sts-chart-advanced"><summary><span>' + __("Advanced settings") + '</span><small>' +
			__("Axes, tooltips, spacing and fine details") + '</small></summary><div class="sts-chart-advanced-body">' +
			advanced.join("") + "</div></details>";
	}

	_chart_series_controls_html(chartId, series) {
		var self = this, definitions = ((this._chart_schema().groups || {}).series_defaults) || {};
		var effective = this._chart_effective_state(chartId);
		var globalDefaults = effective.values.series_defaults || {};
		var chartOverride = ((this.config.chart_overrides || {})[chartId] || {}).series || {};
		return (series || []).filter(function (item) { return item && item.key && String(item.key).indexOf("session:") !== 0; }).map(function (item) {
			var owned = chartOverride[item.key] || {};
			var values = self._chart_merge(self._clone(globalDefaults), owned);
			var controls = Object.keys(definitions).filter(function (key) { return key !== "palette"; }).map(function (key) {
				var path = "series." + item.key + "." + key;
				return self._chart_control_html("individual", chartId, path, definitions[key], values[key],
					Object.prototype.hasOwnProperty.call(owned, key) ? "individual" : (effective.ownership["series_defaults." + key] || "system"));
			}).join("");
			return '<details class="sts-chart-group sts-chart-series"><summary>' + self._esc(item.label || item.key) + "</summary>" + controls + "</details>";
		}).join("");
	}

	_chart_control_html(scope, chartId, path, definition, value, owner) {
		var attrs = ' data-chart-scope="' + scope + '" data-chart-id="' + this._esc(chartId || "") + '" data-chart-path="' + path + '"';
		var type = definition.type, input;
		if (type === "boolean") input = '<input type="checkbox"' + attrs + (value ? " checked" : "") + ">";
		else if (type === "enum") input = '<select' + attrs + ">" + (definition.values || []).map(function (option) {
			return '<option value="' + option + '"' + (String(option) === String(value) ? " selected" : "") + ">" + this._esc(option) + "</option>";
		}, this).join("") + "</select>";
		else if (type === "color" || type === "optional_color") input = '<input type="color" value="' + (value || "#FFFFFF") + '"' + attrs + ">";
		else if (type === "palette") input = '<input type="text" value="' + this._esc((value || []).join(", ")) + '" data-chart-palette="1"' + attrs + ">";
		else input = '<input type="' + (type.indexOf("number") !== -1 || type === "integer" ? "number" : "text") + '" value="' + this._esc(value == null ? "" : value) + '"' +
			(definition.min != null ? ' min="' + definition.min + '"' : "") + (definition.max != null ? ' max="' + definition.max + '"' : "") +
			(definition.step != null ? ' step="' + definition.step + '"' : "") + attrs + ">";
		var ownerLabels = { system: __("Default"), global: __("All charts"), individual: __("This chart") };
		return '<div class="sts-field sts-chart-field" data-chart-owner="' + owner + '"><label><span>' + this._esc(definition.label || path) +
			'</span><small>' + this._esc(ownerLabels[owner] || owner) + '</small></label><div class="sts-chart-input">' + input +
			'<button type="button" data-chart-reset-property="' + path + '" data-chart-scope="' + scope + '" data-chart-id="' + this._esc(chartId || "") + '" title="' +
			this._esc(scope === "global" ? "Use system default" : "Use global default") + '">↺</button></div><span class="sts-chart-error" role="alert"></span></div>';
	}

	_chart_system_html() {
		if (!this.state || !this.state.chart_schema) return "";
		var self = this, registry = this.state.chart_registry || [];
		return '<div class="sts-chart-system"><div class="sts-section-title"><span>CH</span>' + __("Chart appearance") +
			'<button type="button" data-reset-global-charts>' + __("Reset global charts") + '</button></div><p class="sts-section-copy">' +
			__("Start with a few common settings. Open Advanced only when you need precise control.") + '</p><details open><summary>' + __("Defaults for all charts") +
			'</summary><div class="sts-chart-controls">' + this._chart_controls_html("global", "", "full") + '</div></details>' +
			'<div class="sts-chart-registry"><label>' + __("Individual charts") + '</label><input type="search" data-chart-search placeholder="' + __("Search charts…") + '"><div data-chart-registry-list>' +
			registry.map(function (entry) {
				var label = entry.label || entry.title || entry.id;
				return '<button type="button" data-select-chart="' + self._esc(entry.id) + '" data-chart-family="' + self._esc(entry.family || "") + '"' +
					(entry.available === false ? " disabled" : "") + '><b>' + self._esc(label) + '</b><small>' + self._esc(entry.context || entry.family || "") + "</small></button>";
			}).join("") + "</div></div></div>";
	}

	_render_control(definition, scope) {
		var key = definition[0], label = __(definition[1]), type = definition[2];
		var inputId = "sts-" + (scope ? scope + "-" : "") + key;
		if (type === "color" || type === "optional-color") {
			return this._color_control(key, label, type === "optional-color", scope);
		}
		if (type === "range") return this._range_control(key, label, definition[3], definition[4], definition[5], scope);
		if (type === "select") {
			var current = this.config[key];
			return '<div class="sts-field"><label for="' + inputId + '">' + label + '</label><select id="' + inputId +
				'" data-setting="' + key + '">' + definition[3].map(function (option) {
					return '<option value="' + option + '"' + (String(option) === String(current) ? " selected" : "") + ">" + __(String(option)) + "</option>";
				}).join("") + "</select></div>";
		}
		if (type === "check") {
			var check = '<label class="sts-check"><span>' + label + '</span><input type="checkbox" data-setting="' + key + '"' +
				(this.config[key] ? " checked" : "") + '><i></i></label>';
			/* optional 4th item: a one-line note on what the option changes */
			return definition[3] ? '<div class="sts-site-switch">' + check + '<p class="sts-switch-note">' + __(definition[3]) + "</p></div>" : check;
		}
		if (type === "text") {
			return '<div class="sts-field"><label for="' + inputId + '">' + label + '</label><input id="' + inputId +
				'" type="text" data-setting="' + key + '" value="' + this._esc(this.config[key] || "") + '"></div>';
		}
		if (type === "attach-image") {
			return '<div class="sts-field sts-attach-field"><label for="' + inputId + '">' + label + '</label><div>' +
				'<input id="' + inputId + '" type="text" data-setting="' + key + '" value="' +
				this._esc(this.config[key] || "") + '" placeholder="/files/..."><button type="button" data-upload-setting="' +
				key + '" data-upload-label="' + this._esc(label) + '">' + __("Choose file") + '</button></div></div>';
		}
		if (type === "textarea") {
			return '<div class="sts-field"><label for="' + inputId + '">' + label + '</label><textarea id="' + inputId +
				'" rows="3" data-setting="' + key + '">' + this._esc(this.config[key] || "") + "</textarea></div>";
		}
		if (type === "palette") {
			return '<div class="sts-field"><label>' + label + '</label><input type="text" data-setting="' + key +
				'" data-palette="1" value="' + this._esc((this.config[key] || []).join(", ")) + '"><div class="sts-palette-preview"></div></div>';
		}
		if (type === "code-css" || type === "code-js") {
			return '<div class="sts-field sts-code-field"><label>' + label + '</label><textarea rows="8" spellcheck="false" data-setting="' +
				key + '">' + this._esc(this.config[key] || "") + "</textarea></div>";
		}
		if (type === "json") {
			return '<div class="sts-field sts-code-field"><label>' + label + '</label><textarea rows="7" spellcheck="false" data-json-setting="' +
				key + '">' + this._esc(JSON.stringify(this.config[key] || [], null, 2)) + "</textarea><button type=\"button\" data-apply-json=\"" +
				key + '">' + __("Apply JSON") + "</button></div>";
		}
		if (type === "raw-json") {
			return '<div class="sts-field sts-code-field"><label>' + label + '</label><textarea rows="12" id="sts-raw-theme-json" spellcheck="false">' +
				this._esc(JSON.stringify(this.config, null, 2)) + '</textarea><button type="button" data-action="apply-raw-json">' + __("Apply raw theme JSON") + "</button></div>";
		}
		if (type === "site-switch") return this._site_switch_html(definition);
		if (type === "heading") return '<div class="sts-subheading">' + label + "</div>";
		if (type === "operations") return this._operations_html();
		if (type === "name-map") return this._name_map_html(key, label);
		return "";
	}

	/* A site switch saves on click (save_site_switch), not with Publish theme.
	   definition: [key, label, "site-switch", what-changes note, needs the 16.50 dock] */
	_site_switch_html(definition) {
		var flags = (this.state && this.state.flags) || {}, key = definition[0];
		// Frappe before 16.50 has no dock or module sidebars for these switches to change
		var locked = !!definition[4] && flags.navigation_switches_supported === false;
		/* a locked switch changes nothing on this Frappe, so it shows as off */
		var on = !locked && (key === "show_announcements" ? flags[key] !== false : !!flags[key]);
		var note = locked
			? __("This needs Frappe 16.50 or newer, which added the dock and module sidebars.")
			: __(definition[3]);
		return '<div class="sts-site-switch' + (locked ? " is-locked" : "") + '">' +
			'<label class="sts-check"><span>' + __(definition[1]) + '</span><input type="checkbox" data-site-switch="' + key + '"' +
				(on ? " checked" : "") + (locked ? " disabled" : "") + "><i></i></label>" +
			'<p class="sts-switch-note">' + note + "</p></div>";
	}

	_save_site_switch(input) {
		var self = this, key = $(input).data("site-switch"), value = !!input.checked;
		var menus = key === "grouped_finance_menus" || key === "show_erpnext_crm";
		input.disabled = true;
		frappe.call({
			method: "solvronix_desk.theme_api.save_site_switch",
			args: { name: key, value: value ? 1 : 0 },
			callback: function (response) {
				var flags = (response.message && response.message.flags) || {};
				var now = key === "show_announcements" ? flags[key] !== false : !!flags[key];
				input.disabled = false;
				if (response.message) self.state.flags = flags;
				if (now !== value) {
					input.checked = now;
					frappe.show_alert({ message: __("Not changed: the server kept the previous setting"), indicator: "red" }, 8);
					return;
				}
				if (!menus) {
					frappe.show_alert({ message: __("Saved"), indicator: "green" });
				} else if (self.dirty) {
					/* A reload would drop the unpublished edits */
					frappe.show_alert({ message: __("Menus updated. Publish or discard your theme changes, then reload to see them."), indicator: "green" }, 8);
				} else {
					/* The menus come from the boot payload, so they need a reload. */
					frappe.show_alert({ message: __("Menus updated, reloading…"), indicator: "green" });
					setTimeout(function () { window.location.reload(); }, 600);
				}
			},
			error: function () {
				input.checked = !value;
				input.disabled = false;
				frappe.show_alert({ message: __("Not changed"), indicator: "red" }, 6);
			},
		});
	}

	/* App & module names: one row per rename, original name → your name.
	   Suggestions come from what this Desk shows (apps, modules, workspaces). */
	_name_map_html(key, label) {
		var self = this, rows = (this.config[key] || []).slice();
		rows.push({ original: "", name: "" });
		var suggestions = this._name_suggestions();
		return '<div class="sts-field sts-name-map" data-name-map="' + key + '"><label>' + label + "</label>" +
			'<p class="sts-section-copy">' + __("Shown wherever the Desk names an app or module. Internal names, routes and permissions stay the same. Leave a row empty to remove it.") + "</p>" +
			'<datalist id="sts-name-suggestions">' + suggestions.map(function (name) {
				return '<option value="' + self._esc(name) + '"></option>';
			}).join("") + "</datalist>" +
			rows.map(function (row) {
				return '<div class="sts-name-row"><input type="text" list="sts-name-suggestions" data-name-original placeholder="' +
					self._esc(__("Original name, e.g. ERPNext")) + '" value="' + self._esc(row.original || "") + '">' +
					'<span aria-hidden="true">→</span><input type="text" data-name-new placeholder="' +
					self._esc(__("Your name")) + '" value="' + self._esc(row.name || "") + '"></div>';
			}).join("") + "</div>";
	}

	_name_suggestions() {
		var boot = frappe.boot || {}, seen = {}, out = [];
		function add(value) {
			value = String(value || "").trim();
			if (value && !seen[value]) { seen[value] = 1; out.push(value); }
		}
		(boot.app_data || []).forEach(function (app) { add(app.app_title); });
		Object.keys(boot.module_sidebars || {}).forEach(function (shell) { add(shell); });
		((boot.sidebar_items && boot.sidebar_items.pages) || []).forEach(function (page) { add(page.title || page.name); });
		/* Names the admin already renamed show under their original name. */
		var names = (window.solvronix_desk && solvronix_desk.displayNames) || {};
		Object.keys(names).forEach(function (original) { add(original); });
		["ERPNext", "Frappe HR", "Flow"].forEach(add);
		return out;
	}

	_read_name_map($wrap) {
		var rows = [];
		$wrap.find(".sts-name-row").each(function () {
			var original = String($(this).find("[data-name-original]").val() || "").trim();
			var name = String($(this).find("[data-name-new]").val() || "").trim();
			if (original && name && original !== name) rows.push({ original: original, name: name });
		});
		return rows;
	}

	/* Deployment tools live inside the same schema as ordinary theme controls. */
	_operations_html() {
		var flags = (this.state && this.state.flags) || {};
		return '<div class="sts-operation-grid">' +
			'<button type="button" data-action="import">⇧<span>' + __("Import theme") + "</span></button>" +
			'<button type="button" data-action="export">⇩<span>' + __("Export JSON") + "</span></button>" +
			'<button type="button" data-action="versions">↶<span>' + __("Version history") + "</span></button>" +
			'<button type="button" data-action="assignments">◎<span>' + __("User / role themes") + "</span></button>" +
			'<button type="button" data-action="schedule">◷<span>' + __("Schedule activation") + "</span></button>" +
			'<button type="button" data-action="clear-cache">↻<span>' + __("Clear cache & reload") + "</span></button>" +
			'<button type="button" data-action="reset-all">×<span>' + __("Reset to Frappe default") + "</span></button>" +
			'<button type="button" data-action="toggle-theme">' + (flags.enabled ? "◉" : "○") + "<span>" +
				(flags.enabled ? __("Disable custom theme") : __("Enable custom theme")) + "</span></button>" +
			"</div>" +
			'<div class="sts-wcag-card" id="sts-wcag-card"></div>' +
			'<input type="file" id="sts-import-file" accept=".json,application/json" hidden>';
	}

	_preset_html() {
		var presets = [
			["Solvronix", "#1B3F7E", "#F57C00"],
			["Forest", "#173F35", "#D59A28"],
			["Graphite", "#20242D", "#D06442"],
			["Plum", "#552C5B", "#E7A83E"],
		];
		return '<div class="sts-presets"><label class="sts-label">' + __("Starting points") + "</label><div>" +
			presets.map(function (p) {
				return '<button type="button" class="sts-preset" data-brand="' + p[1] + '" data-accent="' + p[2] +
					'" title="' + p[0] + '"><i style="--a:' + p[1] + ";--b:" + p[2] + '"></i><span>' + p[0] + "</span></button>";
			}).join("") + "</div></div>";
	}

	_color_control(key, label, optional, scope) {
		var effective = this._effective_color_values(this.effective_visual_config || this.config);
		var value = effective[key] || (key === "brand_color" ? "#1B3F7E" : key === "accent_color" ? "#F57C00" : "#FFFFFF");
		var inputId = "sts-" + (scope ? scope + "-" : "") + key;
		return '<div class="sts-color-row" data-control="' + key + '">' +
			'<label for="' + inputId + '">' + label + "</label>" +
			'<div><input id="' + inputId + '" type="color" value="' + value + '" data-setting="' + key + '">' +
			'<input class="sts-hex" type="text" value="' + value + '" placeholder="' +
				(optional ? __("Auto") : value) + '" data-hex="' + key + '" maxlength="7" spellcheck="false">' +
			(optional ? '<button type="button" class="sts-auto" data-clear="' + key + '" title="' + __("Use automatic value") + '">×</button>' : "") +
			"</div></div>";
	}

	_label_for(key) {
		var labels = {
			brand_color: __("Brand"), accent_color: __("Accent"),
			sidebar_background: __("Sidebar"), navbar_background: __("Top bar"),
			page_background: __("Canvas"), card_background: __("Cards"), text_color: __("Text"),
		};
		return labels[key] || key;
	}

	_range_control(key, label, min, max, unit, scope) {
		var inputId = "sts-" + (scope ? scope + "-" : "") + key;
		/* A stale stored config predating a newly-added field would otherwise
		   render "undefined" here and, worse, feed that back into config on
		   the next input/change event — fall back to min rather than trust
		   this.config[key] blindly. */
		var raw = this.config[key];
		var value = (raw === undefined || raw === null || isNaN(raw)) ? min : raw;
		return '<div class="sts-range-row"><div><label for="' + inputId + '">' + label +
			'</label><output data-output="' + key + '" data-unit="' + unit + '">' + value + unit + "</output></div>" +
			'<input id="' + inputId + '" type="range" min="' + min + '" max="' + max +
			'" value="' + value + '" data-setting="' + key + '"></div>';
	}

	_sidebar_html() {
		/* Fake app rail — cosmetic-only preview mockup, toggled purely via CSS
		   class in apply() (sidebar_layout === "Icon Rail"). It never calls a
		   real API and never affects the actual Desk; the real rail lives in
		   solvronix_desk.js's injectIconRail(), one tile per installed app. */
		var rail = '<nav class="sts-preview-rail" data-inspector="navigation.sidebar">' +
			[['home', 'ERPNext'], ['users', 'HR'], ['filter', 'CRM']].map(function (entry, index) {
				return '<a class="' + (index === 0 ? "active" : "") + '" title="' + entry[1] + '">' +
					'<span class="sts-preview-rail-icon">' + this._icon(entry[0]) + '</span><span>' + entry[1] + '</span></a>';
			}, this).join("") +
		'</nav>';
		return rail +
			'<aside class="sts-preview-sidebar" data-inspector="navigation.sidebar">' +
			'<button type="button" class="sts-preview-logo sts-sidebar-toggle" title="' + __("Expand or collapse sidebar") + '"><b>S</b><span data-app-title>Solvronix Desk</span></button>' +
			'<nav><small>' + __("MAIN") + '</small><a class="active">' + this._icon("home") + "<span>" + __("Overview") + "</span></a>" +
			'<a>' + this._icon("chart") + "<span>" + __("Analytics") + "</span></a>" +
			'<a>' + this._icon("invoice") + "<span>" + __("Invoices") + "</span></a>" +
			'<a>' + this._icon("users") + "<span>" + __("Customers") + "</span></a></nav>" +
			'<button type="button" class="sts-preview-collapse sts-sidebar-toggle">' + this._icon("collapse") + '<span>' + __("Collapse") + "</span></button>" +
		"</aside>";
	}

	_navbar_html() {
		/* The Workspace bar is shown instead of the left tools when the draft's
		   Desk layout is Workspace (data-desk-layout, set in apply()). */
		return '<header class="sts-preview-nav" data-inspector="navigation.toolbar">' +
			'<div class="sts-mock-ws-bar"><span class="sts-mock-ws-grid">' + new Array(10).join("<i></i>") + "</span>" +
			"<b>" + __("Selling") + "</b><a>" + __("Orders") + "</a><a>" + __("Customers") + "</a><a>" + __("Reports") + " ⌄</a></div>" +
			'<div class="sts-toolbar-left">' +
			'<time>10:42:18</time><i></i><a>☼ ' + __("Today’s View") + '</a></div>' +
			'<div class="sts-nav-actions"><button>◎ EN⌄</button><button>•••</button>' +
			'<span class="sts-avatar">AK</span></div></header>';
	}

	_form_scene_html() {
		return '<div class="sts-scene" data-scene="form"><div class="sts-preview-heading" data-inspector="form.heading"><div><small>' + __("DOCUMENT") +
			'</small><h3>' + __("Customer profile") + '</h3></div><button>' + __("Save") + '</button></div>' +
			'<div class="sts-form-card" data-inspector="form.card">' +
			'<div class="sts-mock-ws-steps"><span>' + __("Draft") + '</span><span class="is-current">' + __("Submitted") + "</span></div>" +
			'<div class="sts-form-section-title">' + __("General information") + '</div><div class="sts-form-grid">' +
			'<label data-inspector="form.fields"><span>' + __("Customer name") + '</span><input value="Northstar Trading"></label>' +
			'<label data-inspector="form.fields"><span>' + __("Customer group") + '</span><select><option>Commercial</option></select></label>' +
			'<label data-inspector="form.fields"><span>' + __("Email address") + '</span><input value="hello@northstar.example"></label>' +
			'<label data-inspector="form.fields"><span>' + __("Read-only field") + '</span><input readonly value="CUST-00084"></label>' +
			'<label class="sts-preview-check" data-inspector="form.fields"><input type="checkbox" checked><i>✓</i><span>' + __("Email notifications") + '</span></label>' +
			'<label class="sts-preview-disabled" data-inspector="form.fields"><span>' + __("Disabled field") + '</span><input disabled value="Unavailable"></label>' +
			'<label class="sts-form-wide" data-inspector="form.fields"><span>' + __("Notes") + '</span><textarea>Priority account with quarterly review.</textarea></label>' +
			'</div><div class="sts-form-actions" data-inspector="form.actions"><button class="secondary">' + __("Cancel") + '</button><button>' + __("Save changes") +
			'</button></div></div></div>';
	}

	_table_scene_html() {
		return '<div class="sts-scene" data-scene="table"><div class="sts-preview-heading" data-inspector="table.heading"><div><small>' + __("REPORT") +
			'</small><h3>' + __("Sales invoices") + '</h3></div><button>' + __("New invoice") + '</button></div>' +
			'<div class="sts-table-card" data-inspector="table.grid"><div class="sts-table-head"><span>ID</span><span>' + __("Customer") + '</span><span>' +
			__("Status") + '</span><span>' + __("Amount") + '</span></div>' +
			[['INV-0841','Northstar','Paid','$2,480'],['INV-0840','Acme Retail','Overdue','$1,920'],['INV-0839','Orbit Foods','Draft','$760'],['INV-0838','Harbor Labs','Paid','$4,210']].map(function (row, index) {
				return '<div class="sts-table-row' + (index === 1 ? " selected" : "") + '"><span>' + row[0] + '</span><span>' + row[1] +
					'</span><span><i data-inspector="table.status" class="status-' + row[2].toLowerCase() + '">' + row[2] + '</i></span><strong>' + row[3] + '</strong></div>';
			}).join("") + "</div></div>";
	}

	_login_scene_html() {
		/* Mirror the public Frappe login DOM: a visual card head plus a form body.
		   Login-only tokens stay independent from Desk's derived dark preview. */
		var companyLogo = this.config.company_logo ?
			'<img class="sts-login-company-logo" data-login-company-logo src="' + this._esc(this.config.company_logo) +
			'" alt="' + this._esc(this.config.app_title || "") + '">' :
			'<img class="sts-login-company-logo" data-login-company-logo alt="" hidden>';
		return '<div class="sts-scene sts-login-scene" data-scene="login" data-inspector="login.background"><div class="sts-login-shell" data-inspector="login.card">' +
			'<div class="sts-login-card-head" data-inspector="login.branding">' + companyLogo + '<div class="sts-login-app-logo">' + this._icon("cube") +
			'</div><h3 data-login-heading>' + this._esc(this.config.login_heading || __("Welcome back")) +
			'</h3><p data-login-description>' + this._esc(this.config.login_description || "") + '</p></div>' +
			'<div class="sts-login-card-body"><label data-inspector="login.fields"><span>' + __("Email or Username") + '</span><div class="sts-login-input">' +
			this._icon("mail") + '<input value="jane@example.com"></div></label><label data-inspector="login.fields"><span>' + __("Password") +
			'</span><div class="sts-login-input">' + this._icon("lock") + '<input type="password" value="password">' +
			this._icon("eye") + '</div></label><a class="sts-login-forgot">' + __("Forgot password?") + '</a>' +
			'<button data-inspector="login.button">' + __("Continue") + '</button><small data-login-powered data-inspector="login.footer">' + __("Powered by Solvronix") +
			'</small></div></div><small class="sts-login-custom-footer" data-login-footer data-inspector="login.footer"></small></div>';
	}

	_workspace_selector_html(groups) {
		groups = groups || [];
		var options = groups.map(function (group) {
			if (!group.pages || !group.pages.length) return "";
			return '<optgroup label="' + this._esc(group.label) + '">' + group.pages.map(function (page) {
				return '<option value="' + this._esc(page.url) + '">' + this._esc(page.title) + "</option>";
			}, this).join("") + "</optgroup>";
		}, this).join("");
		if (!options) options = '<option value="">' + __("Loading workspaces…") + "</option>";
		return '<div class="sts-workspace-picker"><label for="sts-workspace-select">' + __("Workspace") +
			'</label><select id="sts-workspace-select" aria-label="' + __("Workspace") + '" disabled>' + options + "</select></div>";
	}

	_charts_scene_html() {
		var card = function (kind, title, family, svg) {
			return '<button type="button" class="sts-chart-preview-card" data-chart-preview-card data-chart-preview-kind="' + kind + '" aria-label="' + __("Edit {0} preview").replace("{0}", title) + '">' +
				'<span class="sts-chart-preview-head"><span><small data-chart-preview-family>' + family + '</small><b data-chart-preview-title>' + title + '</b></span>' +
				'<em data-chart-sample-status>' + __("Sample data") + '</em></span><span class="sts-chart-preview-plot">' + svg +
				'<i class="sts-chart-preview-tooltip"><b>Apr</b><span>42,800</span></i></span><span class="sts-chart-preview-legend"><i></i>' + __("Primary series") + '<i></i>' + __("Secondary series") + "</span></button>";
		};
		var line = '<svg viewBox="0 0 360 150" role="img" aria-label="' + __("Line chart sample") + '"><g class="sts-chart-grid"><path d="M34 22H344M34 62H344M34 102H344M34 142H344"/><path d="M34 12V142"/></g><path class="sts-chart-area" d="M34 122L86 92L138 105L190 54L242 72L294 30L344 48V142H34Z"/><path class="sts-chart-line" d="M34 122L86 92L138 105L190 54L242 72L294 30L344 48"/><g class="sts-chart-points"><circle cx="34" cy="122" r="4"/><circle cx="86" cy="92" r="4"/><circle cx="138" cy="105" r="4"/><circle cx="190" cy="54" r="4"/><circle cx="242" cy="72" r="4"/><circle cx="294" cy="30" r="4"/><circle cx="344" cy="48" r="4"/></g></svg>';
		var bar = '<svg viewBox="0 0 360 150" role="img" aria-label="' + __("Bar chart sample") + '"><g class="sts-chart-grid"><path d="M30 22H348M30 62H348M30 102H348M30 142H348"/></g><g class="sts-chart-bars"><rect x="48" y="78" width="24" height="64"/><rect x="82" y="104" width="24" height="38"/><rect x="132" y="48" width="24" height="94"/><rect x="166" y="82" width="24" height="60"/><rect x="216" y="68" width="24" height="74"/><rect x="250" y="34" width="24" height="108"/><rect x="300" y="88" width="24" height="54"/><rect x="334" y="60" width="14" height="82"/></g></svg>';
		var donut = '<svg viewBox="0 0 220 150" role="img" aria-label="' + __("Donut chart sample") + '"><g class="sts-chart-donut" transform="rotate(-90 110 75)"><circle cx="110" cy="75" r="49" pathLength="100"/><circle class="segment-one" cx="110" cy="75" r="49" pathLength="100"/><circle class="segment-two" cx="110" cy="75" r="49" pathLength="100"/></g><text x="110" y="71" text-anchor="middle">72%</text><text class="muted" x="110" y="90" text-anchor="middle">Total</text></svg>';
		var sparkline = '<svg viewBox="0 0 360 120" role="img" aria-label="' + __("Number Card sparkline sample") + '"><text class="sts-spark-value" x="16" y="38">1,284</text><text class="sts-spark-label" x="16" y="58">Open orders</text><path class="sts-chart-area" d="M16 104L62 86L108 92L154 62L200 70L246 38L292 52L344 22V112H16Z"/><path class="sts-chart-line" d="M16 104L62 86L108 92L154 62L200 70L246 38L292 52L344 22"/></svg>';
		return '<div class="sts-scene sts-charts-scene" data-scene="charts"><div class="sts-preview-heading"><div><small>' + __("CHART SYSTEM") + '</small><h3>' + __("Visual chart editor") + '</h3></div><span class="sts-chart-source-status" data-chart-source-status>' + __("Choose a sample or an Individual Chart") + '</span></div><div class="sts-charts-gallery">' +
			card("line", __("Line & area"), __("Dashboard / Report"), line) + card("bar", __("Bars"), __("Dashboard / Report"), bar) +
			card("donut", __("Donut"), __("Percentage / Pie"), donut) + card("sparkline", __("Number Card"), __("Sparkline"), sparkline) + "</div></div>";
	}

	_chart_registry_entry(chartId) {
		return ((this.state && this.state.chart_registry) || []).find(function (entry) { return entry.id === chartId; }) || null;
	}

	_chart_preview_kind(entry, effective) {
		if (entry && entry.family === "number_card") return "sparkline";
		var type = effective && effective.chart && effective.chart.type;
		var sourceType = String((entry && entry.context) || "").toLowerCase();
		var chosen = type && type !== "source" ? type : sourceType;
		if (chosen.indexOf("bar") !== -1) return "bar";
		if (["pie", "donut", "percentage"].some(function (candidate) { return chosen.indexOf(candidate) !== -1; })) return "donut";
		return "line";
	}

	_select_registry_chart(chartId) {
		var entry = this._chart_registry_entry(chartId);
		if (!entry || entry.available === false) {
			if (frappe.show_alert) frappe.show_alert({ message: __("This chart is no longer available"), indicator: "orange" });
			return false;
		}
		var kind = this._chart_preview_kind(entry, this._chart_effective_state(chartId).values);
		this._activate_preview_scene("charts");
		this.selected_chart_id = chartId;
		this.selected_chart_preview_kind = kind;
		this.selected_chart_preview_data = { status: "loading", kind: kind };
		this.selected_inspector = "charts.chart";
		this._render_inspector();
		this._restore_inspector_highlight();
		this._apply_charts_preview();
		this._load_chart_preview(chartId);
		return true;
	}

	_load_chart_preview(chartId) {
		var self = this;
		var generation = (this.chart_preview_request_generation || 0) + 1;
		this.chart_preview_request_generation = generation;
		frappe.call({
			method: "solvronix_desk.theme_api.get_chart_preview",
			args: { chart_id: chartId },
			callback: function (response) {
				if (generation !== self.chart_preview_request_generation || self.selected_chart_id !== chartId) return;
				var data = (response && response.message) || { status: "unavailable" };
				self.selected_chart_preview_data = data;
				if (["line", "bar", "donut", "sparkline"].indexOf(data.kind) !== -1) {
					self.selected_chart_preview_kind = data.kind;
				}
				self._apply_charts_preview();
				self._restore_inspector_highlight();
			},
			error: function () {
				if (generation !== self.chart_preview_request_generation || self.selected_chart_id !== chartId) return;
				self.selected_chart_preview_data = { status: "unavailable", kind: self.selected_chart_preview_kind || "line" };
				self._apply_charts_preview();
			},
		});
		return true;
	}

	_select_chart_preview(kind, element) {
		this.chart_preview_request_generation = (this.chart_preview_request_generation || 0) + 1;
		this.selected_chart_preview_kind = kind || "line";
		this.selected_chart_preview_element = element || null;
		var boundKind = this.selected_chart_id ? this._chart_preview_kind(
			this._chart_registry_entry(this.selected_chart_id), this._chart_effective_state(this.selected_chart_id).values
		) : null;
		if (boundKind !== this.selected_chart_preview_kind) {
			this.selected_chart_id = null;
			this.selected_chart_preview_data = null;
		}
		this.selected_inspector = "charts.chart";
		this._render_inspector();
		this._restore_inspector_highlight();
	}

	_chart_preview_model(kind) {
		var bound = !!this.selected_chart_id && kind === this.selected_chart_preview_kind;
		var chartId = bound ? this.selected_chart_id : "";
		var entry = chartId ? this._chart_registry_entry(chartId) : null;
		var effective = this._chart_effective_state(chartId).values;
		var surface = effective.surface || {};
		var series = effective.series_defaults || {};
		var axes = effective.axes || {};
		var legend = effective.legend || {};
		var labels = effective.labels || {};
		var tooltip = effective.tooltip || {};
		var animation = effective.animation || {};
		var interaction = effective.interaction || {};
		var chart = effective.chart || {};
		var palette = Array.isArray(series.palette) && series.palette.length ? series.palette : ["#1B3F7E", "#F57C00"];
		var titles = { line: __("Line & area"), bar: __("Bars"), donut: __("Donut"), sparkline: __("Number Card") };
		var previewData = bound ? this.selected_chart_preview_data : null;
		var statuses = {
			loading: __("Loading ERPNext data…"),
			ready: __("ERPNext data"),
			empty: __("No ERPNext data"),
			runtime_required: __("Live Workspace required"),
			unavailable: __("Preview unavailable"),
		};
		return {
			chart_id: chartId,
			data: previewData,
			title: (entry && (entry.label || entry.title)) || titles[kind] || __("Chart"),
			family: (entry && (entry.context || entry.family)) || (kind === "sparkline" ? __("Sparkline") : __("Sample chart")),
			status: (previewData && statuses[previewData.status]) || __("Sample data"),
			styles: {
				"--sts-chart-surface": surface.background || "#FFFFFF",
				"--sts-chart-card": surface.card_background || surface.background || "#FFFFFF",
				"--sts-chart-border": surface.border_color || "#E1E5EA",
				"--sts-chart-border-width": (surface.border_width == null ? 1 : surface.border_width) + "px",
				"--sts-chart-radius": (surface.radius == null ? 10 : surface.radius) + "px",
				"--sts-chart-padding": (surface.padding == null ? 16 : surface.padding) + "px",
				"--sts-chart-series-1": series.color || palette[0] || "#1B3F7E",
				"--sts-chart-series-2": palette[1] || palette[0] || "#F57C00",
				"--sts-chart-series-3": palette[2] || palette[0] || "#238A57",
				"--sts-chart-fill": series.fill_color || series.color || palette[0] || "#1B3F7E",
				"--sts-chart-series-opacity": String((series.opacity == null ? 100 : series.opacity) / 100),
				"--sts-chart-fill-opacity": String((series.fill_opacity == null ? 28 : series.fill_opacity) / 100),
				"--sts-chart-line-width": (series.line_width == null ? 2 : series.line_width) + "px",
				"--sts-chart-point-size": (series.point_size == null ? 4 : series.point_size) + "px",
				"--sts-chart-bar-radius": (series.bar_radius == null ? 4 : series.bar_radius) + "px",
				"--sts-chart-bar-gap": (series.bar_gap == null ? 10 : series.bar_gap) + "%",
				"--sts-chart-axis": axes.axis_color || "#A8B0BC",
				"--sts-chart-grid": axes.grid_color || "#E4E7EB",
				"--sts-chart-grid-width": (axes.grid_width == null ? 1 : axes.grid_width) + "px",
				"--sts-chart-label": labels.text_color || axes.label_color || "#697386",
				"--sts-chart-label-size": (labels.font_size || axes.label_size || 12) + "px",
				"--sts-chart-legend": legend.text_color || "#697386",
				"--sts-chart-tooltip-bg": tooltip.background || "#FFFFFF",
				"--sts-chart-tooltip-text": tooltip.text_color || "#19202D",
				"--sts-chart-tooltip-border": tooltip.border_color || "#E1E5EA",
				"--sts-chart-duration": (animation.enabled === false ? 0 : (animation.duration == null ? 400 : animation.duration)) + "ms",
				"--sts-chart-easing": animation.easing || "ease",
			},
			attributes: {
				"data-chart-id": chartId,
				"data-chart-height": String(chart.height == null ? 240 : chart.height),
				"data-chart-type": String(chart.type || "source"),
				"data-chart-line-style": String(series.line_style || "solid"),
				"data-chart-smooth": String(!!series.smooth),
				"data-chart-legend": String(legend.visible !== false),
				"data-chart-tooltip": String(tooltip.visible !== false),
				"data-chart-hover": String(interaction.hover_emphasis !== false),
			},
		};
	}

	_chart_data_svg(kind, data) {
		if (!data || data.status !== "ready") return "";
		var self = this;
		var number = function (value) {
			value = Number(value);
			return Number.isFinite(value) ? value : 0;
		};
		var format = function (value) {
			return number(value).toLocaleString(undefined, { maximumFractionDigits: 2 });
		};
		if (kind === "sparkline") {
			return '<svg viewBox="0 0 360 120" role="img" aria-label="' + this._esc((data.label || "Value") + ": " + format(data.value)) + '">' +
				'<text class="sts-spark-value" x="16" y="48">' + this._esc(format(data.value)) + '</text>' +
				'<text class="sts-spark-label" x="16" y="72">' + this._esc(data.label || "") + "</text></svg>";
		}
		var labels = Array.isArray(data.labels) ? data.labels.slice(0, 24) : [];
		var datasets = Array.isArray(data.datasets) ? data.datasets : [];
		var values = datasets[0] && Array.isArray(datasets[0].values) ? datasets[0].values.slice(0, labels.length).map(number) : [];
		if (!labels.length || !values.length) return "";
		var maximum = Math.max.apply(Math, values.concat([0]));
		var minimum = Math.min.apply(Math, values.concat([0]));
		var span = maximum - minimum || 1;
		var x = function (index) { return 34 + (labels.length === 1 ? 155 : index * 310 / (labels.length - 1)); };
		var y = function (value) { return 138 - (number(value) - minimum) * 112 / span; };
		var label = function (index) { return self._esc(String(labels[index] || "") + ": " + format(values[index])); };
		if (kind === "bar") {
			var width = Math.max(5, Math.min(34, 250 / labels.length));
			return '<svg viewBox="0 0 360 150" role="img" aria-label="ERPNext bar chart"><g class="sts-chart-grid"><path d="M30 22H348M30 62H348M30 102H348M30 142H348"/></g><g class="sts-chart-bars">' +
				values.map(function (value, index) {
					var top = y(value), left = x(index) - width / 2;
					return '<rect data-chart-point="' + index + '" aria-label="' + label(index) + '" x="' + left.toFixed(2) + '" y="' + top.toFixed(2) + '" width="' + width.toFixed(2) + '" height="' + Math.max(1, 142 - top).toFixed(2) + '"/>';
				}).join("") + "</g></svg>";
		}
		if (kind === "donut") {
			var positive = values.map(function (value) { return Math.max(0, value); });
			var total = positive.reduce(function (sum, value) { return sum + value; }, 0) || 1;
			var offset = 0;
			return '<svg viewBox="0 0 220 150" role="img" aria-label="ERPNext donut chart"><g class="sts-chart-donut" transform="rotate(-90 110 75)"><circle cx="110" cy="75" r="49" pathLength="100"/>' +
				positive.slice(0, 3).map(function (value, index) {
					var percent = value / total * 100;
					var segment = '<circle data-chart-point="' + index + '" aria-label="' + label(index) + '" cx="110" cy="75" r="49" pathLength="100" style="stroke:var(--sts-chart-series-' + (index + 1) + ')" stroke-dasharray="' + percent.toFixed(3) + ' ' + (100 - percent).toFixed(3) + '" stroke-dashoffset="' + (-offset).toFixed(3) + '"/>';
					offset += percent;
					return segment;
				}).join("") + '</g><text x="110" y="78" text-anchor="middle">' + this._esc(format(total)) + "</text></svg>";
		}
		var points = values.map(function (value, index) { return x(index).toFixed(2) + " " + y(value).toFixed(2); });
		var linePath = "M" + points.join("L");
		var areaPath = linePath + "V142H34Z";
		return '<svg viewBox="0 0 360 150" role="img" aria-label="ERPNext line chart"><g class="sts-chart-grid"><path d="M34 22H344M34 62H344M34 102H344M34 142H344"/><path d="M34 12V142"/></g><path class="sts-chart-area" d="' + areaPath + '"/><path class="sts-chart-line" d="' + linePath + '"/><g class="sts-chart-points">' +
			values.map(function (value, index) { return '<circle data-chart-point="' + index + '" aria-label="' + label(index) + '" cx="' + x(index).toFixed(2) + '" cy="' + y(value).toFixed(2) + '" r="4"/>'; }).join("") + "</g></svg>";
	}

	_apply_charts_preview() {
		if (!this.$preview || !this.$preview.find) return false;
		var self = this;
		var $cards = this.$preview.find("[data-chart-preview-card]");
		if (!$cards || typeof $cards.each !== "function") return false;
		$cards.each(function () {
			var $card = $(this), kind = $card.data("chart-preview-kind");
			var model = self._chart_preview_model(kind);
			$card.css(model.styles).attr(model.attributes);
			var actualSvg = self._chart_data_svg(kind, model.data);
			var $plot = $card.find(".sts-chart-preview-plot");
			var sampleHtml = $plot.data("chart-sample-html");
			if (sampleHtml === undefined) {
				sampleHtml = $plot.html();
				$plot.data("chart-sample-html", sampleHtml);
			}
			$plot.html(actualSvg || sampleHtml);
			$card.find("[data-chart-preview-title]").text(model.title);
			$card.find("[data-chart-preview-family]").text(model.family);
			$card.find("[data-chart-sample-status]").text(model.status);
		});
		var entry = this.selected_chart_id && this._chart_registry_entry(this.selected_chart_id);
		var sourceState = (this.selected_chart_preview_data || {}).status;
		this.$preview.find("[data-chart-source-status]").text(entry ?
			((entry.label || entry.title || "Chart") + " · " + (sourceState === "ready" ? __("ERPNext data") : __("Preview fallback"))) :
			__("Choose a sample or an Individual Chart"));
		return true;
	}

	_activate_preview_scene(scene) {
		/* Scene tabs only change the preview. Contextual settings should open
		   after the user deliberately selects an editable preview element. */
		this._clear_workspace_selection(false);
		this.selected_inspector = null;
		this.selected_chart_preview_element = null;
		this._render_inspector();
		this.$root.find("[data-preview-scene]").removeClass("active").filter('[data-preview-scene="' + scene + '"]').addClass("active");
		this.$preview.attr("data-scene", scene);
		this.$root.toggleClass("is-workspace-preview", scene === "workspace");
		this.$preview.find(".sts-scene").removeClass("active").filter('[data-scene="' + scene + '"]').addClass("active");
		if (scene === "workspace") return;
		if (scene === "charts") {
			if (!this.selected_chart_preview_kind) this.selected_chart_preview_kind = "line";
			return;
		}
	}

	_workspace_scene_html() {
		return '<div class="sts-workspace-preview" data-scene="workspace" data-state="loading">' +
			'<div class="sts-workspace-status" data-workspace-state="loading"><span class="sts-loader"></span><strong>' + __("Loading workspace preview…") + "</strong></div>" +
			'<div class="sts-workspace-status" data-workspace-state="empty"><strong>' + __("No visible workspaces are available.") + "</strong></div>" +
			'<div class="sts-workspace-status" data-workspace-state="error"><strong>' + __("Workspace preview could not be loaded.") + "</strong></div>" +
			'<iframe id="sts-workspace-iframe" tabindex="-1" aria-hidden="true" title="' + __("Read-only workspace preview") +
			'" sandbox="allow-scripts allow-same-origin"></iframe><div class="sts-workspace-shield" aria-hidden="true"></div></div>';
	}

	_workspace_route(page) {
		page = page || {};
		var supplied = page.route !== undefined && page.route !== null && String(page.route).trim() !== "";
		var route = supplied ? String(page.route).trim() : String(page.title || page.name || "").trim()
			.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
		if (!route || /^[a-z][a-z0-9+.-]*:/i.test(route) || /^\/\//.test(route) || /[\\?#\u0000-\u001f]/.test(route)) return "";
		if (route.indexOf("/desk/") === 0) route = route.slice(6);
		else if (route.charAt(0) === "/") return "";
		try { route = decodeURIComponent(route); } catch (e) { return ""; }
		var segments = route.split("/");
		if (!segments.length || segments.some(function (segment) {
			return !segment || segment === "." || segment === ".." || segment.toLowerCase() === "theme-studio";
		})) return "";
		return "/desk/" + segments.map(function (segment) { return encodeURIComponent(segment); }).join("/");
	}

	_normalize_workspaces(message) {
		message = message || {};
		var seen = Object.create(null);
		var self = this;
		return [
			{ id: "system", label: __("System workspaces"), input: message.pages || [] },
			{ id: "custom", label: __("Custom workspaces"), input: message.private_pages || [] },
		].map(function (group) {
			var pages = Array.isArray(group.input) ? group.input : [];
			return {
				id: group.id,
				label: group.label,
				pages: pages.reduce(function (visible, page) {
					if (!page || typeof page !== "object") return visible;
					var hidden = page.is_hidden !== undefined ? page.is_hidden : page.hidden;
					if (hidden === true || hidden === 1 || String(hidden).toLowerCase() === "true" || String(hidden) === "1" || page.is_visible === false) return visible;
					var title = String(page.title || page.name || "").trim();
					var url = self._workspace_route(page);
					var key = url.toLowerCase();
					if (!title || !url || seen[key]) return visible;
					seen[key] = true;
					visible.push({ title: title, url: url, source: group.id });
					return visible;
				}, []),
			};
		});
	}

	_load_workspaces() {
		var self = this;
		if (this.workspace_paused) return false;
		var generation = (this.workspace_load_generation || 0) + 1;
		this.workspace_load_generation = generation;
		this.workspace_request_active = true;
		this._set_workspace_state("loading");
		frappe.call({
			method: "solvronix_desk.api.get_workspaces",
				callback: function (response) {
					if (generation !== self.workspace_load_generation || self.workspace_paused) return;
					self.workspace_request_active = false;
					var message = (response && response.message) || {};
					if (message.unavailable) {
						self._clear_workspace_selection();
						self.workspace_groups = [];
					self.workspace_routes = Object.create(null);
					self._render_workspace_selector();
					self._set_workspace_state("error");
					return;
				}
				self.workspace_groups = self._normalize_workspaces(message);
				self.workspace_routes = Object.create(null);
				var first = "";
				self.workspace_groups.forEach(function (group) {
					group.pages.forEach(function (page) {
						self.workspace_routes[page.url] = true;
						if (!first) first = page.url;
					});
				});
				self._render_workspace_selector();
					if (!first) {
						self._clear_workspace_selection();
						self._set_workspace_state("empty");
					}
					else self._select_workspace(first);
				},
				error: function () {
					if (generation !== self.workspace_load_generation || self.workspace_paused) return;
					self.workspace_request_active = false;
					self._clear_workspace_selection();
					self.workspace_groups = [];
				self.workspace_routes = Object.create(null);
				self._render_workspace_selector();
				self._set_workspace_state("error");
			},
		});
		return true;
	}

	_pause_workspace_preview() {
		this._clear_workspace_selection();
		if (this.workspace_paused) return false;
		this.workspace_paused = true;
		this.workspace_load_generation = (this.workspace_load_generation || 0) + 1;
		this.workspace_request_active = false;
		this.workspace_url = "";
		if (this.$workspace_iframe && this.$workspace_iframe.attr) this.$workspace_iframe.attr("src", "about:blank");
		return true;
	}

	_resume_workspace_preview() {
		if (!this.workspace_paused) return false;
		this.workspace_paused = false;
		this._load_workspaces();
		return true;
	}

	_render_workspace_selector() {
		if (!this.$root || !this.$root.find) return;
		var $picker = this.$root.find(".sts-workspace-picker");
		if (!$picker.length) return;
		$picker.replaceWith(this._workspace_selector_html(this.workspace_groups));
		var hasPages = this.workspace_groups.some(function (group) { return group.pages.length; });
		this.$root.find("#sts-workspace-select").prop("disabled", !hasPages);
	}

	_set_workspace_state(state) {
		if (this.$workspace_scene && this.$workspace_scene.attr) this.$workspace_scene.attr("data-state", state);
	}

	_select_workspace(url) {
		url = String(url || "");
		if (!Object.prototype.hasOwnProperty.call(this.workspace_routes || {}, url)) return false;
		if (!this.$workspace_iframe || !this.$workspace_iframe.length) return false;
		if (this.workspace_url !== url) this._clear_workspace_selection();
		this.workspace_url = url;
		this._set_workspace_state("loading");
		this.$workspace_iframe.attr("src", url);
		return true;
	}

	_forward_workspace_wheel(event) {
		if (event && event.preventDefault) event.preventDefault();
		try {
			var frame = this.$workspace_iframe && this.$workspace_iframe.length && this.$workspace_iframe[0];
			if (!frame) return false;
			var deltaX = Number(event && event.deltaX) || 0;
			var deltaY = Number(event && event.deltaY) || 0;
			var frameDocument = frame.contentDocument || (frame.contentWindow && frame.contentWindow.document);
			var target = null;
			var isScrollable = function (element) {
				return !!element && (
					Number(element.scrollHeight) > Number(element.clientHeight) ||
					Number(element.scrollWidth) > Number(element.clientWidth)
				);
			};
			if (frameDocument && typeof frameDocument.querySelector === "function") {
				[".main-section", ".layout-main-section-wrapper", ".layout-main-section", ".page-body"].some(function (selector) {
					var candidate = frameDocument.querySelector(selector);
					if (!isScrollable(candidate)) return false;
					target = candidate;
					return true;
				});
			}
			if (!target && frameDocument && isScrollable(frameDocument.scrollingElement)) {
				target = frameDocument.scrollingElement;
			}
				if (target) {
					if (typeof target.scrollBy === "function") target.scrollBy(deltaX, deltaY);
					else {
					target.scrollLeft = (Number(target.scrollLeft) || 0) + deltaX;
						target.scrollTop = (Number(target.scrollTop) || 0) + deltaY;
					}
					this._schedule_workspace_reanchor();
					return true;
				}
				if (!frame.contentWindow || typeof frame.contentWindow.scrollBy !== "function") return false;
				frame.contentWindow.scrollBy(deltaX, deltaY);
				this._schedule_workspace_reanchor();
				return true;
		} catch (e) {
			return false;
		}
	}

	_classify_workspace_target(element, frameDocument) {
		if (!element) return null;
		var selectors = [
			["workspace.button", 'button,.btn,[role="button"],.shortcut-widget-box,.widget-control,.dropdown-toggle'],
			["workspace.text", "a,h1,h2,h3,h4,h5,h6,p,label,small,.widget-title,.widget-subtitle,.link-content,.text-muted"],
			["workspace.card", ".number-card,.number-widget-box,.number-card-widget-box", "number-card"],
			["workspace.card", ".widget,.widget-group,.number-card,.dashboard-widget-box,.card,.onboarding-widget-box,.links-widget-box,.quick-list-widget-box,.custom-block"],
			["workspace.background", ".workspace-container,.layout-main-section,.page-container,.page-body,body"],
		];
		try {
			var runtime = frameDocument && frameDocument.defaultView && frameDocument.defaultView.solvronixChartRuntime;
			if (runtime && typeof runtime.describe === "function") {
				var descriptor = runtime.describe(element);
				if (descriptor && descriptor.id) {
					return {
						id: "workspace.chart",
						chart_id: descriptor.id,
						family: descriptor.family || "",
						capabilities: descriptor.capabilities || descriptor.capability || "full",
						series: descriptor.series || [],
						element: descriptor.element || descriptor.root || element,
					};
				}
			}
			if (typeof element.closest === "function") {
				for (var i = 0; i < selectors.length; i++) {
					var matched = element.closest(selectors[i][1]);
					if (matched) {
						var target = { id: selectors[i][0], element: matched };
						if (selectors[i][2]) target.variant = selectors[i][2];
						if (typeof matched.matches === "function") {
							if (target.id === "workspace.button" && matched.matches(".shortcut-widget-box")) target.variant = "shortcut";
							if (target.id === "workspace.card" && matched.matches(".number-card")) target.variant = "number-card";
						}
						return target;
					}
				}
			}
		} catch (e) {
			return null;
		}
		try {
			var fallback = frameDocument.body || frameDocument.documentElement;
			return fallback ? { id: "workspace.background", element: fallback } : null;
		} catch (e) {
			return null;
		}
	}

	_select_workspace_target(event) {
		var selection = null;
		var previousSelection;
		var previousInspector;
		var transactionStarted = false;
		try {
			var frame = this.$workspace_iframe && this.$workspace_iframe.length && this.$workspace_iframe[0];
			if (!frame || typeof frame.getBoundingClientRect !== "function") return false;
			var frameDocument = frame.contentDocument || (frame.contentWindow && frame.contentWindow.document);
			var rect = frame.getBoundingClientRect();
			if (!frameDocument || !rect || typeof frameDocument.elementFromPoint !== "function") return false;
			if (
				!Number.isFinite(rect.left) || !Number.isFinite(rect.top) ||
				!Number.isFinite(rect.width) || !Number.isFinite(rect.height) ||
				rect.width <= 0 || rect.height <= 0
			) return false;
			var x = event.clientX - rect.left;
			var y = event.clientY - rect.top;
			if (!Number.isFinite(x) || !Number.isFinite(y) || x < 0 || y < 0 || x >= rect.width || y >= rect.height) {
				return false;
			}
			var hit = frameDocument.elementFromPoint(x, y);
			if (!hit) return false;
			selection = this._classify_workspace_target(hit, frameDocument);
			if (!selection) return false;
			if (this._install_workspace_inspector_css(frameDocument) !== true) return false;
			previousSelection = this.workspace_selection;
			previousInspector = this.selected_inspector;
			transactionStarted = true;
			if (this.workspace_selection && this.workspace_selection.element) {
				this.workspace_selection.element.classList.remove("st-theme-workspace-inspected");
			}
			selection.element.classList.add("st-theme-workspace-inspected");
			this.workspace_selection = { id: selection.id, element: selection.element };
			if (Object.prototype.hasOwnProperty.call(selection, "variant")) {
				this.workspace_selection.variant = selection.variant;
			}
			var workspaceSelection = this.workspace_selection;
			["chart_id", "family", "capabilities", "series"].forEach(function (key) {
				if (Object.prototype.hasOwnProperty.call(selection, key)) workspaceSelection[key] = selection[key];
			});
			if (selection.chart_id) this.selected_chart_id = selection.chart_id;
			this.selected_inspector = selection.id;
			this._render_inspector();
			this._schedule_workspace_reanchor();
			return true;
		} catch (e) {
			if (!transactionStarted) return false;
			try {
				if (selection && selection.element) {
					selection.element.classList.remove("st-theme-workspace-inspected");
				}
			} catch (removeError) {}
			try {
				if (previousSelection && previousSelection.element) {
					previousSelection.element.classList.add("st-theme-workspace-inspected");
				}
			} catch (restoreHighlightError) {}
			try { this.workspace_selection = previousSelection; } catch (restoreSelectionError) {}
			try { this.selected_inspector = previousInspector; } catch (restoreInspectorError) {}
			try { this._render_inspector(); } catch (restoreRenderError) {}
			return false;
		}
	}

	/* The preview frame is a real Desk page: switch its own layout runtime so
	   "Desk layout" previews the full top-bar layout, not just the CSS. */
	_sync_workspace_desk_layout(frameDocument, workspaceOn) {
		try {
			var win = frameDocument.defaultView;
			var layout = win && win.solvronix_desk && win.solvronix_desk.workspaceLayout;
			if (!win.frappe || !win.frappe.boot || !layout) return;
			var bootConfig = (win.frappe.boot.st_theme_config = win.frappe.boot.st_theme_config || {});
			var next = workspaceOn ? "Workspace" : "Standard";
			/* theme_runtime in the frame re-applies the viewer's own layout on
			   every refresh; this pin makes it keep the draft's layout. */
			win.__stPreviewDeskLayout = next;
			if (bootConfig.desk_layout === next) return;
			bootConfig.desk_layout = next;
			layout.apply();
		} catch (e) {
			/* Preview only; the published layout is unaffected. */
		}
	}

	_sync_workspace_document_state(frameDocument) {
		try {
			var frame = this.$workspace_iframe && this.$workspace_iframe.length && this.$workspace_iframe[0];
			frameDocument = frameDocument || (frame && (frame.contentDocument || (frame.contentWindow && frame.contentWindow.document)));
			if (!frameDocument || !frameDocument.documentElement) return false;
			var root = frameDocument.documentElement;
			var c = this.config || {};
			var shortcutStyle = String(c.shortcut_style || "Soft").toLowerCase();
			var attributes = {
				"data-theme": this.workspace_preview_theme || "light",
				"data-density": String(c.density || "Comfortable").toLowerCase(),
				"data-layout": String(c.layout_mode || "Full Width").toLowerCase().replace(/\s+/g, "-"),
				"data-shortcuts": shortcutStyle,
				"data-st-shortcuts": shortcutStyle,
				"data-compact-forms": String(!!c.compact_forms),
				"data-high-contrast": String(!!c.high_contrast),
				"data-large-text": String(!!c.large_text),
			};
			Object.keys(attributes).forEach(function (name) { root.setAttribute(name, attributes[name]); });
			this._sync_workspace_desk_layout(frameDocument, c.desk_layout === "Workspace");
			return true;
		} catch (e) {
			return false;
		}
	}

	_install_workspace_read_only_guards(frameDocument) {
		try {
			if (!frameDocument || typeof frameDocument.addEventListener !== "function") return false;
			if (frameDocument.__stWorkspaceReadOnly) return true;
			var block = function (event) {
				event.preventDefault();
				if (event.stopImmediatePropagation) event.stopImmediatePropagation();
				else if (event.stopPropagation) event.stopPropagation();
			};
			var blockActivation = function (event) {
				if (["Enter", " ", "Spacebar"].indexOf(event.key) !== -1) block(event);
			};
			frameDocument.addEventListener("click", block, true);
			frameDocument.addEventListener("submit", block, true);
			frameDocument.addEventListener("keydown", blockActivation, true);
			if (frameDocument.body && frameDocument.body.setAttribute) frameDocument.body.setAttribute("inert", "");
			frameDocument.__stWorkspaceReadOnly = true;
			return true;
		} catch (e) {
			return false;
		}
	}

	/* Frappe 16.50+ moves a workspace under its module (/desk/home →
	   /desk/setup/home), so a loaded URL that only gained module segments
	   before the same workspace name is still the page that was asked for. */
	_is_same_workspace(loadedUrl, wantedUrl) {
		if (!loadedUrl || !wantedUrl) return false;
		if (loadedUrl === wantedUrl) return true;
		var loaded = loadedUrl.split("/");
		var wanted = wantedUrl.split("/");
		return wanted.length === 3 && loaded.length > 3 && loaded[1] === "desk" &&
			loaded[loaded.length - 1].toLowerCase() === wanted[2].toLowerCase();
	}

	_reject_workspace_iframe() {
		this._clear_workspace_selection();
		this.workspace_url = "";
		var blanked = false;
		try {
			var frame = this.$workspace_iframe && this.$workspace_iframe.length && this.$workspace_iframe[0];
			if (frame && frame.contentWindow && frame.contentWindow.location && typeof frame.contentWindow.location.replace === "function") {
				frame.contentWindow.location.replace("about:blank");
				blanked = true;
			}
		} catch (e) {}
		if (!blanked && this.$workspace_iframe && this.$workspace_iframe.attr) this.$workspace_iframe.attr("src", "about:blank");
		this._set_workspace_state("error");
		return false;
	}

	_workspace_iframe_loaded() {
		this._clear_workspace_selection();
		if (!this.workspace_url) return false;
		try {
			var frame = this.$workspace_iframe && this.$workspace_iframe.length && this.$workspace_iframe[0];
			if (!frame || !frame.contentWindow) return this._reject_workspace_iframe();
			var location = frame.contentWindow.location;
			if (String(location.search || "") || String(location.hash || "")) return this._reject_workspace_iframe();
			var loadedUrl = this._workspace_route({ route: location.pathname });
			if (!this._is_same_workspace(loadedUrl, this.workspace_url) || !Object.prototype.hasOwnProperty.call(this.workspace_routes || {}, this.workspace_url)) {
				return this._reject_workspace_iframe();
			}
			var frameDocument = frame.contentDocument || frame.contentWindow.document;
			this._install_workspace_inspector_css(frameDocument);
			this._install_workspace_read_only_guards(frameDocument);
			this._sync_workspace_document_state(frameDocument);
			this._apply_chart_runtime_to_workspace();
			this._set_workspace_state("ready");
			this._inject_workspace_css(this.workspace_preview_css);
			return true;
		} catch (e) {
			return this._reject_workspace_iframe();
		}
	}

	_install_workspace_inspector_css(frameDocument) {
		try {
			if (
				!frameDocument || !frameDocument.head ||
				typeof frameDocument.createElement !== "function" ||
				typeof frameDocument.getElementById !== "function"
			) return false;
			var inspectorCss = ".st-theme-workspace-inspected:not(#st-theme-workspace-inspector-sentinel){outline:2px solid #5b8def !important;outline-offset:2px !important;}";
			var element = frameDocument.getElementById("st-studio-workspace-inspector");
			var isNew = !element;
			if (isNew) {
				element = frameDocument.createElement("style");
				if (
					String(element && (element.tagName || element.nodeName) || "").toUpperCase() !== "STYLE" ||
					typeof element.setAttribute !== "function" ||
					typeof element.getAttribute !== "function"
				) return false;
				element.setAttribute("data-st-theme-owner", "solvronix-desk");
			} else if (
				String(element.tagName || element.nodeName || "").toUpperCase() !== "STYLE" ||
				typeof element.getAttribute !== "function" ||
				element.getAttribute("data-st-theme-owner") !== "solvronix-desk" ||
				(element.parentNode && element.parentNode !== frameDocument.head)
			) {
				return false;
			}
			element.id = "st-studio-workspace-inspector";
			element.textContent = inspectorCss;
			frameDocument.head.appendChild(element);
			return true;
		} catch (e) {
			return false;
		}
	}

	_inject_workspace_css(css) {
		try {
			var frame = this.$workspace_iframe && this.$workspace_iframe.length && this.$workspace_iframe[0];
			var frameDocument = frame && (frame.contentDocument || (frame.contentWindow && frame.contentWindow.document));
			if (!frameDocument || !frameDocument.head) return false;
			var element = frameDocument.getElementById("st-studio-workspace-draft") || frameDocument.createElement("style");
			element.id = "st-studio-workspace-draft";
			element.textContent = String(css || "");
			if (!element.parentNode) frameDocument.head.appendChild(element);
			var inspectorInstalled = false;
			try { inspectorInstalled = this._install_workspace_inspector_css(frameDocument) === true; } catch (e) {}
			if (!inspectorInstalled && this.workspace_selection) {
				try { this._clear_workspace_selection(); } catch (e) {}
			}
			this._schedule_workspace_reanchor();
			return true;
		} catch (e) {
			return false;
		}
	}

	/* ── 5. PREVIEW BLOCK LAYOUT ──────────────────────────────────────────────
	   Rebuild block order from stable IDs while preserving the active scene. */
		render_blocks() {
		var blocks = {
			metrics:
				'<section class="sts-block sts-metrics" draggable="true" data-block="metrics" data-inspector="dashboard.metrics"><div class="sts-drag">' + this._icon("grip") + "</div>" +
				[["Revenue", "$84.2k", "+12.4%"], ["Invoices", "128", "+8.1%"], ["Customers", "846", "+4.6%"]].map(function (m, i) {
					return '<article><div class="sts-metric-icon m' + i + '"></div><small>' + __(m[0]) + "</small><strong>" + m[1] +
						'</strong><em>' + m[2] + "</em></article>";
				}).join("") + "</section>",
			chart:
				'<section class="sts-block sts-chart-card" draggable="true" data-block="chart" data-inspector="dashboard.chart"><div class="sts-drag">' + this._icon("grip") +
				'</div><div class="sts-card-head"><div><strong>' + __("Revenue overview") + "<small>" + __("Last 6 months") +
				'</small></strong></div><button>•••</button></div><div class="sts-chart"><span style="--h:42%"></span><span style="--h:64%"></span>' +
				'<span style="--h:53%"></span><span style="--h:82%"></span><span style="--h:68%"></span><span style="--h:91%"></span></div>' +
				'<div class="sts-chart-labels"><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span><span>Jul</span></div></section>',
			activity:
				'<section class="sts-block sts-activity" draggable="true" data-block="activity" data-inspector="dashboard.activity"><div class="sts-drag">' + this._icon("grip") +
				'</div><div class="sts-card-head"><strong>' + __("Recent activity") + '</strong><a>' + __("View all") + '</a></div>' +
				'<div class="sts-activity-row"><i>SI</i><span><b>INV-2026-0841</b><small>' + __("Sales invoice · 2 min ago") + '</small></span><strong>$2,480</strong></div>' +
				'<div class="sts-activity-row"><i>PO</i><span><b>PO-2026-0138</b><small>' + __("Purchase order · 18 min ago") + '</small></span><strong>$980</strong></div></section>',
			quick_actions:
				'<section class="sts-block sts-quick-actions" draggable="true" data-block="quick_actions" data-inspector="dashboard.shortcuts"><div class="sts-drag">' + this._icon("grip") +
				'</div><div class="sts-card-head"><strong>' + __("Quick actions") + '</strong></div><div><button>＋ ' + __("Invoice") +
				'</button><button>＋ ' + __("Customer") + '</button><button>＋ ' + __("Task") + "</button></div></section>",
		};
		var self = this;
		this.$canvas.html(this.config.layout.map(function (key) { return blocks[key]; }).join(""));
		this.$canvas.find(".sts-block").each(function () {
			this.addEventListener("dragstart", function () {
				self.dragged = this;
				this.classList.add("dragging");
			});
			this.addEventListener("dragend", function () {
				this.classList.remove("dragging");
				self.dragged = null;
				self._sync_layout();
			});
			this.addEventListener("dragover", function (e) {
				e.preventDefault();
				if (!self.dragged || self.dragged === this) return;
				var rect = this.getBoundingClientRect();
				var after = e.clientY > rect.top + rect.height / 2;
				self.$canvas[0].insertBefore(self.dragged, after ? this.nextSibling : this);
			});
		});
		this._restore_inspector_highlight();
	}

	_chart_definition(path) {
		var parts = this._chart_path_parts(path);
		if (parts.some(function (part) { return !part || ["__proto__", "prototype", "constructor"].indexOf(part) !== -1; })) return null;
		var groups = this._chart_schema().groups || {};
		if (parts[0] === "series" && parts.length === 3 && parts[1].indexOf("session:") !== 0 && parts[2] !== "palette") {
			return (groups.series_defaults || {})[parts[2]] || null;
		}
		return parts.length === 2 ? ((groups[parts[0]] || {})[parts[1]] || null) : null;
	}

	_chart_input_value(element, definition) {
		var type = definition && definition.type;
		if (type === "boolean") return { value: !!element.checked };
		if (type === "palette") {
			var palette = String(element.value || "").split(",").map(function (item) { return item.trim().toUpperCase(); }).filter(Boolean);
			if (!palette.length || palette.length > (definition.max_items || 8) || palette.some(function (item) { return !/^#[0-9A-F]{6}$/.test(item); })) {
				return { error: "Use 1–" + (definition.max_items || 8) + " six-digit hex colours" };
			}
			return { value: palette };
		}
		if (type === "color" || type === "optional_color") {
			var color = String(element.value || "").trim().toUpperCase();
			if (color || type === "color") {
				if (!/^#[0-9A-F]{6}$/.test(color)) return { error: "Use a six-digit hex colour" };
			}
			return { value: color };
		}
		if (type === "integer" || type === "number" || type === "optional_number") {
			if (type === "optional_number" && String(element.value || "").trim() === "") return { value: null };
			var number = Number(element.value);
			if (!Number.isFinite(number) || (type === "integer" && Math.floor(number) !== number) ||
				(definition.min != null && number < definition.min) || (definition.max != null && number > definition.max)) {
				return { error: "Enter a valid value within the allowed range" };
			}
			return { value: number };
		}
		return { value: String(element.value || "") };
	}

	_refresh_chart_editor() {
		if (!this.$root || !this.$root.find) return;
		var $current = this.$root.find(".sts-chart-system");
		if ($current && $current.length && $current.replaceWith) $current.replaceWith(this._chart_system_html());
		if (this.selected_inspector === "workspace.chart" || this.selected_inspector === "charts.chart") {
			this._render_inspector();
			this._restore_inspector_highlight();
		}
	}

	/* ── 6. EVENT BINDINGS ───────────────────────────────────────────────────
	   Delegation keeps the generated control surface cheap to re-render. */
	bind() {
		var self = this;
		$(window).off("resize.stsInspector").on("resize.stsInspector", function () {
			self._fit_preview();
			self._restore_inspector_highlight();
		});
		this.$root.on("click", ".sts-pane-switch [data-sts-pane]", function () {
			self._show_pane(this.getAttribute("data-sts-pane"));
		});
		$(window).off("st-theme-os-mode-change.stsThemeMode")
			.on("st-theme-os-mode-change.stsThemeMode", function () {
				if (self.page_active && self.config && self.config.preferred_mode === "Auto") {
					self.apply();
				}
			});
		$(window).off("st:user-theme-mode-changed.stsThemeMode")
			.on("st:user-theme-mode-changed.stsThemeMode", function (event) {
				var nativeEvent = event.originalEvent || event;
				var mode = nativeEvent.detail && nativeEvent.detail.mode;
				var preferred = { light: "Light", dark: "Dark", auto: "Auto" }[mode];
				if (!self.page_active || !self.config || !preferred || self.config.preferred_mode === preferred) return;
				self._checkpoint();
				self.config.preferred_mode = preferred;
				self.$root.find('[data-setting="preferred_mode"]').val(preferred);
				self.changed();
			});
		this.$root.find(".sts-stage,.sts-preview-page").on("scroll.stsInspector", function () {
			self._restore_inspector_highlight();
		});
		this.$root.on("click", "[data-inspector]", function (event) {
			var closest = $(event.target).closest("[data-inspector]")[0];
			if (this !== closest) return;
			event.stopPropagation();
			self._select_inspector($(this).data("inspector"), this);
		});
		this.$root.on("click", "[data-inspector-close]", function () {
			self._clear_workspace_selection(false);
			self.selected_inspector = null;
			self._render_inspector();
		});
		this.$root.on("click", "[data-open-control-section]", function () {
			var section = $(this).data("open-control-section");
			self._show_pane("controls");
			self.active_section = section;
			self.$root.find("[data-section-tab]").removeClass("active").filter('[data-section-tab="' + section + '"]').addClass("active");
			self.$root.find(".sts-control-panel").removeClass("active").filter('[data-section="' + section + '"]').addClass("active");
			self.$root.find('[data-section="' + section + '"]')[0].scrollIntoView({ behavior: "smooth", block: "start" });
			self._clear_workspace_selection(false);
			self.selected_inspector = null;
			self._render_inspector();
		});
		this.$root.on("input change", "[data-chart-path]", function () {
			var $input = $(this), path = $input.data("chart-path");
			var parsed = self._chart_input_value(this, self._chart_definition(path));
			var invalidKey = ($input.data("chart-scope") || "global") + ":" + ($input.data("chart-id") || "") + ":" + path;
			if (parsed.error) {
				self.chart_invalid[invalidKey] = parsed.error;
				$input.attr("aria-invalid", "true");
				$input.closest(".sts-chart-field").find(".sts-chart-error").text(parsed.error);
				return;
			}
			delete self.chart_invalid[invalidKey];
			$input.removeAttr("aria-invalid");
			$input.closest(".sts-chart-field").find(".sts-chart-error").text("");
			self._set_chart_value($input.data("chart-scope"), $input.data("chart-id"), path, parsed.value);
			$input.closest(".sts-chart-field").attr("data-chart-owner", $input.data("chart-scope"));
		});
		this.$root.on("click", "[data-chart-reset-property]", function () {
			self._reset_chart_property($(this).data("chart-scope"), $(this).data("chart-id"), $(this).data("chart-reset-property"));
			self._refresh_chart_editor();
		});
		this.$root.on("click", "[data-reset-chart]", function () {
			self._reset_chart($(this).data("reset-chart"));
			self._refresh_chart_editor();
		});
		this.$root.on("click", "[data-reset-global-charts]", function () {
			self._reset_global_charts();
			self._refresh_chart_editor();
		});
		this.$root.on("click", "[data-select-chart]", function () {
			self._select_registry_chart($(this).data("select-chart"));
		});
		this.$root.on("click", "[data-chart-preview-card]", function () {
			self._select_chart_preview($(this).data("chart-preview-kind"), this);
		});
		this.$root.on("input", "[data-chart-search]", function () {
			var query = String(this.value || "").trim().toLowerCase();
			self.$root.find("[data-chart-registry-list] [data-select-chart]").each(function () {
				$(this).toggle(!query || $(this).text().toLowerCase().indexOf(query) !== -1);
			});
		});
		this.$root.on("input change", "[data-setting]", function () {
			var key = $(this).data("setting");
			self._checkpoint();
			if (this.type === "color") {
				self.config[key] = this.value.toUpperCase();
				self.$root.find('[data-hex="' + key + '"]').val(self.config[key]);
			} else if (this.type === "range") {
				self.config[key] = parseInt(this.value, 10);
				var $output = self.$root.find('[data-output="' + key + '"]');
				$output.text(this.value + ($output.data("unit") || ""));
			} else if (this.type === "checkbox") {
				self.config[key] = !!this.checked;
			} else if ($(this).data("palette")) {
				self.config[key] = String(this.value || "").split(",").map(function (item) {
					return item.trim().toUpperCase();
				}).filter(function (item) { return /^#[0-9A-F]{6}$/.test(item); });
			} else {
				self.config[key] = this.value;
			}
			self._use_custom_status_palette(key);
			if (key === "chart_background" || key === "chart_palette") {
				self.config.chart_system_version = self._chart_schema().version || 1;
				self.config.chart_defaults = self.config.chart_defaults || {};
				self._set_chart_path(
					self.config.chart_defaults,
					key === "chart_background" ? "surface.background" : "series_defaults.palette",
					self.config[key]
				);
			}
			self._sync_setting_inputs(key, this);
			self.changed();
		});
		this.$root.on("change", "[data-hex]", function () {
			var key = $(this).data("hex");
			var value = String(this.value || "").trim().toUpperCase();
			if (value && !/^#[0-9A-F]{6}$/.test(value)) {
				frappe.show_alert({ message: __("Use a six-digit hex color, for example #1B3F7E"), indicator: "orange" });
				$(this).val(self.config[key] || "");
				return;
			}
			self._checkpoint();
			self.config[key] = value;
			self._use_custom_status_palette(key);
			self._sync_setting_inputs(key, this);
			self.changed();
		});
		this.$root.on("click", "[data-clear]", function () {
			var key = $(this).data("clear");
			self._checkpoint();
			self.config[key] = "";
			self._sync_setting_inputs(key);
			self.changed();
		});
		/* Frappe's Attach Image prompt provides upload, library, and URL support
		   without coupling Theme Studio to the FileUploader implementation. */
		this.$root.on("click", "[data-upload-setting]", function () {
			var key = $(this).data("upload-setting");
			var label = $(this).data("upload-label") || __("Choose image");
			frappe.prompt(
				{ fieldname: "file_url", fieldtype: "Attach Image", label: label, default: self.config[key] || "" },
				function (values) {
					self._checkpoint();
					self.config[key] = values.file_url || "";
					self._sync_setting_inputs(key);
					self.changed();
				},
				label,
				__("Use file")
			);
		});
		this.$root.on("click", ".sts-preset", function () {
			self._checkpoint();
			self.config.brand_color = $(this).data("brand");
			self.config.accent_color = $(this).data("accent");
			self._sync_setting_inputs("brand_color");
			self._sync_setting_inputs("accent_color");
			self.changed();
		});
		this.$root.on("click", ".sts-segments button", function () {
			self._checkpoint();
			self.config.shadow_style = $(this).data("value");
			self.changed();
		});
		this.$root.on("click", "[data-device]", function () {
			self.$root.find("[data-device]").removeClass("active");
			$(this).addClass("active");
			self.$preview.attr("data-device", $(this).data("device"));
			self._fit_preview();
			self._restore_inspector_highlight();
			setTimeout(function () { self._restore_inspector_highlight(); }, 340);
		});
		this.$root.on("click", "[data-preview-scene]", function () {
			self._activate_preview_scene($(this).data("preview-scene"));
		});
		this.$root.on("change", "#sts-workspace-select", function () {
			self._select_workspace(this.value);
		});
		this.$workspace_iframe.on("load.stsWorkspace", function () {
			self._workspace_iframe_loaded();
		}).on("error.stsWorkspace", function () {
			self._clear_workspace_selection();
			self._set_workspace_state("error");
		});
		this.$root.on("click", ".sts-workspace-shield", function (event) {
			self._select_workspace_target(event.originalEvent || event);
		});
		this.$root.on("wheel", ".sts-workspace-shield", function (event) {
			self._forward_workspace_wheel(event.originalEvent || event);
		});
		/* Touch: the shield blocks the iframe, so forward finger drags as
		   scroll deltas the same way the wheel handler does. */
		var touchPoint = null;
		this.$root.on("touchstart", ".sts-workspace-shield", function (event) {
			var touch = (event.originalEvent || event).touches;
			touchPoint = touch && touch.length === 1 ? { x: touch[0].clientX, y: touch[0].clientY } : null;
		});
		this.$root.on("touchmove", ".sts-workspace-shield", function (event) {
			var nativeEvent = event.originalEvent || event;
			var touch = nativeEvent.touches;
			if (!touchPoint || !touch || touch.length !== 1) return;
			var next = { x: touch[0].clientX, y: touch[0].clientY };
			self._forward_workspace_wheel({
				deltaX: touchPoint.x - next.x,
				deltaY: touchPoint.y - next.y,
				preventDefault: function () { if (nativeEvent.cancelable) nativeEvent.preventDefault(); },
			});
			touchPoint = next;
		});
		this.$root.on("touchend touchcancel", ".sts-workspace-shield", function () {
			touchPoint = null;
		});
		this.$root.on("click", ".sts-sidebar-toggle", function () {
			self._checkpoint();
			var expanded = !self.$preview.find(".sts-preview-sidebar").hasClass("is-expanded");
			self.config.sidebar_mode = expanded ? "Expanded" : "Compact";
			self._sync_setting_inputs("sidebar_mode");
			self.changed();
		});
		this.$root.on("mouseenter mouseleave", ".sts-preview-sidebar", function (event) {
			if (!self.config.sidebar_auto_collapse) return;
			$(this).toggleClass("is-expanded", event.type === "mouseenter");
			self._restore_inspector_highlight();
		});
		this.$root.on("change", "[data-site-switch]", function () { self._save_site_switch(this); });
		this.$root.on("click", "[data-section-help]", function () {
			var id = $(this).data("section-help"), $box = self.$root.find('[data-help-for="' + id + '"]');
			var open = $box.prop("hidden");
			$box.prop("hidden", !open);
			$(this).attr("aria-expanded", open ? "true" : "false");
		});
		this.$root.on("click", "[data-section-tab]", function () {
			self.active_section = $(this).data("section-tab");
			self._remember_section();
			self.$root.find("[data-section-tab]").removeClass("active");
			$(this).addClass("active");
			self.$root.find(".sts-control-panel").removeClass("active")
				.filter('[data-section="' + self.active_section + '"]').addClass("active");
			self.$root.find("#sts-control-search").val("");
			self.$root.find(".sts-control-panel .sts-field,.sts-control-panel .sts-color-row,.sts-control-panel .sts-range-row,.sts-control-panel .sts-check").show();
			/* A floating inspector opened from a previous scene has no reason
			   to survive a section switch — leaving it open stranded a stale
			   panel over whatever scene/section the user navigated to next. */
			self._clear_workspace_selection(false);
			self.selected_inspector = null;
			self._render_inspector();
		});
		this.$root.on("input", "#sts-control-search", function () {
			self._search_controls(this.value);
		});
		this.$root.on("change", "[data-name-map] input", function () {
			var $wrap = $(this).closest("[data-name-map]"), key = $wrap.data("name-map");
			self._checkpoint();
			self.config[key] = self._read_name_map($wrap);
			/* Keep one empty row at the end for the next rename. */
			var $rows = $wrap.find(".sts-name-row"), $last = $rows.last();
			if ($last.find("[data-name-original]").val() || $last.find("[data-name-new]").val()) {
				var $blank = $last.clone();
				$blank.find("input").val("");
				$wrap.append($blank);
			}
			self.changed();
		});
		this.$root.on("click", "[data-apply-json]", function () {
			self._apply_json_setting($(this).data("apply-json"));
		});
		this.$root.on("click", '[data-action="apply-raw-json"]', function () { self._apply_raw_json(); });
		this.$root.on("click", "[data-reset-section]", function () { self._reset_section($(this).data("reset-section")); });
		this.$root.on("click", "[data-profile-action]", function () { self._profile_action($(this).data("profile-action")); });
		this.$root.on("change", "#sts-profile-select", function () { self._sync_profile_actions(); });
		this.$root.on("click", "[data-load-viewer-profile]", function () {
			self.$root.find("#sts-profile-select").val($(this).attr("data-load-viewer-profile"));
			self._sync_profile_actions();
			self._profile_action("apply");
		});
		this.$root.on("click", '[data-action="save-draft"]', function () { self.save_draft(); });
		this.$root.on("click", '[data-action="compare"]', function () { self.toggle_compare(); });
		this.$root.on("click", '[data-action="import"]', function () { self.$root.find("#sts-import-file").trigger("click"); });
		this.$root.on("change", "#sts-import-file", function () { self.import_theme(this.files && this.files[0]); });
		this.$root.on("click", '[data-action="export"]', function () { self.export_theme(); });
		this.$root.on("click", '[data-action="versions"]', function () { self.show_versions(); });
		this.$root.on("click", '[data-action="assignments"]', function () { self.show_assignments(); });
		this.$root.on("click", '[data-action="schedule"]', function () { self.show_schedule(); });
		this.$root.on("click", '[data-action="clear-cache"]', function () { self.clear_cache(); });
		this.$root.on("click", '[data-action="reset-all"]', function () { self._reset_all(); });
		this.$root.on("click", '[data-action="toggle-theme"]', function () { self.toggle_theme_enabled(); });
		this.$root.on("click", '[data-action="undo"]', function () { self.undo(); });
		this.$root.on("click", '[data-action="redo"]', function () { self.redo(); });
	}

	/* ── 7. SEARCH, JSON, AND RESET OPERATIONS ──────────────────────────────── */
	_search_controls(query) {
		query = String(query || "").trim().toLowerCase();
		this.$root.toggleClass("is-searching", !!query);
		var $panels = this.$root.find(".sts-control-panel");
		if (!query) {
			$panels.removeClass("search-match").filter('[data-section="' + this.active_section + '"]').addClass("active");
			return;
		}
		$panels.each(function () {
			var $panel = $(this), matches = 0;
			$panel.find(".sts-field,.sts-color-row,.sts-range-row,.sts-check").each(function () {
				var match = $(this).text().toLowerCase().indexOf(query) !== -1;
				$(this).toggle(match);
				if (match) matches++;
			});
			$panel.toggleClass("search-match", matches > 0);
		});
	}

	_apply_json_setting(key) {
		var raw = this.$root.find('[data-json-setting="' + key + '"]').val();
		try {
			var parsed = JSON.parse(raw || "[]");
			this._checkpoint();
			this.config[key] = parsed;
			this.changed();
			frappe.show_alert({ message: __("JSON applied"), indicator: "green" });
		} catch (error) {
			frappe.show_alert({ message: __("Invalid JSON: ") + error.message, indicator: "red" }, 5);
		}
	}

	_apply_raw_json() {
		try {
			var parsed = JSON.parse(this.$root.find("#sts-raw-theme-json").val() || "{}");
			if (!parsed || Array.isArray(parsed) || typeof parsed !== "object") throw new Error("Theme JSON must be an object");
			this._checkpoint();
			this.config = $.extend(true, {}, this.config, parsed);
			this._refresh_controls();
			frappe.show_alert({ message: __("Raw theme JSON applied"), indicator: "green" });
		} catch (error) {
			frappe.show_alert({ message: __("Invalid theme JSON: ") + error.message, indicator: "red" }, 5);
		}
	}

	_default_config() {
		var profile = ((this.state && this.state.profiles) || []).find(function (item) {
			return item.id === "builtin-frappe";
		});
		return this._clone(profile ? profile.config : this.saved);
	}

	_section_keys(sectionId) {
		var section = solvronix_desk.theme_studio_sections.find(function (item) { return item.id === sectionId; });
		/* Site switches save on click and are not part of the theme, so Reset leaves them alone. */
		return section ? section.controls
			.filter(function (control) { return control[2] !== "site-switch" && control[2] !== "heading"; })
			.map(function (control) { return control[0]; })
			.filter(function (key) { return key && key !== "operations" && key !== "raw_theme_json"; }) : [];
	}

	/* /desk/theme-studio?section=menus opens that section; the URL follows the open tab. */
	_requested_section() {
		var id = "";
		try { id = new URLSearchParams(window.location.search).get("section") || ""; } catch (e) { return ""; }
		return solvronix_desk.theme_studio_sections.some(function (item) { return item.id === id; }) ? id : "";
	}

	_remember_section() {
		try {
			var url = new URL(window.location.href);
			url.searchParams.set("section", this.active_section);
			window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
		} catch (e) { /* the tab still switches */ }
	}

	_reset_section(sectionId) {
		var defaults = this._default_config(), keys = this._section_keys(sectionId);
		if (!keys.length) return;
		this._checkpoint();
		var self = this;
		keys.forEach(function (key) {
			if (defaults[key] !== undefined) self.config[key] = self._clone(defaults[key]);
		});
		this._refresh_controls();
		frappe.show_alert({ message: __("Section reset to default"), indicator: "blue" });
	}

	_reset_all() {
		var self = this;
		frappe.confirm(__("Reset every Theme Studio setting to the Frappe-friendly Light default?"), function () {
			self._checkpoint();
			self.config = self._default_config();
			self.active_profile = "builtin-frappe";
			self.render();
			self.changed();
		});
	}

	/* ── 8. PROFILE MANAGEMENT ───────────────────────────────────────────────
	   Built-ins are immutable; update/rename/delete remain custom-profile only. */
	_selected_profile() {
		var id = this.$root.find("#sts-profile-select").val();
		return ((this.state && this.state.profiles) || []).find(function (item) { return item.id === id; });
	}

	_sync_profile_actions() {
		var profile = this._selected_profile();
		var editable = !!profile && !profile.builtin;
		var $apply = this.$root.find('[data-profile-action="apply"]');
		var $update = this.$root.find('[data-profile-action="update"]');
		var $rename = this.$root.find('[data-profile-action="rename"]');
		var $delete = this.$root.find('[data-profile-action="delete"]');
		$apply.prop("disabled", !profile).attr(
			"title",
			profile ? __("Load selected profile") : __("Choose a profile to load")
		);
		[$update, $rename, $delete].forEach(function ($button) {
			$button.prop("disabled", !editable);
		});
		$update.attr("title", editable ? __("Update selected custom profile") : __("Select a custom profile to update"));
		$rename.attr("title", editable ? __("Rename selected custom profile") : __("Only custom profiles can be renamed"));
		$delete.attr("title", editable ? __("Delete selected custom profile") : __("Only custom profiles can be deleted"));
		this.$root.find('[data-profile-action="duplicate"]').attr(
			"title",
			profile ? __("Duplicate selected profile") : __("Save a copy of the current theme")
		);
	}

	/* "Make it the default for everyone" (Desk announcement) opens Studio with
	   frappe.route_options.st_profile: load that profile as an unpublished
	   draft; publishing stays a deliberate click. */
	_load_requested_profile() {
		var options = frappe.route_options || {};
		var id = options.st_profile;
		if (!id || !this.$root) return false;
		delete options.st_profile;
		var $select = this.$root.find("#sts-profile-select");
		if (!$select.find('option[value="' + String(id).replace(/"/g, "") + '"]').length) return false;
		$select.val(id);
		this._profile_action("apply");
		frappe.show_alert({
			message: __("{0} is loaded as a draft. Review it, then Publish theme to make it the default for everyone.", [
				frappe.utils.escape_html((this._selected_profile() || {}).name || id),
			]),
			indicator: "blue",
		}, 8);
		return true;
	}

	_profile_action(action) {
		var self = this, profile = this._selected_profile();
		if (action === "apply") {
			if (!profile) {
				frappe.show_alert({ message: __("Choose a theme profile first"), indicator: "orange" });
				return;
			}
			this._checkpoint();
			/* Profiles are a reusable VISUAL theme, not a site's identity — every
			   profile's stored config carries blank company_logo/app_title/
			   favicon/tagline unless it explicitly set them (see
			   theme_engine.IDENTITY_FIELDS), so loading one must not silently
			   wipe the site's actual branding out of the editor. */
			var previousIdentity = {
				company_logo: this.config.company_logo,
				app_title: this.config.app_title,
				favicon: this.config.favicon,
				tagline: this.config.tagline,
			};
			/* Site rules (app names, vendor links, help links) are not part of a look
			   either: keep the site's own (theme_engine.SITE_POLICY_FIELDS). */
			var sitePolicy = {};
			solvronix_desk.SITE_POLICY_FIELDS.forEach(function (field) {
				if (field in self.config) sitePolicy[field] = self._clone(self.config[field]);
			});
			this.config = this._clone(profile.config);
			Object.keys(previousIdentity).forEach(function (field) {
				if (!self.config[field]) self.config[field] = previousIdentity[field];
			});
			$.extend(this.config, sitePolicy);
			this.active_profile = profile.id;
			this.render();
			this.changed();
			return;
		}
		if (action === "create") {
			frappe.prompt(
				[
					{ fieldname: "name", fieldtype: "Data", label: __("Theme name"), reqd: 1 },
					{ fieldname: "description", fieldtype: "Small Text", label: __("Description") },
				],
				function (values) {
					self._call_profile("create", { name: values.name, description: values.description, config: self.config });
				},
				__("Save as custom theme")
			);
			return;
		}
		if (action === "duplicate") {
			var duplicateName = profile ? profile.name + " Copy" : __("Current Theme Copy");
			frappe.prompt(
				{ fieldname: "name", fieldtype: "Data", label: __("Copy name"), default: duplicateName, reqd: 1 },
				function (values) {
					if (profile) {
						self._call_profile("duplicate", { profile_id: profile.id, name: values.name });
					} else {
						self._call_profile("create", { name: values.name, config: self.config });
					}
				},
				__("Duplicate theme")
			);
			return;
		}
		if (!profile) {
			frappe.show_alert({ message: __("Select a custom profile for this action"), indicator: "orange" }, 4);
			return;
		}
		if (profile.builtin) {
			frappe.show_alert({ message: __("Built-in themes cannot be changed; duplicate it first"), indicator: "orange" }, 4);
			return;
		}
		if (action === "update") {
			this._call_profile("update", { profile_id: profile.id, name: profile.name, description: profile.description, config: this.config });
		} else if (action === "rename") {
			frappe.prompt(
				{ fieldname: "name", fieldtype: "Data", label: __("New name"), default: profile.name, reqd: 1 },
				function (values) { self._call_profile("rename", { profile_id: profile.id, name: values.name }); },
				__("Rename theme")
			);
		} else if (action === "delete") {
			frappe.confirm(__("Delete custom theme “{0}”?").replace("{0}", profile.name), function () {
				self._call_profile("delete", { profile_id: profile.id });
			});
		}
	}

	_call_profile(action, args) {
		var self = this;
		frappe.call({
			method: "solvronix_desk.theme_api.manage_theme_profile",
			args: $.extend({ action: action }, args || {}),
			freeze: true,
			callback: function (response) {
				if (!response.message) return;
				self.state = response.message;
				if (action === "create" || action === "duplicate") {
					var custom = self.state.profiles.filter(function (item) { return !item.builtin; });
					self.active_profile = custom.length ? custom[custom.length - 1].id : "";
				}
				self.render();
				frappe.show_alert({ message: __("Theme profiles updated"), indicator: "green" });
			},
		});
	}

	/* ── 9. DRAFTS, IMPORT/EXPORT, VERSIONS, AND DEPLOYMENT ────────────────── */
	_chart_inputs_valid() {
		if (!Object.keys(this.chart_invalid || {}).length) return true;
		frappe.show_alert({ message: __("Fix invalid chart values before saving or publishing"), indicator: "red" }, 5);
		return false;
	}

	save_draft() {
		if (!this._chart_inputs_valid()) return false;
		var self = this;
		frappe.call({
			method: "solvronix_desk.theme_api.save_theme_draft",
			args: { config: this.config },
			freeze: true,
			freeze_message: __("Saving private draft…"),
			callback: function (response) {
				if (!response.message) return;
				self.config = self._clone(response.message.config);
				self.chart_invalid = Object.create(null);
				self._update_wcag(response.message.wcag_failures);
				frappe.show_alert({ message: __("Draft saved; published theme is unchanged"), indicator: "blue" }, 4);
			},
		});
	}

	toggle_compare() {
		var $stage = this.$root.find(".sts-stage");
		var existing = $stage.find(".sts-default-frame");
		if (existing.length) {
			existing.remove();
			$stage.removeClass("is-comparing");
			this._fit_preview();
			this.$root.find('[data-action="compare"]').text(__("Compare with default"));
			return;
		}
		var defaults = this._default_config();
		var $clone = this.$preview.clone(false).removeAttr("id").addClass("sts-default-frame");
		$clone.prepend('<div class="sts-compare-label">' + __("Frappe-friendly default") + "</div>");
		this._apply_preview_vars($clone, defaults);
		$clone.css("zoom", "");
		$stage.addClass("is-comparing").append($clone);
		this._fit_preview();
		this.$root.find('[data-action="compare"]').text(__("Close comparison"));
	}

	export_theme() {
		var profile = this._selected_profile();
		var payload = {
			schema: "solvronix-theme/v1",
			name: profile ? profile.name : "Custom Theme",
			description: profile ? profile.description : "",
			exported_at: new Date().toISOString(),
			config: this.config,
		};
		var blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
		var url = URL.createObjectURL(blob), anchor = document.createElement("a");
		anchor.href = url;
		anchor.download = String(payload.name || "theme").toLowerCase().replace(/[^a-z0-9]+/g, "-") + ".json";
		anchor.click();
		setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
	}

	import_theme(file) {
		if (!file) return;
		var self = this, reader = new FileReader();
		reader.onload = function () {
			try {
				var data = JSON.parse(reader.result);
				frappe.call({
					method: "solvronix_desk.theme_api.import_theme_profile",
					args: { payload: data, name: data.name || file.name.replace(/\.json$/i, "") },
					freeze: true,
					callback: function (response) {
						if (!response.message) return;
						self.state = response.message;
						var custom = self.state.profiles.filter(function (item) { return !item.builtin; });
						var imported = custom[custom.length - 1];
						if (imported) {
							self.active_profile = imported.id;
							self.config = self._clone(imported.config);
						}
						self.render();
						self.changed();
						frappe.show_alert({ message: __("Theme imported"), indicator: "green" });
					},
				});
			} catch (error) {
				frappe.show_alert({ message: __("Invalid theme file: ") + error.message, indicator: "red" }, 5);
			}
		};
		reader.readAsText(file);
	}

	show_versions() {
		var self = this, versions = (this.state && this.state.versions) || [];
		var dialog = new frappe.ui.Dialog({ title: __("Theme version history"), fields: [{ fieldname: "versions", fieldtype: "HTML" }] });
		dialog.fields_dict.versions.$wrapper.html(
			'<div class="sts-version-list">' + (versions.length ? versions.map(function (version) {
				return '<div><span><b>' + self._esc(version.label || __("Published theme")) + "</b><small>" +
					self._esc(version.created || "") + " · " + self._esc(version.user || "") +
					'</small></span><button class="btn btn-xs btn-default" data-version="' + self._esc(version.id) + '">' + __("Restore as draft") + "</button></div>";
			}).join("") : '<p class="text-muted">' + __("No backups yet. A backup is created before every publish.") + "</p>") + "</div>"
		);
		dialog.fields_dict.versions.$wrapper.on("click", "[data-version]", function () {
			frappe.call({
				method: "solvronix_desk.theme_api.restore_theme_version",
				args: { version_id: $(this).data("version") },
				freeze: true,
				callback: function (response) {
					if (!response.message) return;
					self._checkpoint();
					self.config = self._clone(response.message.config);
					dialog.hide();
					self.render();
					self.changed();
					frappe.show_alert({ message: __("Version restored as draft"), indicator: "green" });
				},
			});
		});
		dialog.show();
	}

	_profile_options() {
		return ((this.state && this.state.profiles) || []).map(function (item) {
			return { label: item.name, value: item.id };
		});
	}

	show_assignments() {
		var self = this, data = this.state.assignments || {}, flags = this.state.flags || {};
		var profileOptions = [""].concat(this._profile_options().map(function (item) { return item.value; })).join("\n");
		var profileReference = '<div class="sts-assignment-reference"><b>' + __("Available profile IDs") + '</b>' +
			this._profile_options().map(function (item) {
				return '<code>' + self._esc(item.value) + '</code><span>' + self._esc(item.label) + '</span>';
			}).join("") + '</div>';
		var dialog = new frappe.ui.Dialog({
			title: __("Theme assignments & permissions"),
			fields: [
				{ fieldname: "default", fieldtype: "Select", label: __("Default site profile"), options: profileOptions, default: data.default || "" },
				{ fieldname: "theme_enabled", fieldtype: "Check", label: __("Enable published theme"), default: flags.enabled ? 1 : 0 },
				{ fieldname: "allow_user_theme", fieldtype: "Check", label: __("Allow users to choose"), default: flags.allow_user_theme ? 1 : 0 },
				{ fieldname: "theme_lock", fieldtype: "Check", label: __("Administrator theme lock"), default: flags.theme_lock ? 1 : 0 },
				{ fieldname: "preview_admin_only", fieldtype: "Check", label: __("Administrator-only draft preview"), default: flags.preview_admin_only ? 1 : 0 },
				{ fieldname: "menus_note", fieldtype: "HTML", options: '<p class="text-muted small">' +
					__("The menu and announcement switches are now in Theme Studio → Navigation & menus.") + "</p>" },
				{ fieldname: "reference", fieldtype: "HTML", options: profileReference },
				this._assignment_table("users", __("Users"), "User", __("User"), data.users, profileOptions),
				this._assignment_table("roles", __("Roles"), "Role", __("Role"), data.roles, profileOptions),
				this._assignment_table("companies", __("Companies"), "Company", __("Company"), data.companies, profileOptions),
				],
				primary_action_label: __("Save assignments"),
				primary_action: function (values) {
					var assignments = { default: values.default || "" }, problem = "";
					["users", "roles", "companies"].forEach(function (name) {
						var result = solvronix_desk.assignment_rows_to_map(values[name]);
						assignments[name] = result.map;
						if (result.duplicate && !problem) problem = __("{0} is listed twice", [frappe.utils.escape_html(result.duplicate)]);
					});
					if (problem) {
						frappe.show_alert({ message: problem, indicator: "red" }, 6);
						return;
					}
					self._save_assignments(assignments, values, dialog);
				},
		});
		dialog.show();
	}

	/* One pick-list per kind: who (Link) → which theme profile (Select). */
	_assignment_table(fieldname, label, doctype, targetLabel, map, profileOptions) {
		return {
			fieldname: fieldname, fieldtype: "Table", label: label, in_place_edit: true,
			data: solvronix_desk.assignment_map_to_rows(map),
			fields: [
				{ fieldname: "target", fieldtype: "Link", options: doctype, label: targetLabel, in_list_view: 1, reqd: 1 },
				{ fieldname: "profile", fieldtype: "Select", options: profileOptions, label: __("Theme profile"), in_list_view: 1, reqd: 1 },
			],
		};
	}

	_save_assignments(assignments, flags, dialog) {
		var self = this;
		frappe.call({
			method: "solvronix_desk.theme_api.save_theme_assignments",
			args: {
				data: assignments,
				/* Not "flags": Frappe drops a request argument with that name. */
				switches: {
					theme_enabled: !!flags.theme_enabled,
					allow_user_theme: !!flags.allow_user_theme,
					theme_lock: !!flags.theme_lock,
					preview_admin_only: !!flags.preview_admin_only,
				},
			},
			freeze: true,
			callback: function (response) {
				if (!response.message) return;
				self.state = response.message;
				dialog && dialog.hide();
				self.render();
				frappe.show_alert({ message: __("Theme assignments saved"), indicator: "green" });
			},
		});
	}

	show_schedule() {
		var self = this, schedule = this.state.schedule || {};
		var profileOptions = [""].concat(this._profile_options().map(function (item) { return item.value; })).join("\n");
		var dialog = new frappe.ui.Dialog({
			title: __("Schedule theme activation"),
			fields: [
				{ fieldname: "enabled", fieldtype: "Check", label: __("Enable schedule"), default: schedule.enabled ? 1 : 0 },
				{ fieldname: "profile_id", fieldtype: "Select", label: __("Theme profile"), options: profileOptions, default: schedule.profile_id || "" },
				{ fieldname: "activate_at", fieldtype: "Datetime", label: __("Activate at"), default: schedule.activate_at || "" },
				{ fieldname: "deactivate_at", fieldtype: "Datetime", label: __("Deactivate at"), default: schedule.deactivate_at || "" },
			],
			primary_action_label: __("Save schedule"),
			primary_action: function (values) {
				frappe.call({
					method: "solvronix_desk.theme_api.save_theme_schedule",
					args: { data: values },
					freeze: true,
					callback: function (response) {
						if (!response.message) return;
						self.state = response.message;
						dialog.hide();
						frappe.show_alert({ message: __("Theme schedule saved"), indicator: "green" });
					},
				});
			},
		});
		dialog.show();
	}

	clear_cache() {
		frappe.call({
			method: "solvronix_desk.theme_api.clear_theme_cache",
			args: { reload_desk: 1 },
			freeze: true,
			callback: function () { window.location.reload(); },
		});
	}

	toggle_theme_enabled() {
		var flags = $.extend({}, this.state.flags || {});
		flags.theme_enabled = !flags.enabled;
		this._save_assignments(this.state.assignments || {}, flags);
	}

	/* ── 10. BLOCK ORDER AND UNDO/REDO HISTORY ───────────────────────────────
	   Snapshots are bounded so a long editing session cannot grow indefinitely. */
	_sync_layout() {
		var next = this.$canvas.children("[data-block]").map(function () { return $(this).data("block"); }).get();
		if (JSON.stringify(next) === JSON.stringify(this.config.layout)) return;
		this._checkpoint();
		this.config.layout = next;
		this.changed(false);
	}

	_checkpoint() {
		if (!this.config) return;
		var snapshot = JSON.stringify(this.config);
		if (this.history[this.history.length - 1] !== snapshot) this.history.push(snapshot);
		if (this.history.length > 40) this.history.shift();
		this.future = [];
	}

	undo() {
		if (!this.history.length) return;
		this.future.push(JSON.stringify(this.config));
		this.config = JSON.parse(this.history.pop());
		this._refresh_controls();
	}

	redo() {
		if (!this.future.length) return;
		this.history.push(JSON.stringify(this.config));
		this.config = JSON.parse(this.future.pop());
		this._refresh_controls();
	}

	_refresh_controls() {
		var self = this;
		Object.keys(this.config).forEach(function (key) {
			var $control = self.$root.find('[data-setting="' + key + '"]');
			if ($control.is(':checkbox')) $control.prop("checked", !!self.config[key]);
			else if ($control.data("palette")) $control.val((self.config[key] || []).join(", "));
			else $control.val(self.config[key]);
			self.$root.find('[data-hex="' + key + '"]').val(self.config[key]);
			var $output = self.$root.find('[data-output="' + key + '"]');
			$output.text(self.config[key] + ($output.data("unit") || ""));
			self.$root.find('[data-json-setting="' + key + '"]').val(JSON.stringify(self.config[key] || [], null, 2));
		});
		this.$root.find("#sts-raw-theme-json").val(JSON.stringify(this.config, null, 2));
		this.render_blocks();
		this.changed(false);
	}

	/* ── 11. DIRTY STATE AND LIVE PREVIEW ──────────────────────────────────── */
	changed(mark) {
		if (mark !== false) this.dirty = true;
		this.dirty = JSON.stringify(this.config) !== JSON.stringify(this.saved) ||
			this.active_profile !== this.published_profile;
		if (!document.activeElement || document.activeElement.id !== "sts-raw-theme-json") {
			this.$root.find("#sts-raw-theme-json").val(JSON.stringify(this.config, null, 2));
		}
		this.apply();
		this.$root.toggleClass("is-dirty", this.dirty);
		this.page.btn_primary && this.page.btn_primary.toggleClass("btn-warning", this.dirty);
	}

	apply() {
		if (!this.config || !this.$preview) return;
		var c = this.config;
		var previewDark = c.preferred_mode === "Dark" ||
			(c.preferred_mode === "Auto" && window.matchMedia &&
				window.matchMedia("(prefers-color-scheme: dark)").matches);
		var visual = this._resolved_visual_config(c, previewDark);
		this.effective_visual_config = visual;
		this.workspace_preview_theme = previewDark ? "dark" : "light";
		this._sync_effective_color_inputs(visual);
		this._apply_preview_vars(this.$preview, visual, c);
		this._apply_charts_preview();
		this.$preview.attr("data-theme", previewDark ? "dark" : "light");
		this.$preview.attr("data-density", String(c.density || "Comfortable").toLowerCase());
		this.$preview.attr("data-shortcuts", String(c.shortcut_style || "Soft").toLowerCase());
		this.$preview.find(".sts-preview-sidebar").toggleClass("is-expanded", c.sidebar_mode === "Expanded");
		this.$preview.find(".sts-preview-rail").toggleClass("is-visible", c.sidebar_layout === "Icon Rail");
		this.$preview.attr("data-desk-layout", c.desk_layout === "Workspace" ? "workspace" : "standard");
		this.$root.find(".sts-segments button").removeClass("active")
			.filter('[data-value="' + c.shadow_style + '"]').addClass("active");
		this.$root.find('[data-action="undo"]').prop("disabled", !this.history.length);
		this.$root.find('[data-action="redo"]').prop("disabled", !this.future.length);
		this._update_wcag();
		/* Theme mode is one shared state: Studio changes update the surrounding
		   Desk, while st:user-theme-mode-changed keeps the reverse direction in
		   sync for toolbar and All Options changes.
		   A viewer on their own profile keeps its mode as well. */
		if (!this._viewer_own_profile()) {
			if (window.stApplyThemeMode) window.stApplyThemeMode(c.preferred_mode);
			else if (window.stApplyDark) window.stApplyDark(!!previewDark);
		}
		this._apply_draft_to_desk(visual);
		this._sync_viewer_note();
		this._sync_workspace_document_state();
		this._apply_chart_runtime_to_workspace();
		this._schedule_workspace_reanchor();
		this._refresh_server_preview();
	}

	/* The preview shows the site theme, but a viewer on a personal profile
	   with another desk layout sees a different Desk around Studio. Say so,
	   and offer to load that profile into the draft. */
	/* Profile the viewer sees instead of the site theme (boot.py
	   st_viewer_own_profile), or null when they get the site theme. */
	_viewer_own_profile() {
		var boot = (window.frappe && frappe.boot) || {};
		var id = boot.st_viewer_own_profile || "";
		if (!id) return null;
		return (boot.st_theme_profiles || []).filter(function (item) { return item.id === id; })[0] || null;
	}

	_sync_viewer_note() {
		try {
			var $note = this.$root && this.$root.find && this.$root.find(".sts-viewer-note");
			if (!$note || !$note.length || !this.config) return false;
			var profile = this._viewer_own_profile();
			var id = profile ? profile.id : "";
			var viewer = document.documentElement.getAttribute("data-st-layout") === "workspace" ? "Workspace" : "Standard";
			var draft = this.config.desk_layout === "Workspace" ? "Workspace" : "Standard";
			if (!profile || (viewer === draft && this.active_profile === id)) {
				$note.prop("hidden", true).empty();
				return false;
			}
			$note.html(
				"<span>" + __("Your Desk keeps your own profile {0} ({1} layout) while you edit. This preview shows the site theme everyone gets ({2} layout).", [
					"<b>" + frappe.utils.escape_html(profile.name) + "</b>", __(viewer), __(draft),
				]) + "</span>" +
				'<button type="button" data-load-viewer-profile="' + frappe.utils.escape_html(id) + '">' +
				__("Load {0}", [frappe.utils.escape_html(profile.name)]) + "</button>"
			).prop("hidden", false);
			return true;
		} catch (e) {
			return false;
		}
	}

	_apply_chart_runtime_to_workspace() {
		try {
			var frame = this.$workspace_iframe && this.$workspace_iframe.length && this.$workspace_iframe[0];
			var runtime = frame && frame.contentWindow && frame.contentWindow.solvronixChartRuntime;
			if (!runtime || typeof runtime.setConfig !== "function") return false;
			runtime.setConfig(this.config, this._chart_schema());
			return true;
		} catch (e) {
			return false;
		}
	}

	/* Light configs receive derived dark surfaces for Dark/Auto preview without
	   overwriting the administrator's stored light palette. */
	_resolved_visual_config(config, forceDark) {
		var c = this._clone(config || {});
		var defaults = (this.state && this.state.defaults) || {};
		var dark = forceDark;
		if (dark === undefined) {
			dark = c.preferred_mode === "Dark" ||
				(c.preferred_mode === "Auto" && window.matchMedia &&
					window.matchMedia("(prefers-color-scheme: dark)").matches);
		}
		var darkDefaults = {
				navbar_background: this._mix_hex(c.brand_color, "#090D16", 0.38),
				sidebar_background: this._mix_hex(c.brand_color, "#121826", 0.32),
				sidebar_hover_color: "#242A37",
				page_background: "#0F1117",
				card_background: "#1A1D27",
				text_color: "#E8EDF5",
				muted_text_color: "#9AA7BA",
				link_color: "#6DB4F2",
				border_color: "#303746",
				secondary_button_color: "#242A37",
				secondary_button_text: "#E8EDF5",
				input_background: "#222734",
				input_border_color: "#3B4354",
				dropdown_background: "#202531",
				readonly_background: "#252A36",
				alternate_row_color: "#181C25",
				table_header_color: "#222734",
				selected_row_color: "#3B2D21",
				row_hover_color: "#242A37",
				report_grid_color: "#303746",
				workspace_card_color: "#1A1D27",
				number_card_color: "#1A1D27",
				chart_background: "#1A1D27",
		};
		if (dark) {
			Object.keys(darkDefaults).forEach(function (key) {
				var current = c[key];
				var legacyDefault = key === "sidebar_hover_color" && current === "#F4F7FB";
				if (current === defaults[key] || legacyDefault) c[key] = darkDefaults[key];
			});
		} else {
			var canonicalDark = Object.assign({}, darkDefaults, {
				navbar_background: "#090D16",
				sidebar_background: "#121826",
			});
			var lightBackgrounds = [
				"page_background", "card_background", "secondary_button_color", "input_background",
				"dropdown_background", "readonly_background", "alternate_row_color", "table_header_color",
				"selected_row_color", "row_hover_color", "workspace_card_color", "number_card_color",
				"chart_background",
			];
			var lightForegrounds = ["text_color", "muted_text_color", "link_color", "secondary_button_text"];
			Object.keys(canonicalDark).forEach(function (key) {
				var value = c[key];
				var isCanonical = value === canonicalDark[key];
				var isDarkBackground = lightBackgrounds.indexOf(key) !== -1 && this._color_luminance(value) < 0.22;
				var isDarkBorder = ["border_color", "input_border_color", "report_grid_color"].indexOf(key) !== -1 &&
					this._color_luminance(value) < 0.22;
				var foregroundLimit = ["muted_text_color", "link_color"].indexOf(key) !== -1 ? 0.3 : 0.55;
				var isLightForeground = lightForegrounds.indexOf(key) !== -1 &&
					this._color_luminance(value) > foregroundLimit;
				if ((isCanonical || isDarkBackground || isDarkBorder || isLightForeground) && defaults[key] !== undefined) {
					c[key] = defaults[key];
				}
			}, this);
		}
		var palettes = {
			Deuteranopia: {
				success_color: "#0072B2", warning_color: "#E69F00", error_color: "#D55E00", info_color: "#56B4E9",
			},
			Protanopia: {
				success_color: "#0072B2", warning_color: "#F0E442", error_color: "#CC79A7", info_color: "#56B4E9",
			},
			Tritanopia: {
				success_color: "#009E73", warning_color: "#E69F00", error_color: "#D55E00", info_color: "#0072B2",
			},
		};
		if (palettes[c.colorblind_palette]) Object.assign(c, palettes[c.colorblind_palette]);
		return c;
	}

	_is_dark_palette(c) {
		return this._color_luminance(c.page_background) < 0.18 &&
			this._color_luminance(c.card_background) < 0.22;
	}

	_color_luminance(value) {
		var hex = String(value || "").replace("#", "");
		if (!/^[0-9a-f]{6}$/i.test(hex)) return 1;
		var channels = [0, 2, 4].map(function (index) {
			var component = parseInt(hex.slice(index, index + 2), 16) / 255;
			return component <= 0.04045 ? component / 12.92 :
				Math.pow((component + 0.055) / 1.055, 2.4);
		});
		return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
	}

	_mix_hex(primary, secondary, primaryWeight) {
		var first = String(primary || "").replace("#", "");
		var second = String(secondary || "").replace("#", "");
		if (!/^[0-9a-f]{6}$/i.test(first) || !/^[0-9a-f]{6}$/i.test(second)) return secondary;
		var weight = Math.max(0, Math.min(1, primaryWeight));
		var mixed = [0, 2, 4].map(function (index) {
			var value = Math.round(
				parseInt(first.slice(index, index + 2), 16) * weight +
				parseInt(second.slice(index, index + 2), 16) * (1 - weight)
			);
			return value.toString(16).padStart(2, "0");
		});
		return "#" + mixed.join("").toUpperCase();
	}

	_apply_preview_vars($target, c, loginConfig) {
		/* One projection supplies the color controls and every preview color.
		   Non-color login content continues to use the canonical settings. */
		var loginSettings = loginConfig || c;
		var colors = this._effective_color_values(c);
		var loginColors = this._effective_color_values(loginSettings);
		var safeLoginImage = String(loginSettings.login_bg_image || "").replace(/["\\\r\n]/g, "");
		var loginBackground = safeLoginImage ?
			'linear-gradient(rgba(0,0,0,.12),rgba(0,0,0,.12)),url("' + safeLoginImage + '")' :
			"linear-gradient(" + loginSettings.login_gradient_angle + "deg," + loginColors.login_background + "," + loginColors.login_gradient_to + ")";
		var shadow = {
			None: "none",
			Soft: "0 10px 28px rgba(22,28,45,.09)",
			Elevated: "0 18px 42px rgba(22,28,45,.17)",
		}[c.shadow_style] || "none";
		$target.css({
			"--studio-brand": colors.brand_color,
			"--studio-accent": colors.accent_color,
			"--studio-sidebar": colors.sidebar_background,
			"--studio-navbar": colors.navbar_background,
			"--studio-page": colors.page_background,
			"--studio-card": colors.card_background,
			"--studio-workspace-card": colors.workspace_card_color,
			"--studio-number-card": colors.number_card_color,
			"--studio-chart-bg": colors.chart_background,
			"--studio-text": colors.text_color,
			"--studio-muted": colors.muted_text_color,
			"--studio-border": colors.border_color,
			"--studio-link": colors.link_color,
			"--studio-primary-btn": colors.primary_button_color,
			"--studio-secondary-btn": colors.secondary_button_color,
			"--studio-secondary-text": colors.secondary_button_text,
			"--studio-button-radius": c.button_radius + "px",
			"--studio-button-height": c.button_height + "px",
			"--studio-button-padding": c.button_padding + "px",
			"--studio-header-height": c.header_height + "px",
			"--studio-input-bg": colors.input_background,
			"--studio-input-border": colors.input_border_color,
			"--studio-focus": colors.focus_color,
			"--studio-focus-width": c.focus_outline_width + "px",
			"--studio-checkbox": colors.checkbox_color,
			"--studio-dropdown-bg": colors.dropdown_background,
			"--studio-readonly": colors.readonly_background,
			"--studio-disabled-opacity": String(c.disabled_opacity / 100),
			"--studio-card-radius": c.card_radius + "px",
			"--studio-section-spacing": c.section_spacing + "px",
			"--studio-form-gap": c.form_column_gap + "px",
			"--studio-row-height": c.list_row_height + "px",
			"--studio-table-header": colors.table_header_color,
			"--studio-row-alt": colors.alternate_row_color,
			"--studio-row-selected": colors.selected_row_color,
			"--studio-row-hover": colors.row_hover_color,
			"--studio-report-grid": colors.report_grid_color,
			"--studio-success": colors.success_color,
			"--studio-warning": colors.warning_color,
			"--studio-error": colors.error_color,
			"--studio-info": colors.info_color,
			"--studio-font": '"' + (c.font_family || "Aptos").replace(/["']/g, "") + '", sans-serif',
			"--studio-base-font": c.base_font_px + "px",
			"--studio-font-weight": String(c.font_weight),
			"--studio-line-height": String(c.line_height / 100),
			"--studio-heading-size": (20 * c.heading_scale / 100) + "px",
			"--studio-label-size": c.label_font_size + "px",
			"--studio-table-font": c.table_font_size + "px",
			"--studio-radius": c.corner_radius + "px",
			"--studio-sidebar-width": c.sidebar_width + "px",
			"--studio-logo-size": c.logo_size + "px",
			"--studio-workspace-width": c.workspace_width + "px",
			"--studio-page-margin": c.page_margin + "px",
			"--studio-shadow": shadow,
			"--studio-sidebar-text": colors.sidebar_text_color,
			"--studio-sidebar-icon": colors.sidebar_icon_color,
			"--studio-sidebar-active": colors.sidebar_active_color,
			"--studio-sidebar-active-text": colors.sidebar_active_text_color,
			"--studio-sidebar-hover": colors.sidebar_hover_color,
			"--studio-rail-bg": colors.icon_rail_background,
			"--studio-rail-active": colors.icon_rail_active_color,
			"--studio-toolbar-text": colors.toolbar_text_color,
			"--studio-chart-1": colors.chart_primary_color,
			"--studio-chart-2": colors.chart_secondary_color,
			"--studio-login-bg": colors.login_background,
			"--studio-login-to": colors.login_gradient_to,
			"--studio-login-angle": c.login_gradient_angle + "deg",
			"--studio-login-opacity": c.login_card_opacity + "%",
			"--studio-login-background": loginBackground,
			"--studio-login-card": colors.login_card_color,
			"--studio-login-text": colors.login_text_color,
			"--studio-login-muted": colors.login_muted_color,
			"--studio-login-input": colors.login_input_color,
			"--studio-login-input-border": colors.login_input_border_color,
			"--studio-login-button": colors.login_button_color,
			"--studio-login-link": colors.login_link_color,
			"--studio-login-card-radius": (c.card_radius || 16) + "px",
			"--studio-login-button-radius": (c.button_radius || 8) + "px",
		});
		$target.attr("data-layout", String(c.layout_mode || "Full Width").toLowerCase().replace(/\s+/g, "-"));
		$target.attr("data-logo-position", String(c.logo_position || "Left").toLowerCase());
		$target.attr("data-module-icons", String(c.module_icon_style || "Tinted").toLowerCase());
		$target.attr("data-empty-state", String(c.empty_state_style || "Minimal").toLowerCase());
		$target.attr("data-compact-forms", String(!!c.compact_forms));
		$target.attr("data-high-contrast", String(!!c.high_contrast));
		$target.attr("data-large-text", String(!!c.large_text));
		$target.attr("data-sticky-navbar", String(!!c.sticky_navbar));
		$target.attr("data-sticky-form-toolbar", String(!!c.sticky_form_toolbar));
		$target.find("[data-app-title]").text(loginSettings.app_title || "Solvronix Desk");
		$target.find("[data-app-tagline]").text(loginSettings.tagline || "desk.solvronix.local");
		var $favicon = $target.find("[data-favicon-preview]");
		$favicon.off("error.sts load.sts")
			.on("error.sts", function () { this.hidden = true; })
			.on("load.sts", function () { this.hidden = false; });
		if (loginSettings.favicon) $favicon.attr("src", loginSettings.favicon).prop("hidden", false);
		else $favicon.removeAttr("src").prop("hidden", true);
		$target.find("[data-login-heading]").text(loginSettings.login_heading || __("Welcome back"));
		$target.find("[data-login-description]").text(loginSettings.login_description || "");
		var $companyLogo = $target.find("[data-login-company-logo]");
		$companyLogo.attr("alt", loginSettings.app_title || "");
		$companyLogo.off("error.sts load.sts")
			.on("error.sts", function () { this.hidden = true; })
			.on("load.sts", function () { this.hidden = false; });
		if (loginSettings.company_logo) $companyLogo.attr("src", loginSettings.company_logo).prop("hidden", false);
		else $companyLogo.removeAttr("src").prop("hidden", true);
		$target.find("[data-login-powered]").prop("hidden", !!loginSettings.hide_powered);
		$target.find("[data-login-footer]").text(loginSettings.footer_text || "").prop("hidden", !loginSettings.footer_text);
	}

	/* Debounce server CSS generation and discard stale asynchronous responses. */
	_refresh_server_preview() {
		var self = this, snapshot = JSON.stringify(this.config), generation = this.lifecycle_generation;
		clearTimeout(this.preview_timer);
		if (!this.page_active) {
			this.preview_timer = null;
			return;
		}
		this.preview_timer = setTimeout(function () {
			self.preview_timer = null;
			if (!self.page_active || generation !== self.lifecycle_generation) return;
			frappe.call({
				method: "solvronix_desk.theme_api.preview_theme_css",
				args: { config: self.config },
				callback: function (response) {
					if (!self.page_active || generation !== self.lifecycle_generation) return;
					if (!response.message || snapshot !== JSON.stringify(self.config)) return;
					self.workspace_preview_css = response.message.css;
					self._inject_workspace_css(self.workspace_preview_css);
					if (self._viewer_own_profile()) {
						self._update_wcag(response.message.wcag_failures);
						return;
					}
					var element = document.getElementById("st-studio-draft") || document.createElement("style");
					element.id = "st-studio-draft";
					element.textContent = response.message.css;
					if (!element.parentNode) document.head.appendChild(element);
					window.dispatchEvent(new CustomEvent("st-theme-runtime-refresh", {
						detail: {
							config: response.message.config,
							preview: true,
						},
					}));
					self._update_wcag(response.message.wcag_failures);
				},
			});
		}, 220);
	}

	/* ── 12. ACCESSIBILITY CONTRAST AUDIT ──────────────────────────────────── */
	_update_wcag(serverFailures) {
		var failures = serverFailures || [];
		if (!serverFailures) {
			var visual = this._resolved_visual_config(this.config);
			var pairs = [
				[__("Text / page"), visual.text_color, visual.page_background],
				[__("Text / card"), visual.text_color, visual.card_background],
				[__("Link / page"), visual.link_color, visual.page_background],
				[__("Sidebar text"), visual.sidebar_text_color || this._contrast(visual.sidebar_background), visual.sidebar_background],
				[__("Toolbar text"), visual.toolbar_text_color || this._contrast(visual.navbar_background), visual.navbar_background],
				[__("Active menu text"), visual.sidebar_active_text_color || this._contrast(visual.sidebar_active_color), visual.sidebar_active_color],
			];
			failures = pairs.filter(function (pair) { return this._ratio(pair[1], pair[2]) < 4.5; }, this)
				.map(function (pair) { return pair[0]; });
		}
		var $card = this.$root.find("#sts-wcag-card");
		if (!$card.length) return;
		$card.toggleClass("has-errors", failures.length > 0).html(
			'<strong>' + (failures.length ? __("WCAG AA needs attention") : __("WCAG AA checks passed")) + "</strong>" +
			'<p>' + (failures.length ? this._esc(failures.join(", ")) : __("All primary text/background pairs meet 4.5:1.")) + "</p>"
		);
	}

	_ratio(foreground, background) {
		function luminance(value) {
			var hex = String(value || "").replace("#", "");
			if (!/^[0-9a-f]{6}$/i.test(hex)) return 0;
			var channels = [0, 2, 4].map(function (index) {
				var component = parseInt(hex.slice(index, index + 2), 16) / 255;
				return component <= 0.04045 ? component / 12.92 : Math.pow((component + 0.055) / 1.055, 2.4);
			});
			return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
		}
		var values = [luminance(foreground), luminance(background)].sort(function (a, b) { return b - a; });
		return (values[0] + 0.05) / (values[1] + 0.05);
	}

	/* ── 13. PUBLISH / RESET / DESK-WIDE DRAFT APPLICATION ────────────────── */
	save() {
		if (!this._chart_inputs_valid()) return false;
		if (!this.config || !this.dirty) {
			frappe.show_alert({ message: __("Theme is already up to date"), indicator: "blue" });
			return;
		}
		var self = this;
		this.page.btn_primary.prop("disabled", true);
		frappe.call({
			method: "solvronix_desk.theme_api.publish_theme_config",
			args: {
				config: this.config,
				label: __("Before publishing from Theme Studio"),
				profile_id: this.active_profile || this.$root.find("#sts-profile-select").val() || "",
			},
			freeze: true,
			freeze_message: __("Publishing your theme…"),
			callback: function (r) {
				if (!r.message) return;
				self.config = self._clone(r.message.config);
				self.saved = self._clone(r.message.config);
				self.state = r.message.state || self.state;
				self.published_profile = self.active_profile;
				self.history = [];
				self.future = [];
				self.dirty = false;
				self.chart_invalid = Object.create(null);
				self.changed(false);
				self._inject_global_css(r.message.css);
				window.dispatchEvent(new CustomEvent("st-theme-runtime-refresh", {
					detail: {
						css: r.message.css,
						config: r.message.config,
						preferred_mode: r.message.config.preferred_mode,
						chart_schema: self._chart_schema(),
						schedule: self.state && self.state.schedule,
					},
				}));
				self.original_dark = document.documentElement.getAttribute("data-theme") === "dark";
				self.original_mode = window.stGetAppliedThemeMode ?
					window.stGetAppliedThemeMode() : (self.original_dark ? "dark" : "light");
				self.remove_draft(false);
				frappe.show_alert({ message: __("Theme published for everyone"), indicator: "green" }, 4);
			},
			always: function () { self.page.btn_primary.prop("disabled", false); },
		});
	}

	reset() {
		if (!this.saved) return;
		this._checkpoint();
		this.config = this._clone(this.saved);
		this._refresh_controls();
	}

	_inject_global_css(css) {
		if (!css) return;
		if (window.stApplyThemeCss) {
			window.stApplyThemeCss(css);
			return;
		}
		var el = document.getElementById("st-dynamic-theme") || document.getElementById("st-inline-theme");
		if (!el) {
			el = document.createElement("style");
			el.id = "st-dynamic-theme";
			document.head.appendChild(el);
		}
		el.textContent = css;
		try { localStorage.setItem("st_theme_css", css); } catch (e) {}
	}

	_apply_draft_to_desk(visualConfig) {
		if (!this.config) return;
		/* A viewer on their own profile keeps it around Studio: painting the
		   site draft over it mixed two themes (site colours on their layout). */
		if (this._viewer_own_profile()) {
			var stale = document.getElementById("st-studio-draft");
			if (stale) stale.remove();
			return;
		}
		var self = this;
		var activeDark = document.documentElement.getAttribute("data-theme") === "dark";
		/* Keep both palettes in the temporary sheet. Previously the draft wrote
		   only the palette that was active when Theme Studio last rendered, so
		   toolbar/All Options mode changes updated the DOM attribute but kept the
		   old surface colours until a profile was loaded again. */
		var light = !activeDark && visualConfig ? visualConfig : this._resolved_visual_config(this.config, false);
		var dark = activeDark && visualConfig ? visualConfig : this._resolved_visual_config(this.config, true);
		var c = this.config;
		var declarations = [
			"--st-brand:" + c.brand_color,
			"--st-primary:" + c.brand_color,
			"--st-accent:" + c.accent_color,
			"--st-radius:" + c.corner_radius + "px",
			"--st-radius-sm:" + Math.max(0, c.corner_radius - 2) + "px",
			"--st-radius-lg:" + (c.corner_radius + 4) + "px",
			"--st-sidebar-width:" + c.sidebar_width + "px",
			"--sidebar-width:" + c.sidebar_width + "px",
			"--st-rail-width:" + c.icon_rail_width + "px",
			"--st-rail-bg:" + (c.icon_rail_background || c.accent_color),
			"--st-rail-active:" + (c.icon_rail_active_color || c.accent_color),
		];
		var shadow = {
			None: ["none", "none", "none"],
			Soft: [
				"0 1px 3px rgba(0,0,0,.08),0 1px 2px rgba(0,0,0,.06)",
				"0 4px 6px rgba(0,0,0,.07),0 2px 4px rgba(0,0,0,.06)",
				"0 10px 25px rgba(0,0,0,.12),0 4px 10px rgba(0,0,0,.08)",
			],
			Elevated: [
				"0 2px 8px rgba(15,23,42,.10)",
				"0 10px 24px rgba(15,23,42,.14)",
				"0 20px 48px rgba(15,23,42,.18)",
			],
		}[c.shadow_style] || ["none", "none", "none"];
		declarations.push("--st-shadow-sm:" + shadow[0]);
		declarations.push("--st-shadow-md:" + shadow[1]);
		declarations.push("--st-shadow-lg:" + shadow[2]);

		function modeDeclarations(mode) {
			var sidebarText = mode.sidebar_text_color || self._contrast(mode.sidebar_background);
			var toolbarText = mode.toolbar_text_color || self._contrast(mode.navbar_background);
			return [
				"--st-sidebar-bg:" + mode.sidebar_background,
				"--st-sidebar-text:" + sidebarText,
				"--st-sidebar-text-muted:color-mix(in srgb," + sidebarText + " 62%,transparent)",
				"--st-sidebar-hover:" + mode.sidebar_hover_color,
				"--st-sidebar-border:color-mix(in srgb," + sidebarText + " 12%,transparent)",
				"--st-navbar-bg:" + mode.navbar_background,
				"--st-toolbar-bg:" + mode.navbar_background,
				"--st-toolbar-text:" + toolbarText,
				"--st-page-bg:" + mode.page_background,
				"--st-card-bg:" + mode.card_background,
				"--st-text:" + mode.text_color,
				"--st-text-primary:" + mode.text_color,
				"--st-text-muted:" + mode.muted_text_color,
				"--st-border:" + mode.border_color,
				"--st-card-border:" + mode.border_color,
				"--st-input-bg:" + mode.input_background,
				"--st-input-border:" + mode.input_border_color,
				"--bg-color:" + mode.page_background,
				"--fg-color:" + mode.card_background,
				"--card-bg:" + mode.card_background,
				"--control-bg:" + mode.input_background,
				"--input-bg:" + mode.input_background,
				"--text-color:" + mode.text_color,
				"--text-muted:" + mode.muted_text_color,
				"--border-color:" + mode.border_color,
			];
		}

		var el = document.getElementById("st-studio-draft");
		if (!el) {
			el = document.createElement("style");
			el.id = "st-studio-draft";
			document.head.appendChild(el);
		}
		el.textContent = ":root{" + declarations.join(";") + "}" +
			'html:not([data-theme="dark"]){' + modeDeclarations(light).join(";") + "}" +
			'html[data-theme="dark"]{' + modeDeclarations(dark).join(";") + "}";
	}

	/* Restore the pre-Studio runtime when navigation leaves the editor. */
	remove_draft(restoreMode) {
		var el = document.getElementById("st-studio-draft");
		if (el) el.remove();
		if (restoreMode !== false && !this._viewer_own_profile()) {
			if (this.saved) {
				window.dispatchEvent(new CustomEvent("st-theme-runtime-refresh", {
					detail: { config: this.saved, preview: true },
				}));
			}
		}
	}

	/* ── 14. PURE HELPERS ──────────────────────────────────────────────────── */
	_clone(value) { return JSON.parse(JSON.stringify(value)); }

	_esc(value) {
		return String(value === undefined || value === null ? "" : value)
			.replace(/&/g, "&amp;")
			.replace(/</g, "&lt;")
			.replace(/>/g, "&gt;")
			.replace(/"/g, "&quot;");
	}

	_contrast(color) {
		var hex = String(color || "").replace("#", "");
		if (!/^[0-9a-f]{6}$/i.test(hex)) return "#19202D";
		var r = parseInt(hex.slice(0, 2), 16);
		var g = parseInt(hex.slice(2, 4), 16);
		var b = parseInt(hex.slice(4, 6), 16);
		return ((0.299 * r + 0.587 * g + 0.114 * b) / 255) > 0.45 ? "#19202D" : "#FFFFFF";
	}

	_icon(name) {
		var paths = {
			desktop: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
			tablet: '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M12 18h.01"/>',
			mobile: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
			undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 6 6v1"/>',
			redo: '<path d="m15 14 5-5-5-5"/><path d="M20 9H10a6 6 0 0 0-6 6v1"/>',
			move: '<path d="M5 9 2 12l3 3M9 5l3-3 3 3M15 19l-3 3-3-3M19 9l3 3-3 3M2 12h20M12 2v20"/>',
			home: '<path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10M9 20v-6h6v6"/>',
			chart: '<path d="M4 19V9M10 19V5M16 19v-7M22 19H2"/>',
			invoice: '<path d="M6 2h9l3 3v17l-3-2-3 2-3-2-3 2V2Z"/><path d="M9 8h6M9 12h6"/>',
			users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
			search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
			bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
			grip: '<circle cx="9" cy="6" r="1"/><circle cx="15" cy="6" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="9" cy="18" r="1"/><circle cx="15" cy="18" r="1"/>',
			collapse: '<path d="m15 18-6-6 6-6"/><path d="M21 19V5"/>',
			cube: '<path d="m12 2 8 4.5v9L12 20l-8-4.5v-9L12 2Z"/><path d="m4 6.5 8 4.5 8-4.5M12 11v9"/>',
			mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
			lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
			eye: '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/>',
		};
		return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (paths[name] || "") + "</svg>";
	}
};
