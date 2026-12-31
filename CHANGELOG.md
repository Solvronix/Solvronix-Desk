# Changelog

## [3.5.2] — 2026-12-31 — No stuck tooltips on phones

### Fixed
- Phones: the name label of a tapped menu item stayed on screen, even on the next page (Frappe v16.60+) (#44)
- Phones and tablets: the tooltip of a tapped button or filter stayed open. Hover tooltips no longer open on touch; with a mouse they work as before (Frappe v16.0+) (#44)
- Collapsed sidebar: the label of a clicked item stayed on screen. It now closes on click, scroll and page change (Frappe v16.0+) (#44)

## [3.5.1] — 2026-12-24 — Your names in All Options, and a full browser audit

### Fixed
- The **All Options** panel showed the original workspace names instead of the ones set under **App & module names**. Its items and group headings now use your names, and its search finds a workspace by your name or the original one. Links are unchanged (Frappe v16.0+) (#41)
- The **All Apps** search, in every layout, found a renamed workspace only by its new name. It now finds the original name too (Frappe v16.0+) (#41)
- Split login: a wrong password only turned the fields red, without saying why. Errors, "reset link sent" and "too many attempts" messages now show on the page (Frappe v16.0 – 16.25 and v16.50+)
- Split login: **Send Link** on the forgot-password page stayed disabled, so nobody could ask for a reset link (Frappe v16.0 – 16.25)
- Publishing a theme now reaches every open Desk at once. The message went to a channel nobody listened to, so others saw the change only after a reload. If the layout changes while someone has unsaved work, their page is not reloaded; a note asks them to save first (Frappe v16.0+)
- The Activity side panel ran past the right edge on 1200 – 1500px windows, cutting off the comment box. On phones, New Event no longer leaves the page (Frappe v16.0+)
- The top bar pushed the bottom of full-height pages out of view: the paging of report view, the page and zoom bar of Print, and the end of the form sidebar (Frappe v16.0+)
- Phones: the closed sidebar kept a 64px strip on the left of every page, so titles were cut to a few letters (Frappe v16.0 – 16.49)
- Calendar: today's number was unreadable on its dark badge, and all day numbers were drawn in the accent colour (Frappe v16.0+)
- Today's View: **My ToDos** counted everyone's open to-dos for managers; it counts yours. Each number card opens a list with exactly the records it counted. Reset left the numbers empty. A Shortcut widget accepts paths such as `/desk/todo`, and an unfinished link no longer blocks saving a note (Frappe v16.0+)
- Notifications: event names are shown as plain text, never as HTML; Esc closes the panel (Frappe v16.0+)
- Arabic: the login page, All Apps, Today's View, the user menu, search and notifications were still in English. Workspace names follow the user's language in All Apps, All Options and search (Frappe v16.0+)
- The main button in the page header sat 4px higher than its neighbours (Frappe v16.60+)
- A dark device with the Automatic theme no longer flashes white while the Desk loads, and phones with a notch get Frappe's safe areas again (Frappe v16.0+)
- Language menu: the search also finds a language by its English name, so "arab" finds العربية (Frappe v16.0+)
- When an admin locks the theme, the theme picker disappears from Desks that are already open (Frappe v16.0+)
- Workspace Classic on phones: "Subcontracting" fits on one line

## [3.5.0] — 2026-12-11 — Your theme on every way back to the Desk, Flow button in Workspace Classic

### Added
- Workspace Classic: a **Flow** button in the top app bar, next to the apps grid. It opens the same Flow panel as the sidebar button of the other layouts, which Workspace Classic hides; Ctrl+I still works. It shows only for users Frappe offers Flow to (Frappe v16.60+; nothing changes on older Frappe) (#39)

### Fixed
- With Today's View off, Frappe's unthemed "Desktop" app screen opened from Flow's **Desk** link, the phone **Home** tab and a bare `/desk`. These now open the themed **All Apps** screen of your active theme, on desktop, tablet and phone. A home page set by the site administrator is kept, and with the theme switched off Frappe's own screen stays (Frappe v16.0+) (#39)
- The address of that screen itself (`/desk/desktop`: a bookmark, a phone tab reopened after the update) also opens your themed screen: Today's View when it is on, else All Apps. With the theme switched off Frappe's own screen stays (Frappe v16.0+) (#39)
- The Flow panel's header (close button, chat menu) was hidden under the top bar, in every layout: beside the page the bar now ends where the page does, and on phones and narrow windows, where the panel covers the page, the bar and the Workspace Classic app home go under it (Frappe v16.60+) (#39)
- Phones: the menu that opens from the page title was a 64px strip with every label cut off, in every layout. It now fills the sheet (Frappe v16.60+) (#39)
- Phones, Workspace Classic: the app home covered Frappe's bottom tabs (Home, Search, Notifications, Profile). It now ends above them (Frappe v16.60+) (#39)
- Workspace Classic: with the Flow panel open beside the page, the top menus ran under the bell and Search. They now re-fit (the rest fold into **More**) whenever the panel opens, closes or is resized (Frappe v16.60+)
- High Contrast: sidebar text was dark on the black sidebar in light mode, and links were yellow on white. The sidebar now uses the theme's own text colour, and links its blue
- Every theme, light and dark: text drawn in the accent or a status colour (links, active tabs, status pills, badges), muted text, placeholders and read-only values is shaded just enough to read (4.5:1). Fills, buttons and stripes keep the exact colours you chose
- Labels on accent-coloured buttons, badges and initials turn dark or white, whichever reads better
- A Sidebar text colour set in Theme Studio was ignored in light mode; it is now used whenever it reads on the sidebar background
- Closed side panels (All Options, notifications, widget library) no longer cast a grey shadow on the page's right edge

## [3.4.1] — 2026-12-10 — Assistant page shows only your apps

### Added
- Theme Studio → Navigation & menus → **Hide installed apps on the assistant page (/flow)**, on by default. The Apps menu of Frappe's assistant page `/flow` offers only Desk (with your names, and your logo when Hide Frappe links is on), not ERPNext, Frappe HR and the other installed apps. Switch it off and publish to list them again. A user's or role's theme profile never changes it (Frappe v16.60+; nothing runs on older Frappe)

### Fixed
- Theme Studio: the page could be scrolled far past the studio into blank space. The switches' hidden checkboxes sat outside the scrolling settings column and stretched the page (Frappe v16.0+)
- Theme Studio: the settings column on the left ended short of the preview, leaving an empty strip below the controls. It is now exactly as tall as the preview and scrolls inside it (Frappe v16.0+)

## [3.4.0] — 2026-12-04 — Navigation & menus, assignment pick-lists, help, your name on /flow, all of v16

Installed and tested for real (browser e2e, branding audit, 0 Error Logs) on Frappe 16.0, 16.25, 16.36.1, 16.50, 16.56, 16.60 and 16.63, with the matching ERPNext, as one site upgraded step by step from 16.0 to 16.63. No v16 version is dropped: every change below falls back to the 3.3.0 behaviour on older Frappe. Frappe v15 was never supported and the install metadata now says so.

### Added
- Theme Studio → **03 Navigation & menus**: Grouped finance menus, Show ERPNext CRM and Show feature announcements save the moment they are clicked, each with a one-line note on what it changes; App & module names and Collapse optional fields moved here from Login & branding and Layout (Frappe v16.0+; the two menu switches need v16.50+)
- A **?** button on every Theme Studio section with a short explanation, and `/desk/theme-studio?section=<id>` links that open a section; the address follows the open tab (Frappe v16.0+)
- Your App & module names, favicon and (with Hide Frappe links on) logo on Frappe's assistant page `/flow`, which never loaded Desk scripts (Frappe v16.60+; nothing runs on older Frappe)
- User guide: a task-based "How to…" chapter with screenshots in `docs/theme-studio.md`
- `tests/e2e/branding_audit.e2e.mjs`: lists every page that still shows an original app name

### Changed
- User / role themes: user, role and company assignments are pick-lists (who → which profile) instead of JSON boxes; the menu switches moved to Navigation & menus (Frappe v16.0+)
- The first-run setup card shows only on home and workspace pages, never on lists or forms, and as one line on phones (Frappe v16.0+)
- Install metadata now requires Frappe v16 (`>=16.0.0,<17.0.0`); it wrongly allowed v15, which was never supported
- Phones on Frappe 16.60+: Frappe's own bottom tabs (Home, Search, Notifications, Profile) and the page-title menu (dock and sidebar) now replace the matching top-bar buttons, so the top bar no longer repeats them. It keeps dark mode, To-Do, language and All Options. Older Frappe keeps the full top bar
- The notification bell is an SVG icon instead of an emoji, which drew as an empty box on systems without an emoji font

### Fixed
- A user or role with its own theme profile lost the site's App & module names and Hide Frappe links setting, and publishing a loaded profile wiped the site's names. Names, vendor and help links, "Powered by" and Collapse optional fields are now site rules that a profile never changes (Frappe v16.0+)
- Lists in light mode showed a grey block behind the right column (time, comments), because Frappe fills it with the page colour; it now matches the row (Frappe v16.0+)
- The Installed Apps tiles in the user menu ignored App & module names (Frappe v16.0+)
- Frappe 16.0 sidebar: section headers capitalised every link under them; only the header label is styled now (Frappe v16.0+)
- Installed on Frappe 16.0 – 16.49, the new-install menu defaults (grouped menus, ERPNext CRM) now wait and switch on by themselves at the first update to Frappe 16.50+, instead of setting CRM on where it cannot work. A switch that needs a newer Frappe shows as off
- Frappe 16.0 – 16.49: the Grouped finance menus and Show ERPNext CRM switches now show as unavailable with a "needs Frappe 16.50 or newer" note, instead of failing on save; a fresh install skips them without an Error Log. Frappe 16.50+ is unchanged
- Grouped finance menus on ERPNext 16.61: the new Subscription Settings and Currency Exchange Settings rows of ERPNext's Accounts menu were hidden without a new home. They are now in Accounts Setup. A site that already uses grouped menus gets them after switching grouped menus off and on once

## [3.3.0] — 2026-11-26 — Your own app & module names, Hide/Show switch, ERPNext CRM in navigation

A feature release from issue #34. No Frappe version is dropped.

Affects Frappe v16.0+ (display names, toolbar, forms); the CRM switch and dock fix affect Frappe v16.50+ (Dock records).

### Added
- Theme Studio → Login & branding → **App & module names**: rows of *original name → your name* ("ERPNext" → "Acme ERP", "Accounting" → "Finance", "Flow" → your assistant's name). The names show in the sidebar header and app switcher, the apps screen and dock, workspace and browser-tab titles, the Icon Rail, All Apps, the Workspace top bar and the command palette (which still finds the original name). Nothing is renamed in the database: app names, modules, DocTypes, routes and permissions stay the same. Empty by default; **Use my own app & module names** switches it off
- Theme Studio → Layout → **Collapse optional fields on saved forms**: the "Show N optional fields / Hide optional fields" button is now a site switch, **off by default** (every field shows). Existing sites also change to off; switch it on to keep the old behaviour
- Theme Studio → Profiles & deployment → User / role themes → **Show ERPNext CRM (Leads, Opportunities) in navigation**: brings ERPNext's CRM module, which ERPNext ships hidden, back to the ERPNext dock and Icon Rail. On for new installs; existing sites keep their current dock until the switch is changed

### Changed
- The top toolbar's Home button only shows on phones; on wider screens it repeated the top-left Today's View link. Dark mode, To-Do and notifications stay

### Fixed
- Grouped finance menus wrote every ERPNext dock row as shown, which also brought back ERPNext's hidden Support (and CRM) modules. Rows now keep ERPNext's own hidden flag; a site already using grouped menus is corrected the next time either switch is changed (Frappe v16.50+)
- All Apps dropped workspaces whose only content is a sidebar (Automation, Email, Printing) on Frappe 16.50+, because only the old "Workspace Sidebar" table was checked; the new "Sidebar" table is checked too
- Removed an unused sidebar quick-nav bar (code and CSS) that was never shown
- Dialog headers slid under the fixed top toolbar (z-index 1060, above the dialog backdrop) when a long dialog scrolled, which hid the title and close button; the toolbar now drops below the backdrop while a dialog is open
- The dialog close and minimize buttons showed a light hover fill that hid their white icon on the dark header; the hover is now a soft translucent fill
- Theme Studio → User / role themes: no switch in the dialog was ever saved from the browser (Enable published theme, Allow users to choose, theme lock, draft preview, announcements, grouped finance menus, ERPNext CRM). Frappe drops a request argument named `flags` (`frappe.get_newargs`), and the dialog sent its switches under that name. They are now sent as `switches`; `flags` still works for Python callers. A test stops any whitelisted method from relying on `flags` or `ignore_permissions`
- Long dialogs lost their header and close button when scrolled: `.modal-content { overflow: hidden }` turned the dialog into its own scroll box, which disabled Frappe's sticky header. It is now `overflow: clip` (rounded corners kept)
- Theme Studio → User / role themes: after saving, the menu switches are checked against what the server applied. A switch that did not change shows a red notice instead of nothing, and the two menu switches note that they apply to every user and reload the page

## [3.2.0] — 2026-11-17 — White label: no vendor links in the Desk

A new feature release for people who build their own branded product on Solvronix Desk. On by default; one switch in Theme Studio turns it off. No Frappe version is dropped.

Affects Frappe v16.0+ (Help menu from Navbar Settings, sidebar promotions, contextual help links, About dialog).

### Added
- Theme Studio → Login footer → **Hide Frappe links, promotions and help**: removes the Help menu rows that open Frappe's, ERPNext's or Frappe Cloud's sites (Documentation, User Forum, Frappe School, Report an Issue, Frappe Support), the sidebar promotions for other Frappe products, contextual help links to vendor documentation, the vendor links in the About dialog, and menu rows that open a vendor page by script
- **Your documentation URL** and **Your support URL**: your own links appear in the Help menu in their place (https:// addresses only)
- One list of vendor addresses (`white_label.py`) is the single source of truth: the server cleans the Help menu with it and sends the same list to `white_label.js`, which hides the rest and blocks scripted `window.open` to those sites. Nothing under Frappe or ERPNext is edited, so it keeps working after updates
- Kept on purpose: internal links, license / copyright / notice / attribution pages, the About dialog's version list and its source-code link, and anything users typed (fields, comments, timelines, lists, reports)

## [3.1.0] — 2026-11-17 — Grouped finance menus, activity panel, stat buttons, dashboard filter, quick-entry Save & New, invoice tabs

A new feature release. It is on for new installs and off on existing sites until an administrator switches it on, so updating never changes a site's menus. No Frappe version is dropped.

Affects Frappe v16.50+ (the Dock and `Sidebar` / `Custom Sidebar` navigation; ERPNext 16.5x shows Banking, Taxes, Budgeting and Setup inside one long Accounts menu).

### Added
- Theme Studio → Theme assignments & permissions → **Grouped finance menus**: splits the Accounts menu into **Invoicing** (Sales and Purchase sections, with Credit and Debit Notes), **Banking**, **Taxes**, **Budget** and **Accounts Setup** (company, fiscal year, cost centres, dimensions, settings), each its own module on the dock and in the Workspace Classic top bar. Accounts keeps what is opened every day: Chart of Accounts, Payment Entry, Journal Entry and the reports. Nothing is lost: every item stays reachable in exactly the module it moved to
- New installs of Solvronix Desk start with it on (when ERPNext's Accounts menu is present and the site has not customised it). Existing sites keep their menus until switched on
- Switching it off puts the site back exactly as it was: only the records the feature created are removed, and it refuses to switch on if the site already customises the Accounts menu or the ERPNext dock instead of overwriting that
- Forms: **Activity side panel**. On screens 1200px or wider, a record's comments and timeline sit in the right-hand column under Assign / Attachments / Tags, so the record and its conversation are visible together. A button in the form toolbar shows or hides it (remembered per user in the browser); narrower windows keep Frappe's layout. Only Frappe's own footer element is moved, so every Frappe behaviour keeps working. Theme Studio → Forms → "Activity side panel" switches it off for the site (Frappe v16.0+)
- Forms: **Stat buttons**. Linked documents that have records (a customer's invoices and payments, an invoice's payments, ...) show as compact buttons with their counts above the form tabs; a click opens the same list as the Connections tab. It asks Frappe to count them on load instead of waiting for the Connections tab to scroll into view. Theme Studio → "Stat buttons" switches it off
- Workspaces: **Dashboard date filter**. A bar at the top of a workspace page drives every chart and every document-count / sum number card with one date range (today, week, month, last month, quarter, year, last 30 days or custom). Cards filter on the document's posting or transaction date, else its creation date; report and custom cards are untouched. A company picker joins the bar when the site has several companies and filters the widgets whose document has a company field. Nothing is saved, and "All time" restores each widget exactly. Theme Studio → "Dashboard date filter" switches it off
- Pop-ups: **Save & New** beside "Edit Full Form" in Frappe's quick-entry pop-ups (contact, address, customer, supplier, item, ...): it saves, stays on the page you are on and opens an empty pop-up for the next record. Not offered when the pop-up was opened from a link field. Theme Studio → "Save & New in quick-entry pop-ups" switches it off
- Lists: **Sales | Purchase tabs** above the Sales Invoice and Purchase Invoice lists to flip between them in one click (each tab is its own list URL). Theme Studio → "Sales | Purchase tabs on invoice lists" switches it off
- `solvronix_desk.menu_layouts.set_layout("Grouped Finance" | "Standard")` for scripts and `bench execute`

## [3.0.1] — 2026-11-12 — Frappe 16.56 compatibility

Checked against Frappe v16.56.0 / ERPNext v16.54.0. Every Frappe API the compatibility layer uses is still present.

### Fixed
- Icon Rail: an app with its own page outside the desk (for example CRM at `/crm`) now opens that page instead of a "Page not found" inside the desk. Full URLs open in a new tab, as in Frappe's own app switcher. Affects Frappe v16.50+ wherever an app declares its own route; Frappe v16.56 sends more apps down this path
- Notifications: a notification marked read no longer comes back as unread after a reload, and the bell's number now matches what is really unread. On Frappe v16.0 – v16.55 the list was served from the browser's cache for up to an hour and the number came from cached start-up data; both are now read live (the same fix Frappe made in v16.56). Applies to both the Solvronix bell and Frappe's own
- Notifications: opening a notification marks it read, in both bells. Before, only the small dot or "Mark all as read" did (Frappe v16.0 – v16.55)
- All Apps: when Frappe hides workspaces because their module is blocked for the user (User → Block Modules or Module Profile), the page now says how many are hidden instead of leaving them silently missing, e.g. ERPNext's CRM workspace (#31). Workspace Managers see everything, so they never get the note. Frappe v16.0+

## [3.0.0] — 2026-10-30 — Workspace Classic

A major feature release: no Frappe version is dropped and nothing breaks; existing sites keep their current layout until someone switches.

Affects Frappe v16.0+ (all supported versions; both the sidebar navigation of v16.0 – v16.49 and the Dock navigation of v16.50+). Nothing changes until an administrator picks the new layout; every existing site keeps the Standard layout.

### Added
- Theme Studio → Layout → **Desk layout** (Standard / Workspace), plus a built-in **Workspace Classic** profile that applies it in one click with a matching palette. Users can pick it from the Appearance menu when per-user themes are allowed. Switching applies live, with no reload
- Workspace layout: a top app bar replaces the sidebar. It shows an apps button, the current module's name and its menus (direct links plus one dropdown per sidebar section, with extra links under "More"); on tablets and phones the menus open from a ☰ drawer
- Workspace layout: an app-icon home screen opened from the apps button, Alt+H, or the desk home route, with type-to-search and arrow-key navigation
- Workspace layout: forms render as a white sheet on the page background, with status steps (workflow states, Draft → Submitted, or a short Status list) and a corner ribbon for paid/completed, cancelled and disabled records
- "Updated to a new version" notes: `solvronix_desk/change_log/v3/v3_0_0.md` uses Frappe's built-in change-log dialog, shown once to System Managers and Workspace Managers after an update. Each release adds `change_log/v<major>/v<major>_<minor>_<patch>.md`, and only `.md` files may go in the `v<major>` folders
- In-Desk announcement: after the update, everyone who may choose a theme sees a small "New in Solvronix Desk 3.0: Workspace Classic" card once, with **Try it now** (switches only their own Desk, page reloads), **Not now** and **Don't show again**. After trying, a bar offers **Keep it** or **Switch back**. System Managers also get **Make it the default for everyone**, which opens Theme Studio with Workspace Classic loaded as an unpublished draft. The same choices also appear under the Solvronix Desk notes in Frappe's "Updated to a new version" dialog, and a choice made there replaces the card. The card waits behind open dialogs and never shows on Theme Studio. Switch it off in Theme Studio → Theme assignments & permissions → "Show feature announcements" (Frappe v16.0+)
- Theme Studio: a "New" tag on the Workspace Classic profile, and `frappe.route_options.st_profile` loads a profile as a draft when Studio opens

### Fixed
- Theme Studio: the Dashboard, Form and Table previews now show the Workspace layout (top app bar, no sidebar, status steps) when Desk layout is Workspace
- Theme Studio: the Workspace preview shows the draft's desk layout instead of the viewer's own profile layout
- Theme Studio: the Workspace preview loads workspaces that Frappe v16.50+ moves under their module (e.g. Home → Setup / Home) instead of showing "could not be loaded"
- Theme Studio: the toolbar wraps instead of overlapping the workspace picker, "Live preview" and "Compare with default" when space is short
- Workspace layout: the page-head sidebar button is hidden, since the app bar replaces the sidebar
- Workspace layout: the apps button (and Alt+H) opens the app grid as its own page (`all-apps`), so it has a URL, works with back/forward and no longer closes by itself a few seconds later when the theme refreshes (for example inside Theme Studio)
- App grid and home cards: every app tile now shows the workspace's own icon (the one set on the Workspace, as in Frappe's sidebar) instead of a first letter for apps the built-in list doesn't know, so tiles look consistent. The old emoji or letter is used only when a workspace has no icon (Frappe v16.0+)
- Dark mode: Workspace Classic (and any theme or profile with light custom colours) now gets real dark surfaces. Before, its light page, white table headers and rows, light buttons and borders and its dark text stayed in dark mode, so text was unreadable on dark cards. Light backgrounds and dark text are replaced by the dark palette, the link colour keeps its hue and is lightened until it reads, and the selected-row tint follows the theme accent; a pale active sidebar item (for example Frappe Default) becomes a dark brand tint. Dark lists, reports, inputs, dropdowns and buttons now use the theme's own row, header, border and button colours, and links use the theme link colour. The phone menu backdrop is no longer a white veil, and app tiles and the grey ribbon stay readable (Frappe v16.0+)
- Theme Studio: a manager on their own profile (personal choice or an assignment) keeps that profile's colours, mode and layout on the Desk around Studio. The site draft no longer paints over it, which used to mix the site's colours into their layout. A notice above the preview says that the preview shows the site theme and offers to load their profile into the draft
- Workspace layout: the app grid stays open while Frappe is still resolving the new route, ignores a close request in the first 400 ms, and no longer closes when you click empty space on it (it is a page, not a popup); on the all-apps address the grid is always shown (Esc after a reload or back/forward returns to the last desk page, and Ctrl/middle-clicking an app no longer hides it), so the bare All Apps page never appears in the Workspace layout (Frappe v16.0+, tested on v16.50)
- Workspace layout: status steps keep clear of the corner ribbon, so a submitted document shows its full path (e.g. Draft → Paid) instead of only "Draft" (Frappe v16.0+)
- Compact density no longer stretches checkboxes into tall bars: Frappe's Check control carries `.input-with-feedback`, which got the compact `min-height` (Frappe v16.0+, mouse/trackpad screens only)
- Dialogs: fields no longer touch the edge of the dialog card (quick entry, new-document and other form dialogs) (Frappe v16.0+)
- App grid, All Options and icon rail: empty placeholder workspaces (text only, no shortcuts/links/cards and no sidebar, e.g. an old "welcome" page from an earlier Frappe version) are no longer listed as apps (Frappe v16.0+)
- Switching the desk layout (Standard ↔ Workspace) or the sidebar layout from a theme profile or a publish now reloads the Desk once, so the Icon Rail, sidebar and home page come back exactly as on a fresh load instead of a half-switched screen (Frappe v16.0+)
- Sidebar: the company name header sits at the top of the sidebar and has the same height as the Icon Rail's logo tile, so the two line up (Frappe 16.50 added an empty strip above it that left a large gap) (Frappe v16.0+, gap seen on v16.50)
- Workspace layout: the top bar's menus re-fit when the toolbar tools on the right finish loading, so the last menu ("More") no longer runs under the notification bell (Frappe v16.0+)
- Workspace layout on phones: the app name gives way to the toolbar tools (truncated, hidden below 480px) instead of running under them (Frappe v16.0+)
- README: "New in 3.0" section with Workspace Classic screenshots (`docs/screenshots/workspace-classic/`)

## [2.6.0] — 2026-10-16 — Phone and tablet pass

Affects Frappe v16.0+ (all supported versions); desktop layouts are unchanged apart from the page-head offset fix.

### Fixed
- Page titles and their actions no longer slide under the top toolbar when a page scrolls; on phones this kept ☰ (the only way to open the sidebar) hidden
- An early phone stylesheet block that later rules always overrode is merged into the one phone block at the end of `solvronix_desk.css`: All Options is now a full-width sheet with one column, and email-link login cards lose their 48px desktop padding
- Phones no longer zoom into the page when a field is focused: desk, search, command palette, Smart Home builder and login inputs are 16px on phones
- Full-height panels (All Options, sidebar, Icon Rail, notifications) use the dynamic viewport height, so their bottom isn't hidden behind mobile browser bars
- The language, account and module dropdowns stay inside the screen instead of running off its right edge, and close on rotation
- The account menu scrolls when it is taller than the screen, so Logout is always reachable
- Long page-head and Actions menus scroll again (Frappe's own `overflow: auto` was overridden), and the list's sticky header sticks again
- Theme breakpoints now match Frappe's (767.98px), so an iPad in portrait no longer gets a mix of phone and tablet layouts
- Compact density applies only with a mouse or trackpad; on touch screens its 26px rows were too small to tap
- Cards and buttons no longer stay lifted after a tap on touch screens
- Theme Studio fits phones and tablets: the toolbar wraps, the preview zooms to fit instead of scrolling sideways, phones switch between Controls and Preview with a tab bar, the element inspector opens as a bottom sheet, the workspace preview scrolls by touch, and controls are finger-sized on touch screens
- The notification panel follows the configured toolbar height, shows "mark as read" on touch screens, and has larger buttons on phones
- The command palette opens as a full-screen sheet on phones with a visible close button; results open on tap, not when a scroll starts on them
- Smart Home: larger edit buttons on phones, the widget builder opens full screen, and the library says widgets can be selected as well as dragged
- Slide-in row editor: one column of fields on phones
- Login: larger tap targets for the password eye and "Forgot password?", the custom footer no longer covers the form when the keyboard is open, and the background blur is turned off on phones
- The toolbar is 44px tall on phones, with 36px buttons

### Changed
- Chart theming rescans the page at most once per frame instead of on every DOM change

## [2.5.0] — 2026-10-07 — Frappe 16.50 navigation

Affects Frappe v16.50+ (new Dock navigation, tested on v16.50.0); v16.0 – v16.49 keep the previous behaviour. Includes the unreleased 2.4.1 login fixes below.

### Added
- **Frappe 16.50 Dock support:** with the *Icon Rail* sidebar layout, the active app's modules (Selling, Buying, Stock…) now appear under its rail icon, in the order and with the visibility set in Frappe's *Manage Dock* (app, site and user arrangements all apply). Frappe's separate Dock column is switched off while the Icon Rail is on, so there's one left rail instead of two. With the Icon Rail off, Frappe's Dock is shown and themed with the sidebar colour
- `frappe_compat.js`: one compatibility layer that detects which Desk navigation Frappe ships (by feature, not version number) and sets `<html data-st-nav="legacy|dock">`. All Dock and sidebar access goes through it, so future Frappe navigation changes are handled in one file
- `tests/frappe_compat/check_frappe_surface.py` lists upstream Frappe commits that touch the login page, Desk sidebar/app icons and theme variables between two versions and now checks that every Frappe API the compatibility layer relies on still exists — run it before each release and after each Frappe update
- On Frappe 16.50+ clicking an app in the Icon Rail opens it where Frappe itself would (its declared route, else its first module)

### Fixed
- Dark mode on Frappe 16.50+: page titles (now drawn as breadcrumbs), the primary page button (e.g. *Add Sales Invoice*) and other new components were dark-on-dark. Frappe's semantic colour tokens (`--ink-*`, `--surface-*`, `--outline-*`, `--desk-sidebar-bg`) are now mapped to the theme's own colours in dark mode
- Frappe 16.50's new primary buttons (`es-button`) now use the theme's primary button style, like classic primary buttons; danger buttons stay red
- Phones on Frappe 16.50+: the closed sidebar drawer no longer shows as an empty strip covering the left of the page (Frappe now closes it by making it transparent; the theme's sidebar background kept painting it)
- **Phones:** the Icon Rail no longer takes a permanent 72px of the screen. It now opens inside Frappe's sidebar drawer (☰), next to the module's sidebar, with the active app's modules, and closes with it. Its collapse button is hidden on phones
- **Phones:** the top toolbar fits the screen. Separators and the Today's View label are hidden, and search, language and All Options become icon buttons, so the account menu and All Options are no longer pushed off-screen. Earlier phone toolbar rules never applied because the desktop rules came later in the stylesheet
- **Phones:** lists fit the card. Page gutters are 12px, long titles truncate with an ellipsis, and the status column is no longer clipped
- **Tablets and small laptops (768–1199px) with the Icon Rail:** Frappe's sidebar starts folded to its icon column until the user chooses otherwise, so lists get about 600–800px instead of about 420px. The user's ☰ choice is saved by Frappe and respected
- Frappe 16.50+: collapsing the sidebar with ☰ now sticks. The theme no longer forces it open again on every page change
- The "Powered by" line is hidden while Frappe 16.50's sidebar is folded
- Phones, dark mode: the ☰ sidebar button in the page header is visible
- Today's View on phones: *View All Workspaces* wraps under the heading instead of spilling out of the card
- Icon Rail: the list scrolls without a visible scrollbar, so app names no longer split mid-word when the module list makes the rail taller than the window
- Split-screen login (Frappe v16.0 – v16.25): the email and password fields and the Sign in button now fill the sign-in card instead of a narrow 320px column. Frappe before v16.26 caps login forms at 320px; the split layout now sets its own form width, spacing and layout instead of inheriting Frappe's
- Split-screen login on Frappe before v16.26: empty error rows no longer push the form down, the email-link field no longer has an extra bottom gap, labels no longer get an extra bottom margin, and the show-password icon is vertically centred

## [2.4.0] — 2026-10-04 — Login Page Designer

Affects Frappe v16.0+ (tested on v16.35). First release after 2.1.3; supersedes the mistaken `v2.3.4` tag, which pointed at 2.1.3 code.

### Added
- **Login Page Designer** — new *Login Page Settings* doctype (`/desk/login-page-settings`) with a split-screen login layout: a branded hero panel (logo, badge, headline, description, up to 4 feature cards with icons, optional background image/gradient and grid pattern) beside a clean sign-in card (eyebrow, heading, subtitle, button label, security note, optional back link). The previous centered card stays available as the *Centered Card* layout, and unticking *Use Login Page Designer* restores the previous Theme Studio login exactly
- Branding auto-fill: company name, logo, favicon and colors are pulled live from Theme Studio / Theme Settings, then Website Settings, the default Company and System Settings — so the page follows branding changes with no re-entry. Untick *Auto-fill Branding* to set them by hand (empty fields still fall back), or use *Fetch Branding* to copy the current values in. `{company}` in any text is replaced with the company name
- *Preview Login* button opens `/login?preview=1&layout=…` so admins can see either layout while signed in, before switching it on for everyone
- The split layout renders branding, colors and Light/Dark/Auto mode on the server (no flash of the stock page), reuses Frappe's own `login.js` unchanged so password, forgot password, sign up, email-link, LDAP, social and 2FA flows all keep working, collapses to a single card with the logo on tablets/phones, and falls back to an initials mark when the logo can't load (e.g. a private file seen by a guest)
- Saving warns when a login image is a private file, since visitors can't load it

### Changed
- The login page works out of the box on a fresh install: every text field falls back to built-in, business-neutral copy at render time (headline, description, sign-in card, security note, feature cards), so the page is never blank even if nothing has been saved. Clearing a field brings its default back; a new *Restore Default Text* button clears them all, and empty fields show the default as a placeholder
- Default feature cards adapt to the site: business-operations cards when ERPNext is installed, general collaboration cards otherwise
- Company name and logo are now taken from the site's default Company when no Theme Studio branding is set, resolved each time the page is shown (so a Company created after install is picked up). Framework placeholder names are skipped and an app's own logo is never used as the company logo; without a logo the page shows the company's initials
- On desktop the split-screen login always fits on one screen — the hero, feature cards and sign-in card scale with the window height instead of scrolling the page
- Theme Settings' Company Name is filled in automatically from the site's organisation the first time: on install when a Company already exists, otherwise as soon as the setup wizard creates the first Company. A name the admin has typed is never replaced
- Theme Studio's login heading and description only override the Login Page defaults once an admin has changed them
- Icon Rail shows each app's official logo (from the app's Desktop Icon, then its apps-screen logo) instead of a generic workspace glyph; apps without a logo keep the glyph tile, and a logo that fails to load falls back to it
- Icon Rail app names wrap to two lines instead of truncating
- `get_branding` (public login branding API) now returns Login Page Settings' identity and copy when the designer is on
- Existing sites are migrated to the *Centered Card* layout so nothing changes visually until an admin opts in; new installs default to *Split Screen*

### Fixed
- New installs no longer brand the customer's site with the vendor name: the install no longer stores a default company name, and a patch clears that untouched value on existing sites that have no Company of that name, and fills in the site's own default Company name instead
- Fresh installs no longer depend on saving the full Login Page Settings form at install time; only the on/off switches are stored
- `bench migrate` could switch an upgraded site's login to the Split Screen layout when the v2.2 seed patch hadn't run first; migrations now only ever seed Centered Card
- Login preview no longer signs the admin in as another account if credentials are typed into the preview form
- The public login page no longer requests private logo/favicon/background files that guests can't load; it falls back to the next public branding source
- The login favicon URL is now HTML-escaped
- Theme Studio's login heading and description apply again on the Centered Card layout while the designer is on
- Login Page Settings text is now translatable
- Hero and sign-in button text switches to dark on light brand colors so it stays readable

## [2.1.3] — 2026-08-31

### Added
- Child table rows (e.g. Sales Invoice Items) now open in a right-side slide-in panel instead of expanding inline in the table — full row height, header stays pinned with row actions (Duplicate, Move, Insert Above/Below, Delete) always visible, footer stays pinned with shortcut hints. Drops in over a dimming backdrop; closes via the backdrop, Escape, or Frappe's own header/footer controls. Frappe's native row behavior (row switching, Ctrl+Up/Down navigation, save-on-close) is untouched — the panel is CSS-only, animated off Frappe's own `display:block/none` toggle on `.form-in-grid` via `@starting-style`/`transition-behavior: allow-discrete`, since `GridRow`/`GridRowForm` aren't exposed globally for patching. New Theme Studio toggle (Layout → "Slide-in child table row editor", on by default) falls back to the standard inline expansion when off

### Fixed
- In dark mode, the active sidebar item was nearly invisible — only a 15%-opacity accent tint over the already brand-colored dark sidebar background, relying almost entirely on a thin 3px left border to show selection. Now a solid pill matching light mode's treatment, darkened via relative-color lightness scaling (hue/saturation preserved) rather than mixing toward black — the latter washes out saturation badly on light/pale custom accents (e.g. a pale yellow lost ~38 points of saturation, reading as muddy grey-brown instead of gold). Verified against WCAG AA (4.5:1, worst case 7.2:1) across five accent colors — default, near-black, pure-saturated, desaturated, and pale — using the same contrast formula Theme Studio's own accessibility audit uses
- Workspace Shortcut/Links cards (e.g. a workspace's "Shortcuts"/"Meta" sections) looked flat and washed out on every workspace — a near-invisible `rgba(0,0,0,0.06)` border and a subtle idle shadow left cards barely distinguishable from the page canvas, and count badges fell back to a flat neutral gray whenever a shortcut had no configured color. Cards now use the theme's real card-border token with a stronger idle shadow, and gain a brand-accent top stripe on hover (matching the App Grid's existing card language); default-color count badges pick up an accent tint instead of flat gray — scoped specifically to Shortcut/Links widgets so ordinary status pills elsewhere keep their normal semantic gray meaning
- Section labels typed as plain bold text in a workspace's content editor (e.g. Frappe CRM's "SHORTCUTS"/"META" headings) were being wrapped in their own stray white/dark card — a thin, oddly-shaped sliver rather than a real card. Root cause: Frappe's workspace editor tags every content block, including plain text paragraphs, with a bare `.widget` class meant only for spacing; the theme's card rules in `solvronix_desk.css`, `polish.css`, and the runtime `theme_engine.py` output were all painting card background/border/shadow onto that class unconditionally, and even after excluding EditorJS content blocks from all three, Frappe core's own un-important `.widget` rule was still shining through underneath with a plain background/radius. Added an explicit reset for EditorJS content blocks (`.widget.cdx-block`) so plain text renders as text, while real functional widgets (Shortcut, Links, Chart, Number Card, etc. — which don't carry that class) keep their normal card look. Workspaces that use Frappe's newer structured "Shortcuts"/"Links" group title (`.widget-group-title`) also get a proper shaded header bar instead of a bare label, matching the list-view column header treatment already used elsewhere in the theme

## [2.1.2] — 2026-08-11

### Fixed
- Grouped list-view buttons (Filter/clear-filter, sort field/sort-order) no longer render as visually separate pills — restored Bootstrap's joined-corner styling for `.btn-group` members that the theme's uniform button border-radius was overriding
- In dark mode, the "Filters" button label was unreadable (near-black text on a near-black background) once filters were applied — `--bg-dark-gray` had collapsed to the page background color instead of staying a lighter chip surface, which broke contrast for any Frappe-native component pairing it with dark text
- In dark mode, unchecked checkboxes (e.g. the "Has Variants" quick filter) rendered as the browser's default white box — Frappe's checkbox styling never sets an unchecked background color, so it fell back to the native control face; now given an explicit dark background

## [2.1.1] — 2026-08-10

### Changed
- Orange and yellow Desk status pills now share the published semantic warning color instead of using the brand accent for orange pills, keeping warning states consistent across indicators, pills, badges, and alerts

### Fixed
- Switching Theme Studio preview scenes or opening a full settings section no longer auto-opens a contextual inspector; inspectors now open only after deliberately selecting an editable preview element
- Published success, warning, error, and info colors now style the corresponding Desk status pills and badges, including cyan/info variants and accessible color-blind palette behavior

## [2.1.0] — 2026-08-07 — Icon Rail Sidebar

### Added
- Icon Rail sidebar layout (Theme Studio → Navbar & Sidebar → Sidebar Layout), on by default: a slim, always-visible column topped with the company logo, with one compact icon per installed app (e.g. ERPNext, CRM, Frappe HR) below it, each using that app's own icon in a theme-colored tile that follows the site's brand/accent color automatically. Beside it, Frappe's own workspace sidebar list still renders normally. New apps/workspaces appear automatically; the rail can also collapse to icon-only. Administrators can switch back to the classic single-column Tree layout at any time.
- Theme Studio Chart System with schema-driven global defaults and permission-filtered individual editors for Dashboard Charts, Dashboard Graphs, Query/Script Report charts, and Number Card sparklines
- Visual, structural, and behavioral chart controls for surfaces, palettes, individual series, axes, legends, labels, tooltips, animation, interaction, and safe advanced options
- Layered chart reset behavior: property and chart resets inherit global values, while the global reset restores built-in system defaults

### Changed
- Theme Studio is now the single user-facing configuration experience for visual themes, branding, Smart Home, and Command Palette settings
- Opening Theme Settings redirects to Theme Studio; administrators retain an explicit raw-settings maintenance action
- Branding image controls in Theme Studio now use Frappe attachment fields instead of requiring manually entered URLs
- Theme Studio now uses a readable control and preview typography scale instead of 6–10px interface text
- Theme Studio's login scene now mirrors the public login card, branding, image background, fields, links, and light/dark token behavior
- Dashboard, Form, Table, and Login previews now support click-to-select property editing in a floating inspector beside the selected item
- Published profile and realtime theme refreshes now update chart configuration atomically without changing chart data or callbacks

### Fixed
- The classic sidebar's own branding header (`#st-company-header`, shown beside the Icon Rail) no longer shows the company logo a second time next to the company name — it's text-only by design now, since the Icon Rail's own brand tile is the logo's one dedicated home in the sidebar chrome
- Icon Rail app tiles and the collapse chevron are now actually visible — `frappe.utils.icon()`'s svg renders via the `--icon-fill`/`--icon-stroke` custom properties Frappe's own CSS declares, not `color`/currentColor, so setting `color` on the tile had no effect: every icon silently rendered with whichever `--icon-stroke` happened to be ambient on the page, invisible against the tile's own accent-colored background — every tile appeared as a blank color swatch
- `publish_theme_config` (the whitelisted API Theme Studio's Publish action calls) now also protects the site's company logo/name/favicon/tagline when switching profiles, independent of the editor's own safeguard above — closing the same class of bug for any direct API call, script, or future code path that doesn't go through Theme Studio's UI, without overriding a deliberate clear on an already-active profile
- The Icon Rail's own logo tile no longer goes stale after a live theme update — publishing a new company logo/name previously refreshed the classic sidebar's header on every open Desk tab but left the rail showing the old logo until a full reload
- The Icon Rail's list column no longer gets forced open on mobile (≤767px) on every page change — that forced Frappe's own `.expanded` class into a full-screen overlay with a dimming scrim that reappeared immediately after being tapped shut, permanently covering Desk content; mobile now keeps its native collapsed/overlay toggle untouched
- Icon Rail background/active-color field descriptions in Theme Settings now correctly describe the automatic fallback (the site's accent color) instead of a color that was never actually used
- Loading a theme profile (built-in or custom) in Theme Studio no longer silently erases the site's company logo/name/favicon/tagline when published - every profile's stored config carries these as blank unless it explicitly sets them, since a profile is a reusable visual theme, not a site's identity; they're now always preserved from the current site config unless the profile deliberately overrides them
- The active workspace's label in the Icon Rail no longer appears blank; padding is tighter throughout, and the rail can now collapse to dots-only via a toggle at its base, matching the classic sidebar's own collapse behavior
- The classic sidebar's own "Workspaces" quick-list no longer duplicates the new Icon Rail column — it now only shows when Sidebar Layout is Tree, and updates immediately if the layout is changed live
- Icon Rail's list column no longer renders broken (item labels bleeding out of a zero-width collapsed container) — it now stays fully expanded via Frappe's own `.expanded` sidebar state instead of a custom collapse/hide CSS rule
- Sidebar layout changes (Tree ↔ Icon Rail) now apply live to every open Desk tab the moment a theme is published, matching every other Theme Studio setting — previously this required a full page reload, since it's the only setting read from boot data rather than applied via CSS variables
- Icon rail no longer renders partly underneath the fixed top toolbar
- Icon rail width no longer shows "undefined" or silently clamps to its minimum after a Theme Settings document is saved for the first time — Frappe's Int-field save serialization writes an unset field as 0 (not None), which was previously misread as a deliberate override

## [2.0.1] — 2026-08-03

### Fixed
- Today's View header still linked "All Workspaces" to the old broken `/desk/home` route after the widget-based dashboard rewrite landed; it now points at the stable `/desk/all-apps` page like the "Your Apps" widget already did
- Dashboard chart grid (`.grid-col-2`) grew unbounded across resize cycles — Frappe Charts' own resize observer fed back into a grid track sized by content instead of the container, pushing the second column off-screen over time. Tracks are now capped at their fair share of the container
- Theme Studio's floating widget-inspector panel stayed open when switching sections in the left control panel, stranding a stale panel referencing the previous widget; section switches now close it the same way its own close button does

## [2.0.0] — 2026-07-29 — Complete Theme Studio

### Added
- A complete searchable visual editor spanning colours, navigation, form controls, typography, cards, tables, dashboards, login branding, layout, accessibility, and advanced overrides
- Frappe Default, Light, Dark, High Contrast, Solvronix, and Forest profiles, plus custom profile create, update, duplicate, rename, delete, import, and export workflows
- Live Dashboard, Form, Table, and Login preview scenes with desktop/tablet/mobile modes, Frappe comparison, drag-and-drop layout, undo/redo, draft saving, and section reset
- Site, user, role, and company theme assignment; optional user profile selection; administrator locking; and scheduled profile activation
- WCAG AA contrast feedback and optional publish enforcement, high-contrast and large-text modes, stronger focus outlines, and colour-blind-friendly status palettes
- Theme version backups and restore-as-draft, JSON transfer, cache/reload controls, and enable/disable controls
- Opt-in custom CSS and JavaScript, custom CSS variables, DocType/page/workspace-scoped rules, class mappings, and raw theme JSON editing
- A `Theme Preference` DocType for persistent per-user profile choice

### Changed
- The full theme is resolved per request, so scheduled, user, role, and company profiles can produce different Desk CSS on the same site
- Theme settings now drive the real Frappe navbar, sidebar, controls, data views, workspaces, login page, branding, typography, and layout
- Theme publishing preserves legacy Theme Settings fields, broadcasts a refresh to connected users, and generates flash-free first-paint CSS
- Theme Studio is now the single user-facing configuration experience for visual themes, branding, Smart Home, and Command Palette settings
- Opening Theme Settings redirects to Theme Studio; administrators retain an explicit raw-settings maintenance action (Theme Studio's `...` menu → "Open raw Theme Settings")
- Branding image controls in Theme Studio now use Frappe attachment fields instead of requiring manually entered URLs
- Theme Studio now uses a readable control and preview typography scale instead of 6–10px interface text
- Theme Studio's login scene now mirrors the public login card, branding, image background, fields, links, and light/dark token behavior
- Dashboard, Form, Table, and Login previews now support click-to-select property editing in a floating inspector beside the selected item
- Published profile and realtime theme refreshes now update chart configuration atomically without changing chart data or callbacks

### Fixed
- Public login now applies Theme Studio's Light/Dark/Auto mode and uses equal border-box sizing for the card head and form body
- Hide-powered now removes generated footer content; login branding replaces Frappe's cube and enforces symmetric card geometry across Frappe versions
- Frappe v16's nested login card head now stays inside one clipped, rounded outer card instead of extending past its right edge
- Actual sidebar and top-toolbar colours now match Theme Studio preview tokens, including readable automatic foreground colours for active items
- Sticky toolbar settings no longer turn the toolbar into a body flex item or split the Desk into a large blank column
- Profile action buttons now reflect the selected profile, explain unavailable actions, and can duplicate the current unsaved theme instead of failing silently
- Theme CSS now uses one authoritative runtime style element, removes stale cached duplicates, and applies profile/layout changes without requiring a reload
- Publishing from Theme Studio automatically enables the published theme and preserves the newly selected colour mode
- Theme runtime initialization now handles an empty initial Frappe route, allowing Light, Dark, High Contrast, density, and profile state to initialize reliably
- Sidebar hover/active labels, icons, and primary buttons now use theme-aware automatic contrast colours so controls remain visible with light, dark, or custom palettes
- List-view reload/menu controls retain their icon width and current theme colour, while EditorJS workspace section headings inherit the active text token
- Selecting Dark or Auto in Theme Studio now derives a complete mode-appropriate surface palette instead of treating a light custom palette as already dark
- Light and Dark modes now receive complete independent surface palettes, while High Contrast emits its dedicated colour and focus treatment consistently
- Bundled profiles pass the Studio's WCAG contrast checks
- Scheduled activation refreshes runtime CSS, preferred colour mode, layout settings, and advanced mappings without a manual reload

## [1.4.0] — 2026-07-29 — Theme Studio

### Added
- A System Manager-only visual Theme Studio with a responsive live desk preview, desktop/tablet/mobile views, presets, undo/redo, and publish workflow
- Drag-and-drop preview blocks for quickly testing visual hierarchy and composition
- Fine-grained theme tokens for sidebar, navbar, page, card, and text colors, plus corner radius, shadow depth, and expanded sidebar width
- Validated server APIs for loading and publishing theme configurations

### Changed
- Theme Studio is available from `Ctrl+K` and the Theme Settings Actions menu
- Advanced theme tokens are included in boot-time CSS to keep the first paint flash-free
- Theme changes continue to publish through the existing realtime sync for all connected desk users

### Fixed
- Sidebar, expanded sidebar width, and visible top-toolbar colors now use the same tokens in Theme Studio and the real Desk
- Theme Studio now live-previews draft navigation colors on the actual Desk chrome and removes unpublished drafts when leaving the page
- Theme Studio preview now mirrors the real 36px toolbar and collapsed/expanded Frappe v16 sidebar instead of showing a generic dashboard shell

## [1.4.0] — 2026-07-31 — Today's View Apps Grid

### Added
- Today's View now shows an "Your Apps" grid right below the KPI cards — the same workspace launcher cards (icons, colors, hover states) as the full "All Apps" grid, so you can jump into any workspace straight from the dashboard instead of navigating elsewhere first. Shows up to 8 workspaces with a "View All Workspaces" link to the full grid. Prompted by #8.
- New dedicated `/desk/all-apps` page for the full workspace grid. Previously this only lived at the bare `/desk` route, which "Enable Smart Home" redirects away from — meaning the grid (and the "View All Workspaces" link) had no reliable way to be reached on any site with Smart Home on. It now has its own stable route, unaffected by Smart Home or any site's own Workspace naming.

## [1.3.5] — 2026-07-31

### Fixed
- The "All Options" panel had several strings never wrapped for translation (toolbar button, panel title, search placeholder, "Loading…", "No workspaces found.", the "All Workspaces"/"General" group headers, "Appearance"/"Density"/"Compact"/"Comfortable") — now wrapped in `frappe._()`. Searching the panel with a query that matched nothing left it silently blank with zero feedback; it now shows a "No results" message, reusing the same translatable string Command Palette already uses for its own search. While testing this fix in Arabic, found the same gap on the Today's View dashboard (greeting, KPI labels, Recent Documents/Quick Create/Needs Attention cards, empty states) and the Setup Guide banner — all now wrapped too. Added the app's first `translations/ar.csv` with Arabic entries for all of the above (43 strings). Reported as #11.

## [1.3.4] — 2026-07-31

### Fixed
- Theme chrome (toolbar, branding, dynamic colors, sidebar extras) rendered on top of Frappe's Setup Wizard during first-run onboarding. `onDeskReady()` ran unconditionally on every desk page load with no check for setup state; it now skips entirely while `frappe.boot.setup_complete` is falsy, so Setup Wizard stays Frappe's clean, standalone flow. Reported as #9.

## [1.3.3] — 2026-07-31

### Fixed
- Workspace dashboard widgets (metric cards/charts) failed to render after navigating Today's View → Home → any workspace, until "Reset Desktop Layout" was performed. The "All Apps" grid (`module_cards.js`) rendered itself via `container.innerHTML =` directly into `.layout-main-section` — the exact DOM node Frappe's `frappe.workspace` singleton owns for its EditorJS instance (`.editor-js-container` / `#editorjs`) across every workspace navigation, Home included. This destroyed those nodes with no teardown; the next workspace's widgets rendered into a re-created but never-reattached, detached editor holder — invisible to the user. The grid now hides (instead of destroys) the real workspace content and restores it when navigating away, so Frappe's singleton is never corrupted. Reported as #7.
- Browser URL/breadcrumb could get stuck on "Today's View" (`smart-home`) while the actually-rendered page was something else entirely (e.g. a List View), most often right after a full page reload. Our boot-time safety-net redirect read `frappe.get_route()` synchronously inside `$(document).ready`, but Frappe's own router resolves the real route asynchronously — reading it too early could see an empty route and wrongly hijack the URL to `smart-home` while the real page's async render kept going underneath it. The check now runs inside a one-time `frappe.router.on("change", ...)` listener, which only fires once the real route is fully resolved.
- Clicking the Home icon (to Today's View) could briefly flash the previous workspace's real dashboard content before Today's View settled in. The grid's restore logic re-looked-up the workspace container at restore time, which could still point at the outgoing page if Frappe hadn't finished switching pages yet. It now restores the exact container reference captured when the content was hidden, removing the timing dependency entirely.
- Navigating to a bare `/desk` URL (e.g. clicking the breadcrumb Home icon) while "Enable Smart Home" is on could leave the URL/route empty while Today's View rendered anyway, with the previous workspace's sidebar stuck on screen. Frappe core silently substitutes an empty page name with `frappe.boot.home_page` at the content level only, without ever updating the route — a split-brain state Frappe's own sidebar logic isn't built to detect, and one that could make our own grid inject into the wrong, stale container. We now turn that silent substitution into a real navigation, so the route, the rendered page, and the sidebar all agree.

## [1.3.2] — 2026-07-30

### Fixed
- Login page: decorative background card overflowed behind the login form. `.page-card-head` is nested inside `.login-content.page-card` on this Frappe version (not a sibling box, which the original CSS assumed) — both independently forced the same 420px width, and the parent's own horizontal padding left less room than the child demanded, so the child overflowed the parent's right edge. The child no longer sets its own width/background/shape; the parent is now the single real card box, with uniform rounded corners. Reported as #5.

## [1.3.1] — 2026-07-18

### Fixed
- Workspace list API compatibility across Frappe v16 releases: Frappe renamed `frappe.desk.desktop.get_workspace_sidebar_items` to `get_workspaces` between v16.20 and v16.22, which broke the module switcher, All Options panel, and app launcher grid on Frappe ≥ v16.21. All three now call a new `solvronix_desk.api.get_workspaces` shim that resolves whichever method exists (and fails soft with empty data if neither does), so the app works on every Frappe v16 release — old (≤ v16.20) and new (≥ v16.21) alike. Reported by @mn3m-cs on Frappe v16.27.1.

## [1.3.0] — 2026-07-17 — Polish Pass

### Added
- Polish layer (`polish.css`): motion design tokens, layered card shadows with hover lift, gradient primary buttons with press states, brand-colored keyboard focus rings, thin floating scrollbars, brand-tinted text selection
- Frosted-glass treatment on transient surfaces — dropdowns, modals, command palette, notification and options panels — with smooth pop-in entrance animations
- Command palette detail pass: keycap-styled shortcut hints, brand accent bar on the selected row, refined section headers
- Tabular numerals across list views, report grids, and dashboard number cards so columns of figures align perfectly
- Chart refinements: softer gridlines, dimmed sibling bars on hover, elevated tooltip surface
- Skeleton shimmer on loading placeholders
- Login page: slow-drifting ambient color field behind the card (derived from your brand colors) and a soft card entrance animation
- All animations respect the operating system's reduced-motion preference

### Fixed
- Dark mode: dashboard chart tooltips rendered as a white box with invisible text (tooltip color variables were being overridden at a more specific scope with inverted palette values); tooltips now use a proper elevated dark surface with readable text
- Dark mode: base background for plain number widgets now explicitly covered

## [1.2.0] — 2026-07-17 — Personalization Pack

### Added
- Display density toggle (Comfortable / Compact) — compact mode fits more rows on screen; per-user, flash-free, with a site-wide default in Theme Settings
- Global font-size control — site default (Small / Default / Large) in Theme Settings plus per-user A− / A / A+ override in the All Options panel
- Auto dark mode — theme toggle now cycles Light → Dark → Auto; Auto follows the operating system (prefers-color-scheme) and switches live when the OS theme changes
- Named theme presets — save your current brand colors as a custom preset from Theme Settings; custom presets appear as swatches next to the built-in ones
- Appearance section in the All Options panel — theme mode, density, and font size controls in one place

### Changed
- Theme Settings gains a "Personalization Defaults" section (Default Theme Mode, Base Font Size, Default Density); the old "Start in Dark Mode" checkbox is deprecated (still honored as a fallback)
- Live theme sync now also carries the site font-size default — changing it in Theme Settings restyles every open tab without a reload

### Fixed
- Notification center was broken by a syntax error (typographic quotes used as string delimiters in the empty-state renderer)
- Packaging manifest still referenced the old app name and a nonexistent requirements.txt


## [1.1.1] — 2026-07-01

### Fixed
- Realtime theme-sync events now scoped to the site's room — prevents cross-site broadcast on multi-tenant benches
- Removed manual install/uninstall instructions from README (installs are now managed via Frappe Cloud Marketplace)

## [1.1.0] — 2026-07-01

### Added
- RTL (right-to-left) support — command palette, language dropdown, and sidebar adapt their positioning automatically when the active language is RTL
- `enable_command_palette` boot flag — lets Theme Settings toggle the command palette per site

### Changed
- Language switch now reloads the desk to fully apply translations and boot data, replacing the previous no-reload switch
- Sidebar and command palette styling overhauled for RTL support and visual polish
- Language API validates the language code against installed Languages before saving, and invalidates cached bootinfo instead of relying on manual database commits

### Fixed
- Marketplace compatibility fixes — dependency declarations, added Terms of Service, updated Privacy Policy

## [1.0.0] — 2026-06-15

### Added
- Command Palette (Ctrl+K) — search DocTypes, navigate, create documents from anywhere
- White-label branding — company name, logo, favicon, browser tab title
- Auto color system — two brand colors generate full palette via CSS color-mix()
- Quick color presets — Solvronix, Forest, Midnight, Plum themes
- Slim icon sidebar — 64px icon rail, expands to 240px, state persisted per user
- Dark mode — flash-free toggle, synced to Frappe user preferences
- Modern login page — full-screen branded login experience
- Progressive forms — optional fields hidden by default, toggle to show
- Top toolbar — clock, Today's View, search, dark mode toggle, language switcher
- Language switcher — searchable list of enabled languages, instant switch
- All Options panel — slide-in panel showing all workspaces grouped by category
- User avatar dropdown — installed apps grid, edit profile, reset layout, logout
- Module Switcher (Ctrl+M) — searchable workspace switcher
- Real-time theme sync — color changes propagate instantly to all connected users
- Setup Guide Banner — first-run checklist for System Manager users
- Notification Center — enhanced notification styling
- Module Cards — styled workspace and module cards
