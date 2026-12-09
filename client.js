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
 *
 * A third stage follows the on-screen session through ctx.sidebarRight: once
 * the panel exists anywhere, every session the user switches to gets it
 * opened too, until the user closes it.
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

    /** How often an unreachable target is re-probed, in ms. */
    const RETRY_MS = 4000;

    /**
     * Probe the target once.
     *
     * `no-cors` keeps this a simple opaque request: it settles as soon as any
     * HTTP response arrives, whatever its status or headers, and rejects only
     * when nothing is listening (connection refused, DNS failure, CSP block).
     * That is exactly the distinction the panel needs — a reachable console is
     * then handed to the iframe, which may still refuse to be framed.
     * @returns resolves when the target answered, rejects when it did not.
     */
    function probeTarget() {
      return fetch(TARGET_URL, { mode: 'no-cors', cache: 'no-store' });
    }

    const noticeWrapStyle = {
      flex: '1 1 auto',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
      overflow: 'auto',
    };
    const noticeCardStyle = {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: 10,
      maxWidth: 360,
      textAlign: 'center',
    };
    const noticeTitleStyle = {
      margin: 0,
      fontSize: 14,
      fontWeight: 600,
      lineHeight: '20px',
    };
    const noticeTextStyle = {
      margin: 0,
      fontSize: 12,
      lineHeight: '18px',
      opacity: 0.75,
    };
    const noticeHintStyle = {
      margin: 0,
      fontSize: 11,
      lineHeight: '16px',
      opacity: 0.5,
    };
    const codeStyle = {
      fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
      fontSize: 11,
      padding: '1px 4px',
      borderRadius: 3,
      background: 'rgba(128, 128, 128, 0.18)',
    };

    /**
     * The stand-in shown while the target does not answer: what is missing, how
     * to start it, and that the panel keeps watching on its own.
     * @param props.onRetry - probe immediately.
     * @param props.onOpenAnyway - draw the iframe regardless of the probe.
     */
    function UnreachableNotice({ onRetry, onOpenAnyway }) {
      return h('div', { style: noticeWrapStyle, 'data-dsh-sidebar-basalt': 'unreachable' },
        h('div', { style: noticeCardStyle },
          h(BasaltGlyph, { size: 44 }),
          h('h3', { style: noticeTitleStyle }, 'Basalt console is not running'),
          h('p', { style: noticeTextStyle },
            'Nothing is answering at ',
            h('code', { style: codeStyle }, TARGET_URL),
            '. Start the Basalt serve console and this panel opens by itself.',
          ),
          h('div', { style: { display: 'flex', gap: 8 } },
            h('button', {
              style: buttonStyle,
              onClick: onRetry,
            }, 'Check again'),
            h('button', {
              style: buttonStyle,
              onClick: onOpenAnyway,
              title: 'Show the page anyway (for example when only the probe is blocked)',
            }, 'Open anyway'),
          ),
          h('p', { style: noticeHintStyle },
            'Retrying automatically every ' + Math.round(RETRY_MS / 1000) + ' s.'),
        ),
      );
    }

    /**
     * The tab body: a small toolbar over a full-bleed iframe, with a friendly
     * placeholder instead of a blank pane when the target is not running.
     *
     * State machine: `checking` → `ready` (iframe) or `down` (notice, re-probed
     * every RETRY_MS until the target answers). `Open anyway` pins the iframe
     * regardless, so a blocked probe never strands a page that would frame.
     */
    function WebviewBody() {
      const [reloadKey, setReloadKey] = React.useState(0);
      const [status, setStatus] = React.useState('checking');
      const [forced, setForced] = React.useState(false);

      // One probe per load attempt; a newer attempt cancels the older result.
      React.useEffect(() => {
        let cancelled = false;
        setStatus('checking');
        probeTarget().then(
          () => { if (!cancelled) setStatus('ready'); },
          () => { if (!cancelled) setStatus('down'); },
        );
        return () => { cancelled = true; };
      }, [reloadKey]);

      // Keep watching while the target is down, so starting it reopens the page.
      React.useEffect(() => {
        if (status !== 'down') return undefined;
        const timer = setTimeout(() => setReloadKey(key => key + 1), RETRY_MS);
        return () => clearTimeout(timer);
      }, [status, reloadKey]);

      const showFrame = forced || status === 'ready';
      return h('div', {
        style: { display: 'flex', flexDirection: 'column', height: '100%', width: '100%' },
        'data-dsh-sidebar-basalt': 'body',
      },
        h('div', { style: toolbarStyle },
          h('span', { style: labelStyle, title: TARGET_URL }, 'Basalt \u00B7 ' + TARGET_URL),
          h('button', {
            style: buttonStyle,
            title: 'Reload the embedded page',
            onClick: () => { setForced(false); setReloadKey(key => key + 1); },
          }, 'Reload'),
          h('button', {
            style: buttonStyle,
            title: 'Open in a new window',
            onClick: () => window.open(TARGET_URL, '_blank', 'noopener'),
          }, 'New window'),
        ),
        showFrame
          ? h('iframe', {
            key: reloadKey,
            src: TARGET_URL,
            title: 'Basalt',
            style: { flex: '1 1 auto', width: '100%', border: 'none', display: 'block' },
          })
          : status === 'checking'
            ? h('div', { style: noticeWrapStyle, 'data-dsh-sidebar-basalt': 'checking' },
              h('span', { style: noticeHintStyle }, 'Connecting to ' + TARGET_URL + ' …'))
            : h(UnreachableNotice, {
              onRetry: () => setReloadKey(key => key + 1),
              onOpenAnyway: () => setForced(true),
            }),
      );
    }

    return {
      inject: ['slots', 'sidebarRightTabs', 'sidebarRight'],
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

        // Stage 3: cross-session persistence. Right-sidebar tabs live in each
        // session's own layout, so a panel opened once would otherwise be
        // missing from every other session. Once the panel exists somewhere —
        // opened from the guide entry, or restored from a saved layout — keep
        // opening it in each session the user switches to, until the user
        // closes it (a close disarms the following; reopening re-arms it).
        //
        // The type deliberately does NOT set `keepMounted`: a retained body
        // would keep a hidden iframe — and with it a live connection to the
        // console — in every visited session. As it stands only the
        // on-screen session draws one; returning to a session restores its
        // tab from the persisted layout and reloads the page.
        ctx.effect(() => {
          const sidebar = ctx.sidebarRight;
          let armed = sidebar.openTabs.getSnapshot().some(tab => tab.kind === KIND);
          let chasing;
          let timer;
          let delay;

          const stop = () => {
            chasing = undefined;
            if (timer !== undefined) { clearTimeout(timer); timer = undefined; }
          };

          const hasPanel = sessionId => sidebar.openTabs.getSnapshot()
            .some(tab => tab.sessionId === sessionId && tab.kind === KIND);

          // One retry tick. Opening is attempted only while the column is
          // expanded: the store reveals the column on every docked open, so
          // opening into a collapsed one would override a collapse the user
          // made in this very session. "Not expanded yet" and "surface not
          // minted yet" are the same observable false, so both simply wait,
          // with backoff up to 5 s.
          const tick = () => {
            timer = undefined;
            const sessionId = sidebar.mounted.getSnapshot();
            if (sessionId === undefined || sessionId !== chasing || !armed || hasPanel(sessionId)) {
              stop();
              return;
            }
            if (sidebar.isExpanded()) {
              try {
                sidebar.openTab(KIND);
                stop();
                return;
              } catch {
                // The surface is not adopted yet; fall through to the retry.
              }
            }
            delay = Math.min(delay * 2, 5000);
            timer = setTimeout(tick, delay);
          };

          const chase = sessionId => {
            stop();
            chasing = sessionId;
            delay = 150;
            timer = setTimeout(tick, delay);
          };

          // The listener signature is not contractual here: read the snapshot
          // inside the callback so it works whether or not the value is passed.
          const offMounted = sidebar.mounted.subscribe(() => {
            const sessionId = sidebar.mounted.getSnapshot();
            if (sessionId !== undefined) chase(sessionId);
          });
          // A panel anywhere — restored or freshly opened — re-arms.
          const offTabs = sidebar.openTabs.subscribe(() => {
            if (sidebar.openTabs.getSnapshot().some(tab => tab.kind === KIND)) armed = true;
          });
          // Every user close path (chip, context menu, ctx.sidebarRight.close)
          // runs through the close handler; a close means "not wanted any
          // more", which disarms the following.
          const offClose = sidebar.registerCloseHandler(KIND, () => { armed = false; stop(); });

          // The on-screen session may already be set when the plugin loads.
          const initial = sidebar.mounted.getSnapshot();
          if (initial !== undefined) chase(initial);

          return () => { stop(); offMounted(); offTabs(); offClose(); };
        }, 'dsh-sidebar-basalt: cross-session persistence');
      },
    };
  },
});
