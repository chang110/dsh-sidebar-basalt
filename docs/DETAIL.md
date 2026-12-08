# dsh-sidebar-basalt

在 DSH 右侧栏（right sidebar）内嵌显示本地 basalt serve 控制台 `http://127.0.0.1:8080/` 的客户端插件。

## 用法

1. 安装并启用本 bundle 后刷新 Web GUI。
2. 打开任意会话的右侧栏：guide 页会出现「Basalt panel」入口卡片，点击即以内嵌 iframe 打开 `http://127.0.0.1:8080/`。
3. 工具栏提供「Reload」（重载 iframe）与「New window」（在浏览器新标签打开）按钮。

## 服务未启动时的表现

面板在画 iframe 之前先探测目标（`no-cors` 请求，任何 HTTP 应答都算可达）。探测失败时不显示空白页，而是一张提示卡：说明 `TARGET_URL` 没有应答、提供「Check again」立即重试与「Open anyway」强制显示，并每 4 秒自动重探——把 serve 起起来后面板会自己打开，无需手动刷新。

## 修改地址

编辑 `client.js` 顶部的 `TARGET_URL` 常量，重新安装或刷新即可。

## 机制

按 `@deepseek-ai/dsh-client-ui-sidebar-right` 的官方两阶段扩展路径：

- 阶段一：`ctx.sidebarRightTabs.register(definition)` 注册页面型 tab（`kind: 'basalt-web'`，无 `patterns`，按 kind 打开，记录地址为 `sidebar://basalt-web`），并附 guide entry 使其出现在 guide 页。
- 阶段二：`ctx.slots.register({ name: 'sidebar.right.pane.tab', key: '@local/dsh-sidebar-basalt' }, WebviewBody)` 注册 keyed 槽位正文（iframe + 工具栏）。
- 阶段二 b：`ctx.slots.register({ name: 'sidebar.right.pane.tab.title', key: '@local/dsh-sidebar-basalt' }, TabTitle)` 注册 tab 标签条标题（Basalt logo + 文本）；guide 入口卡片图标走 `guide[].icon`。不注册时标签条只显示捕获文本、入口卡片画占位立方体。

## 已知限制

- 若 `http://127.0.0.1:8080/` 响应头设置了 `X-Frame-Options` 或 CSP `frame-ancestors` 且不允许当前 GUI 来源（`http://127.0.0.1:<dsh-web-port>`），iframe 会被浏览器拦截；此时请用工具栏的「新窗口」按钮，或调整 serve 端响应头。
