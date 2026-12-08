# dsh-sidebar-basalt

A DeepSeek Harness (DSH) client plugin that embeds a local web page in the **right sidebar**, pointing by default at the Basalt serve console <http://127.0.0.1:8080/>.

![Basalt serve console embedded in the DSH right sidebar](./docs/screenshot.png)

## Features

- A **Basalt panel** entry card on the right-sidebar guide page; picking it opens the target page in an embedded iframe.
- The tab body carries a small toolbar:
  - **Reload** — reloads the iframe (handy after restarting the local service);
  - **New window** — opens the same address in a new browser tab.
- A page-type tab (`kind: 'basalt-web'`): one page per pane per type; it claims no resource address.
- When nothing answers at the target, the tab shows a friendly notice instead of a blank pane — see [When the console is not running](#when-the-console-is-not-running).

## When the console is not running

The panel probes the target (a `no-cors` request, so any HTTP answer counts as reachable) before drawing the iframe. If the probe is refused, the tab draws a notice with the missing address, a **Check again** button and an **Open anyway** escape hatch, and re-probes every 4 seconds — start the Basalt serve console and the page opens by itself, no manual refresh.

**Open anyway** covers the case where only the probe is blocked (for example a CSP that forbids `connect-src` to the console) while the page itself would still frame.

## Install

Requires DSH's `plugin_manager` (or add this directory to the profile manually):

```text
plugin_manager action=install_bundle target=<absolute path to this directory>
```

After installing, **refresh the Web GUI** and open the right sidebar of any session to see the entry.

## Change the target address

Edit the constant at the top of [client.js](./client.js):

```js
const TARGET_URL = 'http://127.0.0.1:8080/';
```

Save and refresh the page (with a `link:` install, changes take effect on the next refresh).

## How it works

Follows the documented two-stage extension path of `@deepseek-ai/dsh-client-ui-sidebar-right`, without touching its internal store:

1. **Type registration**: `ctx.sidebarRightTabs.register(definition)` — a page-type definition (no `patterns`; opened by kind; the record address convention is `sidebar://<kind>`), with a `guide` entry so the card appears on the guide page. The entry carries `icon`, the Basalt mark, instead of the guide's cube placeholder.
2. **Body registration**: `ctx.slots.register({ name: 'sidebar.right.pane.tab', key: '@local/dsh-sidebar-basalt' }, WebviewBody)` — the keyed seat body, i.e. the toolbar + iframe component.
3. **Title registration**: `ctx.slots.register({ name: 'sidebar.right.pane.tab.title', key: '@local/dsh-sidebar-basalt' }, TabTitle)` — the tab chip draws the Basalt mark + label; without a registration the chip shows only the text captured at open time.

The host side (`index.js`) is empty; all rendering lives in the browser module (`client.js`, registered via `window.__ModuleLoader__`).

## Known limitations

- If the target site responds with `X-Frame-Options` or a CSP `frame-ancestors` that does not allow the DSH Web GUI origin (`http://127.0.0.1:<port>`), the browser blocks the iframe; use the toolbar's **New window** button, or adjust the target service's response headers. (The Basalt serve console sends neither, so it frames cleanly.)

## Files

| File | Purpose |
|---|---|
| `package.json` | bundle manifest: `dsh.bundle.patch` + `dsh.client` (web, immediately, injects sidebar-right) |
| `cordis.patch.yml` | inserts the host-side entry into the profile |
| `index.js` | host-side entry (empty `apply`) |
| `client.js` | browser side: tab type registration, guide entry, iframe body, chip title |
| `icon.svg` | plugin icon (the official Basalt mark) |
| `docs/DETAIL.md` | more detailed usage & mechanism notes (Chinese) |
| `docs/screenshot.png` | right-sidebar screenshot |

## Environment

- DeepSeek Harness (desktop profile), DSH Web GUI.
- No third-party runtime dependencies; React comes from the browser module table.
