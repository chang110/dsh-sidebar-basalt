# dsh-sidebar-basalt

DSH（DeepSeek Harness）客户端插件：在**右侧栏**内嵌显示本地网页界面，默认指向 basalt serve 控制台 <http://127.0.0.1:8080/>。

![DSH 右侧栏内嵌 Basalt 控制台](./docs/screenshot.png)

## 功能

- 右侧栏 guide 页出现「**Basalt 面板**」入口卡片，点击即以内嵌 iframe 打开目标页面。
- 正文带一条小工具栏：
  - **刷新** —— 重新加载 iframe（本地服务重启后很有用）；
  - **新窗口** —— 在浏览器新标签页打开同一地址。
- 页面型 tab（`kind: 'basalt-web'`），每个分栏每类一页；不占用任何资源地址。

## 安装

需要 DSH 的 `plugin_manager`（或手动把本目录加入 profile）：

```text
plugin_manager action=install_bundle target=<本目录绝对路径>
```

安装后**刷新 Web GUI 页面**，打开任意会话的右侧栏即可看到入口。

## 修改目标地址

编辑 [client.js](./client.js) 顶部的常量：

```js
const TARGET_URL = 'http://127.0.0.1:8080/';
```

保存后刷新页面即可（若通过 `link:` 方式安装，改动即时生效于下一次刷新）。

## 机制

按 `@deepseek-ai/dsh-client-ui-sidebar-right` 的官方两阶段扩展路径实现，不触碰其内部 store：

1. **类型注册**：`ctx.sidebarRightTabs.register(definition)` —— 页面型定义（无 `patterns`，按 kind 打开，记录地址约定为 `sidebar://<kind>`），并附 `guide` entry 使入口出现在 guide 页。
2. **正文注册**：`ctx.slots.register({ name: 'sidebar.right.pane.tab', key: '@local/dsh-sidebar-basalt' }, WebviewBody)` —— keyed 槽位正文，即工具栏 + iframe 组件。
3. **标题注册**：`ctx.slots.register({ name: 'sidebar.right.pane.tab.title', key: '@local/dsh-sidebar-basalt' }, TabTitle)` —— tab 标签条绘制 Basalt logo + 标题（不注册则只显示开 tab 时捕获的文本）。guide 入口卡片同理通过 `guide[].icon` 绘制 logo（不传则画占位立方体）。

Host 侧（`index.js`）为空实现；渲染全部在浏览器模块（`client.js`，经 `window.__ModuleLoader__` 注册）。

## 已知限制

- 若目标站点响应头带有 `X-Frame-Options` 或 CSP `frame-ancestors` 且不允许 DSH Web GUI 的来源（`http://127.0.0.1:<端口>`），iframe 会被浏览器拦截；此时可用工具栏「新窗口」按钮，或调整目标服务的响应头。

## 文件

| 文件 | 作用 |
|---|---|
| `package.json` | bundle 清单：`dsh.bundle.patch` + `dsh.client`（web、immediately、inject sidebar-right） |
| `cordis.patch.yml` | 向 profile 插入 host 侧条目 |
| `index.js` | host 侧入口（空 `apply`） |
| `client.js` | 浏览器侧：tab 类型注册、guide entry、iframe 正文 |
| `icon.svg` | 插件图标 |
| `docs/DETAIL.md` | 更详细的用法与机制说明 |
| `docs/screenshot.png` | 右侧栏内嵌效果截图 |

## 环境

- DeepSeek Harness（desktop profile），DSH Web GUI。
- 无第三方运行时依赖；React 来自浏览器模块表。