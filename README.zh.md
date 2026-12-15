# dsh-full-remote

[![Awesome dsh-plugin](https://awesome.re/badge.svg)](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin)
[![GitHub Release](https://img.shields.io/github/v/release/JUANWANG-BUAA/dsh-full-remote?style=flat-square)](https://github.com/JUANWANG-BUAA/dsh-full-remote/releases/latest)
[![CI](https://github.com/JUANWANG-BUAA/dsh-full-remote/actions/workflows/ci.yml/badge.svg)](https://github.com/JUANWANG-BUAA/dsh-full-remote/actions)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg?style=flat-square)](./LICENSE)
[![GitHub Repo stars](https://img.shields.io/github/stars/JUANWANG-BUAA/dsh-full-remote?style=flat-square)](https://github.com/JUANWANG-BUAA/dsh-full-remote/stargazers)
[![GitHub last commit](https://img.shields.io/github/last-commit/JUANWANG-BUAA/dsh-full-remote?style=flat-square)](https://github.com/JUANWANG-BUAA/dsh-full-remote/commits/main)
[![Node](https://img.shields.io/badge/node-%5E24.22.3%20%7C%7C%20%3E%3D26.13.1-339933?style=flat-square&logo=nodedotjs&logoColor=white)](./package.json)
[![DeepSeek Harness](https://img.shields.io/badge/DeepSeek%20Harness-0.3.0--rc.2-4D6BFE?style=flat-square)](https://github.com/deepseek-ai/deepseek-harness)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg?style=flat-square)](https://github.com/JUANWANG-BUAA/dsh-full-remote/pulls)

**已收录进 [awesome-dsh-plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin)** · DeepSeek Harness 插件

**当前版本：[v0.6.0](https://github.com/JUANWANG-BUAA/dsh-full-remote/releases/tag/v0.6.0)** · 适配 DeepSeek Harness `0.3.0-rc.2`（通过 GitHub Releases 分发）

[English](./README.md) | **中文**

`dsh-full-remote` 是 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) 的一个插件：它在 Harness Web 服务前放置一层带鉴权的反向代理，使 Web 界面可以通过公网隧道或局域网设备访问，同时保持设置、凭据、目录浏览等特权接口可用。

## 使用前先看：官方能力与生态替代

> [!NOTE]
> DeepSeek Harness（`0.3.0+`）现在已经内置原生的远程与公网部署选项，社区里也有非常成熟的专用方案。**安装前建议先对比下方官方与社区方案；若你需要零第三方中继、MIT 开源、可审计的自托管反向代理网关，`dsh-full-remote` 仍会持续维护并紧跟官方 `0.3.0-rc.2` 适配。**

- **官方 DeepSeek Harness（`0.3.0+`）**：原生提供了 `--host` / `--trusted-host` 等公网部署参数、面向已认证 `owner` 的远程配置持久化、响应式布局、设备中心，以及实验性的 `im-bundle` / `liveshare` 等组件。如果官方内置方式已经满足你的使用场景，建议优先采用官方能力。
- **成熟的社区方案**：
  - [`ccch1mneyyy/dsh-Go`](https://github.com/ccch1mneyyy/dsh-Go) —— Go 实现的中继 / 远程服务端与移动端协同方案
  - [`shaobeichen/dsh-pocket`](https://github.com/shaobeichen/dsh-pocket) —— 移动端优先的掌上客户端 / 伴侣方案
  - [`WNLUO/dsh-mobile-plugin`](https://github.com/WNLUO/dsh-mobile-plugin) —— 面向手机交互体验优化的移动端插件
- **`dsh-full-remote` 的定位与持续维护价值**：持续跟进官方 DSH（当前已适配 **`0.3.0-rc.2`**），专注于**无第三方中继、纯 MIT 协议、全部逻辑在本机可控、代码体量清晰可审计**的认证反向代理网关：
  - 让 Harness 继续仅监听 `127.0.0.1`，在前端统一执行 192 位访问令牌、按设备哈希存储的 `HttpOnly`/`SameSite=Strict` 会话、来源 IP 追踪与即时吊销、可选首访人工审批、按 IP 登录/WS 限流锁定、CIDR 白名单、一次性二维码邀请、JSONL 审计日志，以及可选 Cloudflare 快速隧道。

## 0.6.0 新增

- **完整适配 DeepSeek Harness `0.3.0-rc.2`**：升级 Node `^24.22.3 || >=26.13.1`、React 19、Cordis `~4.2.0` 与 `engines.dsh` 兼容声明；切换至 `webserver/entry-url` 鉴权解析、控制面路由 `auth: 'required'` + owner 身份校验、`uiSession.sessionStatus`、`directory.browser` -> `directory.browser.web` 工厂路由，移除旧的 `isLoopback` 引导劫持（0.3.0 原生支持远程保存设置），并将默认 `maxRequestBytes` 提高到 `300 MiB`。
- 延续 **0.5.0** 跨会话可选择式「**任务控制台**」：审批、问答、计划评审和会话导航；当前页面内保留草稿、断线禁提交、不自动重放写操作。
- 延续 Brotli/gzip 协商、设备隔离的已编码静态缓存、自有上游连接池、按真实活动识别失效，以及后台暂停、同类慢请求不重叠的轮询。

### 实测收益与代价（0.5.0 基准）

对比**已经使用 gzip 的旧版**，15 个配对本机 HTTP 轮次；时间是请求累计耗时，**不是 LCP 或真实手机页面加载时间**。

| 场景 | 基线 → 0.5.0 候选实现 | 含义 |
|---|---|---|
| 冷 HTML + 4 个入口资源 | 42.08 → 25.61 ms；415,637 → 415,534 B | HTTP 耗时 −39.1%，主体字节仅少 **0.025%** |
| 40 次热静态请求 | 424.68 → 28.15 ms；回源 40 → 0 次 | HTTP 耗时 −93.4%，不是下行流量减少 100% |
| 40 次条件请求 | 主体 0 → 0 B；头部 6,360 → 9,800 B | 两版原本都返回 304；新版免回源但增加元数据 |
| 10 次合成动态 JSON 请求 | 8.82 → 10.25 ms | 本机**慢 16.2%**，没有缓存 API |
| 真实 React 组件，模拟 60 秒 | 隐藏 RPC 50 → 0；可见慢 RPC 48 → 20 | 正常可见仍为 50 次，不是耗电实测 |

完整方法、同编码对照、局限与复现：[中文报告](./docs/performance-benchmark.zh.md) · [English benchmark](./docs/performance-benchmark.md)。

## 60 秒快速开始

```sh
curl -fLO https://github.com/JUANWANG-BUAA/dsh-full-remote/releases/download/v0.6.0/dsh-full-remote-0.6.0.tgz
dsh plugin --profile web add ./dsh-full-remote-0.6.0.tgz
dsh --profile web
```

在 **设置 → 反向代理** 中点击「启动代理」，再点击「启动 Cloudflare
快速隧道」，用手机扫描面板生成的二维码。邀请链接只可使用一次，且不包含长期访问令牌。
如果使用受控网络，也可以把现有的 SSH、frp、ngrok、Tailscale 或 cloudflared
隧道指向面板显示的代理地址。

快速隧道是可选的临时通道，不等同于正式运维的公网部署；对外暴露前请先阅读[安全模型](#安全模型)，组合其他插件时请查看[兼容性说明](./docs/compatibility.md)。

| 桌面控制面板 | 手机工作区 |
|---|---|
| ![桌面控制面板](https://raw.githubusercontent.com/JUANWANG-BUAA/dsh-full-remote/main/docs/screenshots/preview-desktop.png) | ![手机控制面板](https://raw.githubusercontent.com/JUANWANG-BUAA/dsh-full-remote/main/docs/screenshots/preview-mobile-panel.png) |

| 任务控制台待办 | 控制台问答表单 |
|---|---|
| ![任务控制台待办](https://raw.githubusercontent.com/JUANWANG-BUAA/dsh-full-remote/main/docs/screenshots/cockpit-phone-light.png) | ![控制台问答表单](https://raw.githubusercontent.com/JUANWANG-BUAA/dsh-full-remote/main/docs/screenshots/cockpit-phone-question.png) |

## 问题

默认启动时，DeepSeek Harness 的 Web 服务只绑定 `127.0.0.1`，且仅在请求头 `Host`、`Origin` 指向回环地址时才放行特权接口（除非显式使用 `--host` / `--trusted-host`）。如果直接把默认回环监听的实例挂在普通隧道后面且不改写头部，`settings.*`、`credentials.*`、`host.listDirectory` 等特权接口就会返回 403；而直接通过 `--host` / `--trusted-host` 暴露端口时，又缺少按设备吊销、首访人工审批、按 IP 防爆破锁定、CIDR 白名单、一次性二维码邀请与审计日志等网关能力。

| 已有做法 | 结果 |
|---|---|
| 在默认回环 DSH 前挂通用隧道（SSH 端口转发、普通 Caddy） | 页面可加载；`settings.*` / `credentials.*` / `host.listDirectory` 返回 403 |
| 官方 `--host` / `--trusted-host`（`0.3.0+`） | 使用官方原生鉴权即可正常工作；不含额外的按设备网关 / CIDR / 邀请 / 审计层 |
| 局域网无强鉴权方案 | 仅适合可信内网，不适合公网暴露 |
| 只在前端加密码、不处理回环请求头 | 请求通过了外部校验，但默认回环 DSH 仍会拦截特权接口 |

## 解决方案

插件在隧道与 Harness Web 服务之间插入一层反向代理：

- 转发前将 `Host`、`Origin` 改写为 `127.0.0.1`，使特权接口通过 Harness 的信任校验；
- 任何请求都须先通过访问令牌或设备会话校验；
- 转发 HTTP、SSE、WebSocket 流量；符合条件的可压缩 HTTP 响应协商 Brotli/gzip（SSE / WebSocket 不压）；
- 提供设置页（**设置 → 反向代理**），用于启停代理、修改监听地址、轮换令牌、管理设备会话。

改写使 Harness 原本对远程客户端的信任校验失效，因此插件提供自己的访问控制层作为替代，见[安全模型](#安全模型)。

插件可以一键启动临时 Cloudflare 快速隧道；也支持把受控的 cloudflared、ngrok、frp、SSH、Tailscale 等现有隧道指向插件发布的本地地址。

## 工作原理

```mermaid
flowchart LR
    A[手机或远程浏览器] --> B[公网隧道<br>cloudflared / ngrok / frp / SSH]
    B --> C[dsh-full-remote<br>127.0.0.1:3081<br>鉴权 + 头部改写]
    C --> D[DeepSeek Harness Web<br>127.0.0.1:3080]
```

1. 远程浏览器连接公网隧道，流量转发到插件的监听地址（默认 `127.0.0.1:3081`）。
2. 请求只有携带访问令牌、有效的一次性邀请或已有的设备会话才会被接受；未通过鉴权的请求不会到达后端。
3. 代理将 `Host`/`Origin` 改写为回环地址，移除不可信头部，再转发到 `127.0.0.1:3080` 上的 Harness Web 服务。符合条件的可压缩 HTTP 响应（HTML/JS/CSS/JSON/SVG，≥1 KB）可协商 Brotli/gzip；SSE 与 WebSocket 不压。严格准入的带 hash `/assets/*` 使用 private immutable 浏览器缓存和有界设备隔离服务端 variant；HTML/API 不进入该静态缓存。详见 [HTTP 传输](./docs/http-gzip.zh.md)与[性能报告](./docs/performance-benchmark.zh.md)。

## 功能

### 特权接口

- `settings.describe` / `update` / `replace` / `mutate`
- `credentials.describe` / `set` / `unset`
- `host.listDirectory` / `pickDirectory` / `openPath`
- `agentPreset.*`、`llm.discoverModels`

### 访问控制

- 192 位访问令牌，状态文件权限 `0600`，在本地面板查看与轮换
- 按设备会话：每次登录生成独立的设备凭据，持久化时只保存其哈希；可在面板中重命名或撤销设备，并查看每台设备的来源 IP（登录时与最近活跃）
- 可选首访审批：新设备停留在等待页，直至本机批准
- 手机邀请：二维码或一次性链接（单次有效、15 分钟过期）。同 IP 60 秒内的浏览器自动重试会沿用同一台设备会话，避免隧道抖动丢响应时把手机卡进令牌页，也不会在设备列表里多出一条。链接中不含长期令牌
- 登录失败计入固定延时，并按 IP 累计锁定
- 可选 CIDR 白名单，限制远程 IP
- 可选 `trustForwardedFor`：在可信本地隧道后使用真实客户端 IP 进行 CIDR / 限流 / 审计；只有另行开启 `trustCloudflareConnectingIp` 才会读取 Cloudflare 的 `CF-Connecting-IP`，否则取 `X-Forwarded-For` 最右值；回环或非法的转发值一律不信任

### 一键公网隧道（Cloudflare 快速隧道）

- 面板内一键启动 cloudflared 快速隧道（免费、免账号），自动给出 `https://…trycloudflare.com` 地址，免公网 IP、免端口映射
- 二进制三级获取：`cloudflaredPath` → PATH 探测 → 钉版本（2026.8.2）+ 内嵌 SHA256 校验的按需下载缓存；校验失败即丢弃
- 隧道在线期间转发头信任动态生效（限流 / CIDR / 审计按真实客户端 IP），隧道关闭立即还原；隧道指向代理监听端口，令牌门 / 审批 / 审计全部照旧生效
- 邀请自动使用隧道地址：开隧道 → 生成邀请 → 手机扫码直入（面板显示且可手动覆盖 Origin）
- 与本地 TLS 互斥（Cloudflare 边缘已提供 HTTPS）；快速隧道地址每次启动随机变化，定位是临时分享 / 救急

### 设备主页（可选落点）

- 登录页第二个按钮「设备主页」进入 `/_dsh_reverse_proxy/home`：查看本设备信息（名称 / 登录 IP / 登录时间 / 会话到期 / 安全状态）
- 给自己设备改名（主人审批列表里看到「小王的 iPhone」而非「Safari on iOS」）、自助登出（只吊销本设备会话）
- 登录默认落点仍为 `/`，原有流程不变

### 运维

- 栅栏自检：使用与代理相同的 Host/Origin 改写探测 `settings.describe`
- 结构化 JSONL 审计日志（登录、审批、撤销、令牌轮换、启动、停止、WebSocket 打开/拒绝），并支持在面板内查看最近事件与导出 JSON；超过 8 MB 自动轮转，保留上一代
- 监听地址可在运行时修改，绑定失败自动回滚
- 可选本地 TLS（`tlsCertFile` / `tlsKeyFile`）
- 健康检查接口 `/_dsh_reverse_proxy/healthz`
- WebSocket 升级限流：同一远程 IP 反复升级失败后会进入锁定
- 请求体大小在流层面受限；剥离逐跳与可伪造头部；清除上游 `set-cookie`
- 对可压 HTTP 按客户端 q 值协商 Brotli（quality 4）/gzip；遵守 no-transform，跳过 SSE、WebSocket、Range、已编码和过小响应。
- 严格准入的 hashed `/assets/*` 使用浏览器 private immutable 与设备隔离的内存 variant LRU（8 MiB / 128 项 / 最多 5 分钟）；命中支持 ETag 304，认证/CIDR 始终先检查；服务端静态缓存排除 API、HTML、Set-Cookie 或未知 Vary 响应，浏览器缓存仍遵从上游策略。
- 自有 upstream keep-alive 池减少重复连接，真实流量维持设备活跃但不延长绝对 TTL；撤销及静默失效会关闭流两端。后台暂停轮询、恢复合并刷新，减少无意义数据请求。
- 关闭压缩／静态缓存：`compressResponses: false` / `cacheHashedAssets: false`。协议边界见 [HTTP 传输](./docs/http-gzip.zh.md)，本轮收益与退化见[性能报告](./docs/performance-benchmark.zh.md)。

### 移动端

- 通过隧道域名打开设置页时，改动可正常持久化（DeepSeek Harness `0.3.0+` 原生支持已认证 `owner` 远程保存配置）；**设置 → 模型** 可正常加载提供方目录
- 「添加工作区」使用应用内目录浏览，不会在宿主机显示器上弹出系统对话框
- 手机窄屏（≤720 CSS px）或远程主机名页面会显示可收起的「任务控制台」入口：手机展开为全宽底部面板，宽屏展开为右侧紧凑面板，配色和明暗主题跟随 Harness。
- 「待我处理」按会话列出当前最高优先级的工具审批、问答和计划评审；可选择任意待办、返回列表或稍后处理，不再强制只看第一条。切换/收起时保留当前页面内的答案草稿；刷新、卸载或会话服务重建会清空草稿。
- 「会话」展示官方列表中的运行状态、待查看的停止动态与会话入口，并标记本次页面最近打开的会话；未知状态不会标成已完成，列表首次加载也不会误报为空。
- 连接断开时禁止提交；恢复连接或回到前台会请求刷新。通道连通不等于会话已同步，界面始终注明是最近已知状态。已发送操作保持锁定并显示确认中/结果不确定，不自动重发审批或消息；必要时刷新核对或进入原会话处理。
- 自定义答案可换行，`Shift+Enter` 插入换行。控制台复用官方交互方法和会话导航，不替代聊天、不开放本机代理管理接口；尚不包含 PWA、后台推送、跨刷新草稿或分级授权。
- 远程粘贴/拖入图片走同一条已认证的 `/api`（`deepseek-v4-flash-vision-exp` 等图像路由）。默认请求体上限 300 MiB，与 Harness `0.3.0` `/api` 桥一致；点阵图响应不做 gzip
- 想要手机友好的布局（会话区全宽、目录改抽屉、弹窗适配），建议搭配移动端布局插件使用，例如 [dsh-web-mobile](https://github.com/mexiaosqwq/dsh-web-mobile)

实现范围、已验证的尺寸与复现命令见 [控制台验证说明](./docs/cockpit-validation.md)。

## 环境要求

- Node.js `^24.22.3 || >=26.13.1`
- DeepSeek Harness 的 **web** profile（**0.3**，目标版本 `0.3.0-rc.2`，声明 `engines.dsh: >=0.3.0-alpha.1 <0.4.0`、Cordis `~4.2.0`、React 19）。插件依赖 `webServer`（控制面路由 `auth: 'required'`）、Host `connection`、`webserver/entry-url`，以及 0.3 客户端服务（`sessions`、`uiSession`、`uiSession.sessionStatus`、`uiWorkspace`、`ui-directory-picker-browse`、`ui-approval`、`ui-user-questions`、`ui-settings`），不适用于 headless profile，见[兼容性](./docs/compatibility.md#deepseek-harness-030)。

## 安装

```sh
curl -fLO https://github.com/JUANWANG-BUAA/dsh-full-remote/releases/download/v0.6.0/dsh-full-remote-0.6.0.tgz
curl -fLO https://github.com/JUANWANG-BUAA/dsh-full-remote/releases/download/v0.6.0/SHA256SUMS
shasum -a 256 -c SHA256SUMS
dsh plugin --profile web add ./dsh-full-remote-0.6.0.tgz
dsh --profile web
```

当前版本为 **v0.6.0**（适配 DeepSeek Harness `0.3.0-rc.2`）。npm 发布与
GitHub Release 相互独立，registry 版本此前落后于仓库；安装或升级本版本时
请优先使用上面的 GitHub Release 附件。若你仍在使用 Harness `0.2.1-rc.2`，
可安装 [v0.5.0 Release](https://github.com/JUANWANG-BUAA/dsh-full-remote/releases/tag/v0.5.0)。

1. 打开 `http://127.0.0.1:3080`。
2. 打开 **设置 → 反向代理**（左侧导航最后一项）。
3. 点击 **启动代理**，复制本地目标地址。
4. 将隧道指向该地址：

```sh
# 仅为示例，插件不会执行这些命令
cloudflared tunnel --url http://127.0.0.1:3081
ngrok http 3081
```

同一网络内的设备无需隧道，把监听地址设为局域网 IP 即可。

本包原名 `dsh-reverse-proxy`，现已改名为 `dsh-full-remote`。

## 使用

### 界面语言

插件面板提供 **Language / 语言** 选择器：**自动**、**English**、**中文**。自动模式优先跟随 Harness 语言，语言服务不可用时跟随浏览器（非中文浏览器使用英文）。手动选择按浏览器和访问地址保存，并同步应用于远程确认弹层。登录页、等待审批页与设备主页仍跟随浏览器的 HTTP 语言头。

### 启动与停止

在设置页点击 **启动代理** 开始监听，点击 **停止代理** 停止。

### 监听地址

| 绑定 | 用途 |
|---|---|
| `127.0.0.1`（默认） | 隧道与 Harness 在同一台机器 |
| `192.168.x.x` | 同一网络内的设备直连，不走隧道 |
| `0.0.0.0` / `::` | 绑定全部网卡。这不是要打开的地址，面板会另外给出可达地址。 |

监听地址可在运行时修改，并在重启后保持。新地址绑定失败时，代理自动回滚到上一个可用地址。

面板里可复制的 **隧道目标**（以及列出的其他可达地址）才是远程端要打开的 URL。绑定 `0.0.0.0` 只表示监听，不是可打开的地址。

`backendHost` 是代理连接的后端地址，不是监听地址，保持 `127.0.0.1`。

### 手机邀请

二维码是一次性登录 URL。**公网 / 可达 Origin** 填的是**扫码设备**能访问的地址：隧道的 `https://…`，或面板给出的局域网 URL。仅当上方隧道目标已经是该地址时才可留空。

不要把 `127.0.0.1` 写入 Origin。那是运行 Harness 的机器；手机扫码后会访问手机自己的回环地址，连不上本机代理。

然后点击 **生成邀请**。扫码或打开链接后，登录页会自动提交。链接单次有效、15 分钟过期；同 IP 60 秒内的自动重试会沿用同一台设备会话。不含长期令牌。只有代理运行时才能生成邀请。

### 升级

下载当前 GitHub Release，并把 tarball 添加到现有 web profile：

```sh
curl -fLO https://github.com/JUANWANG-BUAA/dsh-full-remote/releases/download/v0.6.0/dsh-full-remote-0.6.0.tgz
dsh plugin --profile web add ./dsh-full-remote-0.6.0.tgz
```

然后重启 `dsh web`。这会把 registry 或旧 tarball 安装的版本替换为 **v0.6.0**。

## 截图

截图画廊保留在 GitHub 仓库中；发布包只携带运行所需文件并链接回这里，
因此安装包更小。

### 桌面端

完整设置页一图览：运行状态与栅栏自检、发布地址、推荐用法、隧道目标、
一键快速隧道、一次性邀请二维码、访问令牌、带来源 IP 的已连接设备
（行内改名），以及审计查看器。

![反向代理控制面板](https://raw.githubusercontent.com/JUANWANG-BUAA/dsh-full-remote/main/docs/screenshots/preview-desktop.png)

| 一次性手机邀请（二维码） | 行内改名的已连接设备 |
|---|---|
| ![手机邀请](https://raw.githubusercontent.com/JUANWANG-BUAA/dsh-full-remote/main/docs/screenshots/preview-invite.png) | ![已连接设备](https://raw.githubusercontent.com/JUANWANG-BUAA/dsh-full-remote/main/docs/screenshots/preview-devices.png) |

### 移动端

| 手机登录页 | 移动控制面板 |
|---|---|
| ![移动端登录](https://raw.githubusercontent.com/JUANWANG-BUAA/dsh-full-remote/main/docs/screenshots/preview-mobile-login.png) | ![移动面板](https://raw.githubusercontent.com/JUANWANG-BUAA/dsh-full-remote/main/docs/screenshots/preview-mobile-panel.png) |

### 远程确认

通过「任务控制台」入口选择跨会话的选项确认、工具审批或计划评审，无需回到宿主机显示器。下图为 0.5.0 可选择式控制台的已留存 fixture 截图；真实宿主验收的来源与局限见[控制台验证](./docs/cockpit-validation.md)。

| 任务控制台待办 | 控制台问答表单 |
|---|---|
| ![任务控制台待办](https://raw.githubusercontent.com/JUANWANG-BUAA/dsh-full-remote/main/docs/screenshots/cockpit-phone-light.png) | ![控制台问答表单](https://raw.githubusercontent.com/JUANWANG-BUAA/dsh-full-remote/main/docs/screenshots/cockpit-phone-question.png) |

### 门面页

令牌登录（带可选的 **设备主页** 按钮）、设备主页本身，以及首次访问的审批等待页。

| 设备主页 | 等待审批 |
|---|---|
| ![设备主页](https://raw.githubusercontent.com/JUANWANG-BUAA/dsh-full-remote/main/docs/screenshots/preview-home.png) | ![等待审批](https://raw.githubusercontent.com/JUANWANG-BUAA/dsh-full-remote/main/docs/screenshots/preview-wait.png) |

## 常用配置

```yaml
- id: reverse-proxy
  name: dsh-full-remote
  config:
    listenHost: 127.0.0.1
    listenPort: 3081
    approvalMode: false          # true：新设备需要本机批准
    allowedCidrs: []             # 例如 ["192.168.1.0/24"]；留空 = 登录后不限 IP
    trustForwardedFor: false     # true：信任可信本地隧道传来的 X-Forwarded-For 最右值
    trustCloudflareConnectingIp: false # 仅在 Cloudflare 边缘明确可信时开启
    upgradeMaxAttempts: 10       # WebSocket 升级失败多少次后锁定
    upgradeLockoutSeconds: 300   # WebSocket 升级频繁失败的锁定秒数
    headersTimeoutMs: 15000      # 请求头超时
    requestTimeoutMs: 300000     # 完整请求超时（含 body）；覆盖远程视觉上传
    upstreamTimeoutMs: 15000     # TCP 连接 + POST body 结束后等首字节；SSE GET 不用这项
    commandTimeoutMs: 300000     # 主机命令（/compact 等）的首字节等待；覆盖 /api/commands/execute 与以 "/" 开头的 session.prompt
    maxRequestBytes: 314572800   # 300 MiB，与 Harness 0.3.0 /api 请求体上限一致
    sessionIdleSeconds: 0        # 0 = 关闭；否则按空闲秒数过期
    auditLog: true
    allowTokenRead: false        # 更安全的默认值；仅本机工具需要重读时开启
    cloudflaredPath: ""          # 可选：一键隧道用的 cloudflared 路径
    tlsCertFile: ""              # 可选本地 HTTPS
    tlsKeyFile: ""
    compressResponses: true      # 协商 br/gzip；跳过 SSE/WS/Range/字体/栅栏页
    cacheHashedAssets: true      # 私有浏览器缓存 + 有界设备隔离静态 variant 缓存
```

完整选项、默认值与校验规则定义在包内 `Config` schema（`src/config.ts`）及
`src/config-validation.ts`；发布包不包含源码目录。

两点说明：

- 安装插件会保持应用内目录浏览可用，使手机可以添加工作区。默认禁用官方自适应 `directory-picker` 行，并在树里缺失时由宿主运行期挂载 `directory-picker-browse`、通过 `webserver/index-inject` 注入 `__DSH_FULL_REMOTE_BROWSE_PICKER__`，再由客户端将 `directory.browser` 路由到 `web-app` 常驻的 `directory.browser.web`。只有明确需要宿主原生选择器、且不需要远程目录浏览时，才在启动前设置 `DSH_FULL_REMOTE_USE_NATIVE_PICKER=1`。
- `backendHost` 必须是回环地址，通配地址或非回环地址在加载时会被拒绝。

## 安全模型

Host/Origin 改写恢复了特权接口，同时也使 Harness 对远程客户端原有的保护失效。插件提供的访问控制层包括：

- 192 位访问令牌，本地存储，文件权限 `0600`；
- 按设备的 `HttpOnly`、`SameSite=Strict` 会话 Cookie，携带按设备秘密，存储时只保存其哈希；
- 登录失败计入固定延时，并按 IP 返回 `429` 锁定；
- 控制接口（`/dsh-reverse-proxy/*`）仅限回环地址访问，以 `auth: 'required'` 注册并校验 `owner` 身份（`peer.principal.kind === 'owner'`）与控制头，永远不会被公网代理转发；
- 剥离可伪造的转发头与逐跳头，代理自身的 Cookie 不会到达后端；
- 可选 `trustForwardedFor`：开启后仅信任回环对端传来的转发头，用于 CIDR / 限流 / 审计，使本地隧道能识别真实客户端 IP。只有额外开启 `trustCloudflareConnectingIp` 才读取 Cloudflare 的 `CF-Connecting-IP`，否则取 `X-Forwarded-For` 最右值；回环或非法的转发值一律不信任。局域网直连请保持关闭。

访问令牌须按机密保管。公网侧应终止 TLS。局域网直连可配置 `tlsCertFile` / `tlsKeyFile`（例如用 [mkcert](https://github.com/FiloSottile/mkcert) 生成）。

**公网暴露清单。** 任何持有访问令牌的人都等于掌握了整台 Harness（包括凭据与设置）。凡是能被公网访问到的入口：

- 请开启 `approvalMode: true`：新设备将保持待审批状态，直到你在本机控制面批准（快速隧道在线且未开审批时，面板会显示警告）；
- 建议配合 `allowedCidrs` 把入口限定到已知网络；
- 保持 `auditLog: true`（默认开启），并在分享出去的邀请失去用途后及时轮换令牌。

## 局限

- 控制操作（启动、停止、查看令牌、修改监听地址）仅可在已登录的本机 owner Harness 窗口执行，隧道地址下无效。
- DeepSeek Harness `0.3.0+` 已原生支持已认证 `owner` 在远程域名下保存设置，不再需要 `ModuleLoader` 或 `connection.isLoopback` 引导劫持（页面引导仅保留轻量级的 `crypto.randomUUID` 与 `AbortSignal.any` polyfill 以兼容非安全上下文局域网和旧版浏览器）。手机上的「在宿主机打开」作用于运行 Harness 的机器。
- `allowTokenRead` 默认 `false`。显式开启时，`GET /token` 会通过回环 HTTP 提供，通过 `auth: 'required'` 校验且携带控制头的本机调用方可读取；轮换令牌始终会返回新令牌。
- 默认情况下，运行在本机的隧道会让所有远程客户端在代理看来都是 `127.0.0.1`。因此 `allowedCidrs` 与按 IP 登录锁定只对“隧道整体”生效；如需按真实客户端 IP 生效，请在可信本地边缘后设置 `trustForwardedFor: true`。
- 插件以自身的访问控制层替代 Harness 对远程客户端的 `Host`/`Origin` 校验，该层若存在缺陷，影响严重。官方 DeepSeek Harness `0.3.0+` 与成熟社区工具已覆盖许多常规远程场景——选择本插件前请先对比文首的[官方能力与生态替代](#使用前先看官方能力与生态替代)。
- 一键快速隧道：URL 每次启动随机变化（旧邀请与登录失效）、官方定位是临时/测试用途，非 HTML 大流量内容受 Cloudflare 条款限制；首次使用需按需下载 cloudflared（18–52 MB，取决于平台），Windows ARM64 没有官方构建（可自行安装后填 `cloudflaredPath`）。日常稳定入口仍建议自备 frp / ngrok / 命名隧道。
- 代理侧 Brotli/gzip 可帮助局域网与 SSH/frp；Cloudflare 快速隧道边缘可能已压缩，不能假设仍有相同字节收益，但命中的代理静态缓存仍可减少上游工作。对话 WebSocket 流、SSE 与插件自己的登录/等待/主页不走该 HTTP 压缩路径。完整约定：[HTTP 传输](./docs/http-gzip.zh.md)；实测收益与代价：[性能报告](./docs/performance-benchmark.zh.md)。

## 开发

### 从源码构建

```sh
pnpm pack
dsh plugin --profile web add ./dsh-full-remote-*.tgz
```

git 安装会执行 `prepare` 构建，pnpm ≥ 10 需要放行：

```yaml
allowBuilds:
  dsh-full-remote: true
```

### 检查与 CI

```sh
pnpm install
pnpm run check:ci
```

`check:ci` 包含 lint、类型检查、单元与客户端测试、构建；CI 另含一次针对真实 Harness 组合的 `dsh plugin add` 冒烟测试。`.github/workflows/canary.yml` 每周针对 harness 默认分支 tip 运行一次冒烟测试。

本机控制面 API 位于 `/dsh-reverse-proxy/*`，不会被公网代理转发。设置页是预期入口，一般无需直接调用这些接口。例如可用 `GET /dsh-reverse-proxy/audit?limit=50&event=login.ok` 在本机读取最近的审计事件。

## 贡献 · 安全 · 许可证

- [CONTRIBUTING.md](./CONTRIBUTING.md)
- [SECURITY.md](./SECURITY.md)
- [MIT](./LICENSE) © 2026 [JUANWANG-BUAA](https://github.com/JUANWANG-BUAA)
