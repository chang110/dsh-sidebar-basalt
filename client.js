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
  id: '@local/dsh-sidebar-webview',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    /** The embedded page. Edit this constant to point elsewhere. */
    const TARGET_URL = 'http://127.0.0.1:8080/';
    /** Registry identity and the key both seats register under. */
    const ID = '@local/dsh-sidebar-webview';
    /** Page-type discriminator; openTab names this. */
    const KIND = 'basalt-web';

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
        'data-dsh-sidebar-webview': 'body',
      },
        h('div', { style: toolbarStyle },
          h('span', { style: labelStyle, title: TARGET_URL }, 'Basalt \u00B7 ' + TARGET_URL),
          h('button', {
            style: buttonStyle,
            title: '重新加载内嵌页面',
            onClick: () => setReloadKey(key => key + 1),
          }, '刷新'),
          h('button', {
            style: buttonStyle,
            title: '在新窗口打开',
            onClick: () => window.open(TARGET_URL, '_blank', 'noopener'),
          }, '新窗口'),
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
            title: () => 'Basalt 面板',
            description: () => '在右侧栏内嵌打开 ' + TARGET_URL,
          }],
        }), 'dsh-sidebar-webview: tab type');

        // Stage 2: the body under the keyed seat, same id as the definition.
        ctx.effect(() => ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register(
          { name: 'sidebar.right.pane.tab', key: ID },
          WebviewBody,
        )), 'dsh-sidebar-webview: body');
      },
    };
  },
});