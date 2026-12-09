# dsh-sidebar-basalt

在 DSH 右侧栏（right sidebar）内嵌显示本地 basalt serve 控制台 `http://127.0.0.1:8080/` 的客户端插件。

## 用法

1. 安装并启用本 bundle 后刷新 Web GUI。
2. 打开任意会话的右侧栏：guide 页会出现「Basalt panel」入口卡片，点击即以内嵌 iframe 打开 `http://127.0.0.1:8080/`。
3. 工具栏提供「Reload」（重载 iframe）与「New window」（在浏览器新标签打开）按钮。
4. 面板打开后，切换到其他会话会自动跟随打开；关闭（chip ✕ 或右键菜单）即停止跟随，重新打开则再次武装。

## 服务未启动时的表现

面板在画 iframe 之前先探测目标（`no-cors` 请求，任何 HTTP 应答都算可达）。探测失败时不显示空白页，而是一张提示卡：说明 `TARGET_URL` 没有应答、提供「Check again」立即重试与「Open anyway」强制显示，并每 4 秒自动重探——把 serve 起起来后面板会自己打开，无需手动刷新。

## 跨会话跟随

右侧栏 tab 默认记录在**各会话自己的 layout** 里（每会话独立持久化到 localStorage），在一个会话打开的面板不会自动出现在别的会话。本插件让它跟随用户：

- **武装（armed）**：面板存在于任意会话——从 guide 入口打开的、或保存的 layout 恢复的——之后，每次切换到新会话都自动为其打开面板（约 0.2 s 内）；若该会话的栏被用户折叠过，则等待用户展开后才打开，绝不强制展开。
- **解除（disarmed）**：用户关闭面板 tab（chip ✕、右键菜单等任意关闭路径）即视为"不再想要"，停止跟随；其他会话已存在的 tab 不受影响。重新打开面板即再次武装。

两个刻意的取舍：

- **同一时刻只有一个活页面**：tab 定义不设 `keepMounted`，切走的会话会释放其 iframe——只有当前在屏会话与控制台保持连接。代价是切回某会话时页面重载（页内状态如输入到一半的内容会丢失）。若希望隐藏会话也保持活连接，可在定义中加 `keepMounted: true`。
- **不强制展开**：自动打开从不展开被折叠的栏，退避轮询（最长 5 s）直到用户展开。

实现上只使用公开的 `ctx.sidebarRight` 控制器（`mounted`、`openTabs`、`openTab`、`isExpanded`、`registerCloseHandler`），不触碰 sidebar-right 的内部 store。

## 修改地址

编辑 `client.js` 顶部的 `TARGET_URL` 常量，重新安装或刷新即可。

## 机制

按 `@deepseek-ai/dsh-client-ui-sidebar-right` 的官方两阶段扩展路径：

- 阶段一：`ctx.sidebarRightTabs.register(definition)` 注册页面型 tab（`kind: 'basalt-web'`，无 `patterns`，按 kind 打开，记录地址为 `sidebar://basalt-web`），并附 guide entry 使其出现在 guide 页。
- 阶段二：`ctx.slots.register({ name: 'sidebar.right.pane.tab', key: '@local/dsh-sidebar-basalt' }, WebviewBody)` 注册 keyed 槽位正文（iframe + 工具栏）。
- 阶段二 b：`ctx.slots.register({ name: 'sidebar.right.pane.tab.title', key: '@local/dsh-sidebar-basalt' }, TabTitle)` 注册 tab 标签条标题（Basalt logo + 文本）；guide 入口卡片图标走 `guide[].icon`。不注册时标签条只显示捕获文本、入口卡片画占位立方体。
- 阶段三（跨会话跟随）：订阅 `ctx.sidebarRight.mounted`（在屏会话）与 `openTabs`（跨会话 tab 清单）；会话切换后在该会话 surface 建成且栏处于展开态时自动 `openTab(KIND)`（150 ms 起步、上限 5 s 的退避重试）；`registerCloseHandler(KIND, …)` 在任意用户关闭时解除武装。

## 已知限制

- 若 `http://127.0.0.1:8080/` 响应头设置了 `X-Frame-Options` 或 CSP `frame-ancestors` 且不允许当前 GUI 来源（`http://127.0.0.1:<dsh-web-port>`），iframe 会被浏览器拦截；此时请用工具栏的「新窗口」按钮，或调整 serve 端响应头。
