<div align="center" markdown="1">

<h1>Solvronix Desk</h1>

**A white-label theme that makes Frappe and ERPNext v16 look like your own product**

[![Release](https://img.shields.io/github/v/tag/Solvronix/Solvronix-Desk?label=release&sort=semver)](https://github.com/Solvronix/Solvronix-Desk/tags)
[![Frappe v16](https://img.shields.io/badge/Frappe-v16-0089FF)](#compatibility)
[![License: MIT](https://img.shields.io/badge/license-MIT-green)](license.txt)
[![Frappe Cloud Marketplace](https://img.shields.io/badge/Frappe%20Cloud-Marketplace-0089FF)](https://cloud.frappe.io/marketplace/apps/solvronix_desk)

<img src="docs/screenshots/smart-home.png" alt="Today's View, the Solvronix Desk home page, with apps and number cards" width="100%">

[Install](#installation) · [User guide](docs/theme-studio.md) · [Changelog](CHANGELOG.md) · [Report an issue](https://github.com/Solvronix/Solvronix-Desk/issues)

</div>

## About

ERPNext is powerful, but new users often find the standard interface crowded, and it carries someone else's brand.

Solvronix Desk gives it your name, logo and colours, a simpler way to move around, and a visual editor to change the look without code. It only changes the interface: your data, workflows and permissions stay as they are.

## Key features

- **Theme Studio:** change colours, fonts, spacing, sidebar, tables, charts and login page with a live preview, then publish to everyone at once.
- **Your brand everywhere:** your company name, logo and own names for apps and modules, with an option to hide vendor links in the Desk.
- **Two desk layouts:** the standard sidebar with an app icon rail, or Workspace Classic with a top menu bar and an app home screen.
- **Quick search:** press `Ctrl+K` to open any list, report, page or setting.
- **Login page designer:** a split-screen or centred login page in your brand.
- **Light, dark and automatic mode**, with a compact or comfortable layout and adjustable text size for each user.
- **Works on phones and tablets.**

## Screenshots

### Theme Studio

Edit the theme on the left and see the result on the right. Save a draft, compare it with the default, and publish when you are happy.

![Theme Studio with theme controls and a live preview](docs/screenshots/theme-studio.png)

### Lists and forms

| Invoice list with the app icon rail | Invoice with the activity panel |
|:---:|:---:|
| ![Sales Invoice list with the icon rail sidebar](docs/screenshots/sidebar.png) | ![Sales Invoice form with comments and activity beside it](docs/screenshots/form.png) |

### Workspace Classic

A second layout with the menus in one bar at the top, an app home screen and forms on a clean sheet with status steps.

| App home screen | Form with status steps |
|:---:|:---:|
| ![Workspace Classic app home screen](docs/screenshots/workspace-classic/app-home.png) | ![Paid Sales Invoice in Workspace Classic](docs/screenshots/workspace-classic/sheet-form.png) |

![Workspace Classic top menu bar above the invoice list](docs/screenshots/workspace-classic/top-menu-bar.png)

### Login, search and dark mode

| Login page | Search with `Ctrl+K` |
|:---:|:---:|
| ![Split-screen login page with company branding](docs/screenshots/login.png) | ![Search showing results for "invoice"](docs/screenshots/command-palette.png) |

| Dark mode | All Options panel |
|:---:|:---:|
| ![Today's View in dark mode](docs/screenshots/dark-mode.png) | ![All Options panel with appearance settings and workspaces](docs/screenshots/all-options.png) |

### On a phone

<p align="center">
  <img src="docs/screenshots/phone-home.png" alt="Today's View on a phone" width="30%">
  &nbsp;
  <img src="docs/screenshots/phone-list.png" alt="Sales Invoice list on a phone" width="30%">
  &nbsp;
  <img src="docs/screenshots/workspace-classic/app-home-phone.png" alt="Workspace Classic home screen on a phone" width="30%">
</p>

## Installation

### Frappe Cloud

Install it from the [Frappe Cloud Marketplace](https://cloud.frappe.io/marketplace/apps/solvronix_desk).

### Your own bench

You need a working Frappe v16 bench. ERPNext is optional. Replace `your-site` with your site name.

```bash
bench get-app https://github.com/Solvronix/Solvronix-Desk --branch main
bench --site your-site install-app solvronix_desk
bench restart
```

### Update

Back up your site first.

```bash
cd apps/solvronix_desk && git pull && cd ../..
bench build --app solvronix_desk
bench --site your-site migrate
bench --site your-site clear-cache
bench restart
```

## Set up your brand

1. Sign in as a System Manager and open **Theme Studio** from `Ctrl+K`, or go to `/desk/theme-studio`.
2. In **Login & branding**, add your company name and logo.
3. In **Main colours**, pick a brand colour and an accent colour, or choose a starting point: Solvronix, Forest, Graphite or Plum.
4. Click **Publish theme**. Open Desks change right away.

The brand colour is used for the top bar and login page, and the accent colour for buttons and active items. Matching shades for hover, borders and backgrounds are worked out for you, and text is adjusted so it stays readable.

The [user guide](docs/theme-studio.md) covers renaming apps, giving a role its own theme, the login page and every other setting.

## All features

<details>
<summary><b>Navigation</b></summary>

- **App icon rail:** one icon for each installed app beside the sidebar. You can switch back to the single sidebar.
- **Today's View:** a home page with your apps, number cards, to-dos and widgets that each user can arrange.
- **All Apps:** every workspace on one page, with search.
- **All Options:** a side panel with every workspace and your appearance settings.
- **Grouped finance menus:** splits the long Accounts menu into Invoicing, Banking, Taxes, Budget and Accounts Setup.
- **Language menu:** switch language from the top bar.

</details>

<details>
<summary><b>Forms, lists and dashboards</b></summary>

- **Activity panel:** comments and history beside the form on wide screens.
- **Linked document buttons:** counts of related invoices, payments and more above the form.
- **Row editor:** table rows open in a side panel instead of inside the table.
- **Save & New** in quick-entry pop-ups.
- **Sales | Purchase tabs** above the invoice lists.
- **Dashboard date filter:** one date range for the charts and number cards on a workspace.
- **Optional fields** can be collapsed on saved forms.

</details>

<details>
<summary><b>Theme management</b></summary>

- Ready-made profiles: Light, Dark, High Contrast, Solvronix, Forest, Workspace Classic and Frappe Default.
- Create, copy, import, export and schedule your own profiles.
- Give a user, role or company its own profile, let users choose, or lock the theme.
- Drafts, undo, earlier versions and reset.
- Chart styling for the whole site or for one chart.
- Contrast checks, larger text and colour-blind friendly palettes.
- Custom CSS, and optional custom JavaScript that is off by default. Only turn it on for code you trust.

</details>

<details>
<summary><b>White label</b></summary>

- Your own names for apps and modules in the sidebar, search, browser tab and app screens.
- Hide vendor links, promotions and help, and add your own documentation and support links.
- Licence, copyright and attribution pages stay visible.

</details>

## Keyboard shortcuts

| Key | Action |
|---|---|
| `Ctrl+K` or `Cmd+K` | Open search |
| `↑` `↓` | Move through the results |
| `Enter` | Open the selected result |
| `Esc` | Close search |
| `Alt+H` | Open the app home screen (Workspace Classic) |

## Compatibility

| Frappe version | Supported |
|---|---|
| v16 (16.0 and newer) | Yes |
| v15 and older | No |

Version 3.5.1 was tested on real installs of Frappe 16.0, 16.25, 16.36, 16.50, 16.56, 16.60 and 16.68, with ERPNext and Chromium.

Some features need a newer v16 release. On older ones they stay off without causing errors:

| Feature | Needs |
|---|---|
| Grouped finance menus, ERPNext CRM in navigation | Frappe 16.50 |
| Your names on the assistant page (`/flow`), Flow button in Workspace Classic, phone bottom tabs | Frappe 16.60 |

Use the Python and Node versions that your Frappe v16 release needs.

## Support and contributing

- **Bugs and ideas:** open a [GitHub issue](https://github.com/Solvronix/Solvronix-Desk/issues). Please include your Frappe and Solvronix Desk versions and a screenshot.
- **Code:** pull requests are welcome. For a larger change, open an issue first so we can agree on the approach.
- **Commercial help:** [sales@solvronix.com](mailto:sales@solvronix.com) or WhatsApp [+92 307 9484220](https://wa.me/923079484220).

To run the unit tests from the app folder:

```bash
node --test tests/*.test.js
python -m unittest discover -s tests
```

## License

[MIT](license.txt). See also the [privacy policy](PRIVACY.md) and [terms](TERMS.md).

<div align="center">
<br>
Built by <a href="https://solvronix.com">Solvronix</a>, Lahore, Pakistan
</div>
