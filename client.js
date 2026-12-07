/**
 * Client half: register a right-Sidebar page tab that embeds the local basalt
 * serve console (http://127.0.0.1:8080/) in an iframe.
 *
 * Registration follows the documented two-stage path of
 * @deepseek-ai/dsh-client-ui-sidebar-right:
 *   1. the page-type definition into ctx.sidebarRightTabs (no `patterns`:
 *      page types are opened by kind, recorded under `sidebar://<kind>`),
 *   2. the body into the keyed `sidebar.right.pane.tab` seat under the same id.
 * A guide entry makes the tab reachable from the guide page.
 */
window.__ModuleLoader__.load({
  id: '@local/dsh-sidebar-basalt',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    /** The embedded page. Edit this constant to point elsewhere. */
    const TARGET_URL = 'http://127.0.0.1:8080/';
    /** Registry identity and the key both seats register under. */
    const ID = '@local/dsh-sidebar-basalt';
    /** Page-type discriminator; openTab names this. */
    const KIND = 'basalt-web';

    /**
     * The Basalt mark (same artwork as the serve console's web/mark.svg), as a
     * React glyph for the guide entry: the guide draws `entry.icon` before the
     * title, or a cube placeholder when it is absent.
     */
    function BasaltGlyph({ size, className }) {
      const s = size === undefined ? 16 : size;
      return h('svg', {
        viewBox: '0 0 64 64',
        width: s,
        height: s,
        className,
        role: 'img',
        'aria-label': 'Basalt',
      },
        h('defs', null,
          h('linearGradient', { id: 'dsh-basalt-ember', x1: 0, y1: 0, x2: 1, y2: 1 },
            h('stop', { offset: 0, stopColor: '#FFC566' }),
            h('stop', { offset: 0.55, stopColor: '#F2662B' }),
            h('stop', { offset: 1, stopColor: '#C9461C' }),
          ),
        ),
        h('rect', { width: 64, height: 64, rx: 14, fill: '#0E1114' }),
        h('polygon', { points: '47.59,23.90 54.60,27.95 54.60,36.05 47.59,40.10 40.57,36.05 40.57,27.95', fill: '#2C353E' }),
        h('polygon', { points: '39.79,37.40 46.81,41.45 46.81,49.55 39.79,53.60 32.78,49.55 32.78,41.45', fill: '#222A31' }),
        h('polygon', { points: '24.21,37.40 31.22,41.45 31.22,49.55 24.21,53.60 17.19,49.55 17.19,41.45', fill: '#2C353E' }),
        h('polygon', { points: '16.41,23.90 23.43,27.95 23.43,36.05 16.41,40.10 9.40,36.05 9.40,27.95', fill: '#222A31' }),
        h('polygon', { points: '24.21,10.40 31.22,14.45 31.22,22.55 24.21,26.60 17.19,22.55 17.19,14.45', fill: '#3A4550' }),
        h('polygon', { points: '39.79,10.40 46.81,14.45 46.81,22.55 39.79,26.60 32.78,22.55 32.78,14.45', fill: '#2C353E' }),
        h('polygon', { points: '32.00,23.90 39.01,27.95 39.01,36.05 32.00,40.10 24.99,36.05 24.99,27.95', fill: 'url(#dsh-basalt-ember)' }),
      );
    }

    /**
     * The chip title: the mark before the label, mirroring how the shipped
     * guide draws its own chip (GuideTitle). Registered under the keyed
     * `sidebar.right.pane.tab.title` seat; without it the chip shows only the
     * text captured at open time.
     */
    function TabTitle({ useTabInfo }) {
      const { tab } = useTabInfo();
      return h('span', {
        style: { display: 'inline-flex', alignItems: 'center', gap: 6, minWidth: 0 },
      },
        h(BasaltGlyph, { size: 14 }),
        h('span', {
          style: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
        }, tab.title),
      );
    }

    const toolbarStyle = {
      display: 'flex',
      alignItems: 'center',
      gap: 6,
      padding: '4px 8px',
      borderBottom: '1px solid rgba(128, 128, 128, 0.25)',
      fontSize: 12,
      lineHeight: '20px',
      flex: '0 0 auto',
    };
    const labelStyle = {
      flex: 1,
      minWidth: 0,
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      opacity: 0.75,
    };
    const buttonStyle = {
      flex: '0 0 auto',
      padding: '1px 8px',
      fontSize: 12,
      lineHeight: '18px',
      borderRadius: 4,
      border: '1px solid rgba(128, 128, 128, 0.35)',
      background: 'transparent',
      color: 'inherit',
      cursor: 'pointer',
    };

    /** The tab body: a small toolbar over a full-bleed iframe. */
    function WebviewBody() {
      const [reloadKey, setReloadKey] = React.useState(0);
      return h('div', {
        style: { display: 'flex', flexDirection: 'column', height: '100%', width: '100%' },
        'data-dsh-sidebar-basalt': 'body',
      },
        h('div', { style: toolbarStyle },
          h('span', { style: labelStyle, title: TARGET_URL }, 'Basalt \u00B7 ' + TARGET_URL),
          h('button', {
            style: buttonStyle,
            title: 'Reload the embedded page',
            onClick: () => setReloadKey(key => key + 1),
          }, 'Reload'),
          h('button', {
            style: buttonStyle,
            title: 'Open in a new window',
            onClick: () => window.open(TARGET_URL, '_blank', 'noopener'),
          }, 'New window'),
        ),
        h('iframe', {
          key: reloadKey,
          src: TARGET_URL,
          title: 'Basalt',
          style: { flex: '1 1 auto', width: '100%', border: 'none', display: 'block' },
        }),
      );
    }

    return {
      inject: ['slots', 'sidebarRightTabs'],
      apply(ctx) {
        // Stage 1: what the tab type IS — a page type with a guide entry so it
        // is reachable from the guide page (picking the entry opens the kind).
        ctx.effect(() => ctx.sidebarRightTabs.register({
          id: ID,
          kind: KIND,
          title: () => 'Basalt',
          guide: [{
            id: 'basalt-web',
            order: 50,
            title: () => 'Basalt panel',
            description: () => 'Embeds ' + TARGET_URL + ' in the right sidebar',
            icon: BasaltGlyph,
          }],
        }), 'dsh-sidebar-basalt: tab type');

        // Stage 2: the body under the keyed seat, same id as the definition.
        ctx.effect(() => ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register(
          { name: 'sidebar.right.pane.tab', key: ID },
          WebviewBody,
        )), 'dsh-sidebar-basalt: body');

        // Stage 2b: the chip title under its keyed seat, same id; the chip then
        // draws the mark + label instead of the bare captured text.
        ctx.effect(() => ctx.slots.inject('sidebar.right.pane.tab.title', () => ctx.slots.register(
          { name: 'sidebar.right.pane.tab.title', key: ID },
          TabTitle,
        )), 'dsh-sidebar-basalt: title');
      },
    };
  },
});