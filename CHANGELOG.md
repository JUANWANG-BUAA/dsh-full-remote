# Changelog

All notable changes to dsh-full-remote (formerly dsh-reverse-proxy) are
documented in this file.

## 0.6.0 (2026-12-15)

### Changed

- **Adapt to DeepSeek Harness `0.3.0-rc.2`** (`dsh-v0.3.0-rc.2`, commit
  `3c8592f5417a5cb74e52832ac656260f3a3b58ee`):
  - Bump runtime baseline to Node `^24.22.3 || >=26.13.1`, `@deepseek-ai/cordis`
    `~4.2.0`, `@deepseek-ai/schemastery` `~3.20.0`, React `^19.3.1`, and add
    `engines.dsh: ">=0.3.0-alpha.1 <0.4.0"`.
  - Resolve upstream launch auth via the `webserver/entry-url` event (keeping
    legacy `connection.authenticatedUrl()` fallback) and wait for
    `loader.await()` before `autoRestore`.
  - Register `/dsh-reverse-proxy/*` control routes with `auth: 'required'` and
    an explicit `peer.principal.kind === 'owner'` guard; update smoke verification
    to test unauthenticated `401` and exchange the `--profile web` launch token
    URL for a Harness session cookie.
  - Inject `@deepseek-ai/dsh-client-ui-session-status` (`uiSession.sessionStatus`)
    and `@deepseek-ai/dsh-client-ui-directory-picker-browse`, and route
    `directory.browser` -> `directory.browser.web` in the browser when
    `BROWSE_PICKER_GLOBAL` is injected by the host.
  - Remove the obsolete `__ModuleLoader__` / `connection.isLoopback` hijack now
    that upstream 0.3.0 natively persists remote owner settings; keep only the
    `crypto.randomUUID` and `AbortSignal.any` polyfills.
  - Raise default `maxRequestBytes` from `160 MiB` to `300 MiB` (`314572800`)
    to match upstream `/api`.
- Update `README.md`, `README.zh.md`, and `docs/compatibility.md` to highlight
  DeepSeek Harness `0.3.0+` native remote capabilities and mature community
  alternatives (`dsh-Go`, `dsh-pocket`, `dsh-mobile-plugin`) alongside the
  maintained self-hosted reverse-proxy focus of `dsh-full-remote`.

## 0.5.0 (2026-10-22)

### Transport performance

- Negotiate Brotli/gzip by strict client weights; honor no-transform, ranges and
  representation validators while preserving SSE/WebSocket streaming.
- Add authenticated per-device encoded static LRU, private browser policy,
  conditional 304, bounded captures and upstream-aware freshness/Age handling.
- Own and bound upstream keep-alive sockets; destroy the pool on proxy shutdown.
- Count real HTTP/WS activity for idle sessions, throttle persistence notices,
  enforce quiet credential leases and close detached upstream WebSockets.
- Pause hidden settings polling and coalesce reconnect/foreground refreshes;
  no write replay, new carrier, absolute-TTL extension or dynamic API cache.

### Added

- **Phone-first Task cockpit.** A minimizable shell entry replaces the automatic
  first-item confirmation sheet on remote/phone browsers. A selectable inbox
  reuses existing approval, question and plan-review flows across sessions;
  a Sessions tab shows official running/unknown state and navigation.
- Phone bottom panel / wider-screen right panel with safe-area padding, 44px
  touch targets, host light/dark tokens, keyboard navigation and long-content
  scrolling. Drafts and in-flight locks survive switching/minimizing within the
  mounted page; they are intentionally not persisted across reloads.
- Existing connection observation, manual reconnect/refresh and foreground
  refresh with single-flight deduplication and bounded busy presentation.
  All state is labelled last-known; connected does not imply synchronized.
- Submission locking and uncertain-outcome messaging, stale-wait fencing, and
  regression coverage for multiple sessions, disposal, hidden forms, offline
  safety, true Cordis/SlotRegistry lifecycle and browser viewport layouts.

### Changed

- Session/pending projections now include title, membership, running facts,
  unread stopped activity and first-list arrival changes. No per-session retain
  is introduced and no completed-success status is inferred.
- Original chat, host authorization and loopback-only proxy controls remain
  unchanged. No new public management route, background push or scoped sharing.

### Benchmark and validation

- Add reproducible baseline-vs-working-source HTTP, React/RPC polling and SSE
  activity benchmarks, with raw results and source/asset SHA-256 identities.
- Against the existing gzip baseline, 15 measured loopback rounds show cold
  entry-resource bodies 415,637 → 415,534 B (−0.025%); cumulative HTTP download
  time 42.08 → 25.61 ms. Forty hot static reads drop 424.68 → 28.15 ms and
  upstream requests 40 → 0, not client traffic → 0.
- Hidden settings RPC calls drop 50 → 0 per simulated minute; 5-second slow
  calls drop 48 → 20 and peak in-flight requests 5 → 2. Visible cadence stays
  unchanged. These are real-component/fake-clock measurements, not battery tests.
- Disclose negative controls: both versions already return bodyless 304s;
  40 cached conditional responses grow HTTP metadata 6,360 → 9,800 B. A
  synthetic uncached JSON workload grows local HTTP time 8.82 → 10.25 ms.
- Full method, sample p95, same-codec controls and limitations are documented
  in [English](docs/performance-benchmark.md) and
  [中文](docs/performance-benchmark.zh.md). No mobile LCP or overall speed claim.
- Local release checks cover 303 server/unit tests and 127 client tests, both
  TypeScript configurations, lint and build. Earlier cockpit acceptance also
  exercised the real Harness 0.2.1-rc.2 boot graph and phone viewport. Server
  coverage is 96.07% lines / 89.93% branches / 93.41% functions; client coverage
  is 87.27% lines / 77.94% branches / 80.49% functions (84.39% statements).

### Upgrade and security

- Keep the Harness 0.2.1-rc.2 integration baseline and existing configuration
  switches. Version 0.5.0 adds a cockpit, not a new chat app, public control
  surface, user/RBAC model, PWA, background push or cross-reload draft storage.
- Static assets previously downloaded into browser-private caches cannot be
  remotely erased on revocation. New network access remains authenticated.

## 0.4.1 (2026-10-17)

### Changed

- **DeepSeek Harness 0.2.1-rc.2 alignment.** `@deepseek-ai/dsh-*` dev
  dependencies move to `0.2.1-rc.2`, `@deepseek-ai/cordis` to `4.0.5` (the peer
  range is now `~4.0.5`) and `@deepseek-ai/schemastery` to `~3.18.5`, matching
  what the official 0.2.1 client packages ship. The CI harness checkout and
  `scripts/bootstrap.mjs` pin `dsh-v0.2.1-rc.2`
  (`687f282e8625c6b8d11ff58211a90524be2e4317`), the release DeepSeek Harness
  Desktop 0.2.1 bundles.
- **No source-level port was required.** The 0.2.1 client contract is additive
  for everything this plugin consumes: `settings.section` / `shell.overlay`
  kept their shapes, the session and pending-interaction APIs the overlay reads
  are unchanged, and `@deepseek-ai/dsh-client-ui-renderer` dropped only its
  internal `./invariant` entry point, which this plugin never imported.

### Added

- **Settings section rebuilt around cards.** Each control block is now one card
  with an icon, title and one-line description instead of a flat run of
  headings, so a full-height settings page can be scanned card by card.
  - The status hero gained a fact strip (published endpoint, local TLS,
    approval mode, connected device count) that answers "is it up, where, and
    how open" without scrolling.
  - Self-check results render as a ✓/! checklist; warnings stay in the
    foreground instead of blending into an equally weighted paragraph run.
  - The tunnel target and the recommended-setup guide became their own cards,
    so the publish-address card now ends where the address form ends.
  - Connected devices render as avatar cards; a pending device gets an amber
    border and its approve/reject actions, and renaming expands to a full-width
    field under the row rather than squeezing the action column.
  - Audit events fold their raw JSON behind a disclosure instead of printing it
    under every row.
  - Section icons come from a new `SectionIcon` fill set in the same
    `currentColor` / even-odd language as `ReverseProxyIcon`; every colour still
    resolves through `--dsw-alias-*` tokens, so light and dark both follow the
    host theme.

### Fixed

- `docs/screenshots/preview-mobile.png` was a stale capture of an unrelated
  directory-picker dialog and is removed; both READMEs point at
  `preview-mobile-panel.png`, which the screenshot script actually regenerates.
- The mobile screenshot capture is capped at 1280 CSS pixels tall, so the phone
  panel stays an openable image instead of a 9000-pixel strip.

### Verification

- `pnpm run lint`, `pnpm run typecheck`, `pnpm run test` (233 unit + 63 client
  tests) and `pnpm run screenshots` all pass against the 0.2.1-rc.2 dev
  dependencies.

## 0.4.0 (2026-10-11, unreleased — first published together with 0.4.1)

### Changed

- **DeepSeek Harness 0.2 compatibility (breaking)**: the plugin now targets the
  0.2 client services and the `uiSession` pending-interaction registry; 0.1.x
  is no longer supported.
  - `@deepseek-ai/dsh-client-runtime` is removed in 0.2. Type imports move to
    `@deepseek-ai/cordis` (`Context`), `@deepseek-ai/dsh-api-session-controller`
    (`ISessions`), `@deepseek-ai/dsh-client-ui-session` (`UiSession`,
    `SessionStatusSnapshot`, `SessionPendingInteraction`),
    `@deepseek-ai/dsh-client-ui-approval` (`PendingApproval`),
    `@deepseek-ai/dsh-client-ui-user-questions` (`PendingQuestion`) and
    `@deepseek-ai/dsh-client-ui-workspace` (`UiWorkspace`).
  - The remote interaction overlay reads `uiSession.sessionStatus` and answers
    the published `PendingApproval`/`PendingQuestion` objects (`answer`,
    `dismiss`) instead of instantiating every Session and posting receipts to
    `session.pending`. The old `ready`/`hint:` split is gone because 0.2
    publishes only answerable interactions (one highest-precedence request per
    Session). “Open session” now calls `ctx.uiWorkspace.openSession()`.
  - `dsh.client.inject` lists the 0.2 client packages the plugin depends on;
    peer dependencies shrink to `@deepseek-ai/cordis ~4.0.4`, the official 0.2
    convention for client plugins.
  - `@deepseek-ai/schemastery` moves to `~3.18.4` (what official 0.2 packages
    use). Installing 3.18.1 and 3.18.4 side by side made every Config field
    `string | Volatile<string> | …` and failed typecheck.
  - `@deepseek-ai/dsh-invariants` and the obsolete client `settingsScope`
    fallback are removed. Remote settings persistence still rides the
    index-tap pin of `connection.isLoopback`, which 0.2's `ui-settings` reads
    through `ctx.remote.$host.isLoopback` (`host` vs `memory` persistence).
- Release artifacts and docs target v0.4.0.

### Verification

- `pnpm run check` (lint, typecheck, 233 unit tests, 63 client tests, build)
  and `pnpm run test:composition` pass.
- Real `dsh web` smoke on Harness **0.2.0-rc.2** (npm `latest`, the version
  shipped by DeepSeek Harness Desktop): the profile accepts the plugin with no
  peer-compatibility skip, its client factory appears in the `/plugins/??…`
  boot graph, the browser shows zero page errors, `__DSH_FULL_REMOTE_TRUSTED__`
  is set by the index tap, and Settings renders the Reverse proxy section.

## 0.3.12 (2026-09-16)

### Fixed

- The proxy now starts when DeepSeek Harness Desktop runs its embedded Web
  backend with `--skip-auth` / `DSH_SKIP_AUTH=1` (#31). In this explicit mode
  Harness returns the launch URL as a successful index response without
  minting a browser-session cookie; the plugin no longer misreports that as
  `backend-auth-failed`. Its own access-token and per-device session gate is
  unchanged.

### Added

- Regression coverage proves that a cookie-free 2xx launch response is
  accepted only when backend authentication is explicitly disabled; the same
  response still fails closed in normal authenticated mode.

## 0.3.11 (2026-09-09)

### Fixed

- Restore English in the plugin settings when the optional Harness locale
  service is absent (#30). The fallback now follows the browser language
  instead of always using Chinese; non-Chinese languages fall back to English.

- Weekly upstream canary now checks out the actual Harness default branch
  instead of hard-coding `main` (upstream uses `master`).

### Added

- An Auto / English / 中文 language selector in the settings panel. Explicit
  choices override the host locale, persist per browser/origin, and synchronize
  across tabs and remote confirmation overlays without resetting form drafts
  or restarting control polling. Blocked browser storage remains usable.
- Regression coverage for browser and host locale selection, persistence,
  cross-tab updates, blocked storage, and live panel switching, plus a Chromium
  switch-and-reload smoke check.

## 0.3.10 (2026-09-06)

### Fixed

- Manual `/compact` and other host commands no longer 502 through the proxy
  on DeepSeek Harness 0.1.0/0.1.1 (#25). Those releases have no dedicated
  command route: the composer sends the command line as an ordinary
  `POST /api/session.prompt` whose single text part starts with `/`, and the
  backend answers only after the command handler settles — so the request
  hit the default 15s first-byte window and the proxy reported `502 bad
  gateway` while direct `127.0.0.1` access worked. The proxy now sniffs the
  bounded prompt body and applies `commandTimeoutMs` (default 5 minutes) to
  command-shaped prompts on both wire generations
  (`/api/session.prompt` and `/api/session/prompt`); ordinary prompts keep
  the short hung-backend window, and the `/api/commands/execute` path
  (Harness 0.1.2) is unchanged.

## 0.3.9 (2026-08-27)

Findings from a full plugin audit, addressed.

### Fixed

- Remote Web access now works with DeepSeek Harness 0.1.2's browser-session
  authentication. At proxy start, the plugin exchanges the Harness process
  launch token through the local `connection.authenticatedUrl()` surface and
  forwards the resulting internal cookie on HTTP, SSE, and WebSocket traffic;
  the public device-session gate remains unchanged.

- Token rotation that fails to persist the new state no longer leaves a
  silent stop: the old token and device list are rolled back in memory and
  the status now reports the dedicated `rotate-save-failed` reason. The
  control panel maps it to an actionable message (the durable-state fence
  refuses an automatic restart while the state file is unwritable).
- Oversized request bodies now answer with their error response instead of
  a bare connection reset: the proxy drains the remainder of an oversized
  chunked upload before tearing down, so remote clients receive the `413`;
  the login/JSON body reader discards overflow the same way so its
  400 still reaches the client.
- Plugin shutdown flushes the audit queue, so events recorded during
  teardown (tunnel.stop, …) can no longer be lost when the process exits.

### Changed

- Verified against DeepSeek Harness **0.1.2-rc.1**
  (`a66e4702047846cdaa10c66c9d3df3951f5ea70d`). The 0.1.1 compatibility path
  remains available when the older Connection service has no browser-auth
  exchange method.

- The settings panel shows a persistent warning while the quick tunnel is
  online and approval mode is off: quick tunnels are publicly reachable,
  and any new device holding the token gets in unless `approvalMode` is
  enabled. Both READMEs gained a public-exposure checklist.
- Self-check copy now states what it actually verifies — that the plugin
  opened the local-privilege channel for remote browsers — instead of
  implying "fence OK means safe".
- Tunnel asset lookup goes through an injectable table (`assets` option),
  defaulting to the pinned releases; useful for tests and private mirrors.

### Added

- Regression tests: readable 413 on oversized chunked uploads, rollback +
  reason visibility for failed rotations, audit `flush()` ordering,
  cloudflared download failure modes (non-200 / network / abort /
  oversized content-length) plus the first successful install writing a
  verified binary and digest sidecar, runtime + route self-check against a
  live and a refusing backend, QR boundary payloads, and approval-mode
  warning rendering in both locales.

## 0.3.8 (2026-08-24)

### Fixed

- Manual `/compact` and other long-running host commands are no longer
  interrupted by the default 15s upstream first-byte timeout. `command.execute`
  POSTs use the new `commandTimeoutMs` (default 5 minutes) before the proxy
  reports a 502, matching Harness's documented command transport semantics.

### Changed

- Verified against DeepSeek Harness **0.1.1-rc.2**
  (`b150a551b8d465e31e418e1b2eaf5e79bbb7d28e`) in addition to 0.1.1-rc.1.
  npm dist-tags `latest` and `next` both publish that version.

## 0.3.7 (2026-08-21)

### Changed

- Verified against DeepSeek Harness **0.1.1-rc.1** (`528c682e061696f5a160f363f236ecbf53cbd006`).
  npm dist-tags `latest` and `next` both publish that version. Client
  typecheck pins `@deepseek-ai/dsh-client-runtime` / `-ui-slots`
  `0.1.1-rc.1`; the peer range remains `>=0.1.0-rc.5 <0.2`.
- Default `maxRequestBytes` is **160 MiB**, matching the Harness `/api`
  bridge sized for a 100 MiB aggregate image payload after base64. The
  previous 16 MiB default 413'd remote `session.prompt` bodies used by
  `deepseek-v4-flash-vision-exp` paste/drop before Harness saw them.
- Default `requestTimeoutMs` is **5 minutes** so a phone tunnel can finish
  sending that body. `upstreamTimeoutMs` is a TCP-connect deadline and, for
  POST/PUT/etc., a first-response-byte deadline after the client finishes
  sending. Slow uploads after connect are not killed; hung backends still
  502. GET/HEAD (SSE) do not use the post-body wait.
- Remote `ask_user_question` custom answers use a wrapping textarea;
  `Shift+Enter` inserts a newline and Enter still continues, matching
  Harness 0.1.1-rc.1.
- CI/dev installs exclude `@deepseek-ai/dsh-*` from pnpm
  `minimumReleaseAge` so same-day `0.1.1-rc.1` pins resolve.

## 0.3.6 (2026-08-21)

### Fixed

- Remote Settings → Models no longer fails with
  `加载提供方目录失败: settings are unavailable in this browser` on
  DeepSeek Harness 0.1.0-rc.8. That release's HTML queue facade
  `create()` replaces `__ModuleLoader__.load`; the page bootstrap now
  traps that assignment (and re-traps after `create()`) so
  `connection.isLoopback` is still pinned before official settings bind
  (#13).

### Changed

- CI real-boot smoke and contributor bootstrap pin DeepSeek Harness
  `0.1.0-rc.8` (`141eb6fef83422698aef7a981029e843e8161534`). Client peer
  range remains `>=0.1.0-rc.5 <0.2`.

## 0.3.5 (2026-08-20)

### Added

- HTTP gzip for compressible proxied responses when the client sends
  `Accept-Encoding: gzip`. SSE, WebSocket upgrades, fonts, already-encoded
  bodies, plugin gate pages, and responses under 1 KB are skipped. Measured
  through the proxy (gzip level 6, `@deepseek-ai/dsh-web-frontend@0.1.0-rc.6`
  dist, `tests/compress-matrix.test.ts`): first-load shell
  (`index.html` + hashed index/vendor JS/CSS) **1 285 699 → 350 802 bytes
  (−72.7%)**; `vendor-*.js` 744 872 → 180 729 (−75.7%); all 89 dist files
  −63.1% because fonts are left uncompressed. A repeated-padding JSON
  fixture can gzip −96%+; that is not a product number, and issue #11's
  "95%+" is not a general result. WebSocket event streams are unchanged.
  Disable with `compressResponses: false`. Full contract:
  [`docs/http-gzip.md`](./docs/http-gzip.md)
  ([中文](./docs/http-gzip.zh.md)).
- `Cache-Control: public, max-age=31536000, immutable` on successful hashed
  `/assets/*` responses that have no upstream cache header. `index.html` and
  `/api` are never cached. Node tests assert the header contract; they cannot
  measure a browser cache hit. Disable with `cacheHashedAssets: false`.

### Documentation

- HTTP gzip / hashed-asset cache contract, measured first-load sizes, and
  the cases that are intentionally not compressed:
  [`docs/http-gzip.md`](./docs/http-gzip.md)
  ([中文](./docs/http-gzip.zh.md)).

### Fixed

- Installing alongside `deepseek-harness-auth` no longer fails boot with
  `duplicate loader entry id: directory-picker-browse`. This bundle still
  disables the adaptive picker, but it no longer inserts the official browse
  rows; it creates them at runtime only when those ids are absent from the
  whole loader tree, including nested Include subtrees (#12).

## 0.3.4 (2026-08-18)

### Security and reliability

- CI now typechecks against the published Harness client contracts instead of
  a handwritten compatibility shim.
- Durable state mutations fail closed and roll back in-memory changes when a
  state write fails; revoking a device also closes its active HTTP, SSE, and
  WebSocket streams.
- Login admission is reserved before body parsing, approval mode never evicts
  an active device, and dynamic hop-by-hop headers are stripped.
- CIDR parsing, cookie/config bounds, tunnel download limits, cache digests,
  and audit paths are validated more strictly.
- Release smoke installs the packed tarball and CI covers Node 22 and 24.
- CI actions are SHA-pinned; checks run on Ubuntu, macOS, and Windows, with
  Node and client coverage thresholds, a Chromium browser smoke, and an
  effective-composition collision check.
- The proxy now has an explicit delayed-event SSE regression test. The
  directory-picker patch defaults to remote-safe browse mode and supports an
  explicit native-picker opt-out without duplicate providers.
- Screenshot gallery files are no longer shipped in the npm tarball; README
  images use the repository-hosted copies instead.

### Documentation

- Quick Start now leads with the one-click tunnel and documents the separate
  `trustCloudflareConnectingIp` opt-in.

## 0.3.2 (2026-08-18)

### Added

- Remote confirmation sheet: on a phone or any non-loopback browser,
  pending tool approvals, `ask_user_question` option lists, and plan
  reviews render as a `shell.overlay` bottom sheet so they can be
  answered without being stuck on the host conversation composer.
  README gallery includes live phone-drawer and remote-desktop-card
  shots.

### Changed

- Standing token reads now default to disabled (`allowTokenRead: false`);
  deployments that need local token re-reads must opt in explicitly.
- Production dependency auditing is available through `pnpm run audit:prod`.
- The npm package excludes embedded source maps while retaining the built
  runtime, declarations, documentation, and screenshot gallery.

### Fixed

- Partial TLS and malformed CIDR configuration now fails closed during
  plugin activation instead of being silently widened or partially applied.
- Forwarded client identity is trusted only from an eligible loopback edge;
  Cloudflare headers require explicit opt-in and tunnel forwarding is trusted
  only after the tunnel is online.
- Active session requests refresh idle expiry, while clock injection keeps
  expiry behavior deterministic in tests.
- Control-route authentication is exercised over a real HTTP listener, and
  the real Harness smoke flow now explicitly opts in to token reads only in
  its isolated test home.

## 0.3.1 (2026-08-18)

### Added

- One-click Cloudflare quick tunnel (Settings → Reverse proxy): resolves a
  cloudflared binary via `cloudflaredPath` → PATH → a pinned,
  SHA256-verified download cache (release `2026.8.2`; darwin tgz, linux
  bare binaries, windows exe), then runs `cloudflared tunnel --url` in
  front of the proxy listener. The token gate, approval, CIDR allowlist
  and audit all keep applying. Quick-tunnel URLs are random per start, so
  the tunnel is a session-scoped opt-in — it is never persisted or
  auto-restored.
- While the tunnel is active, forwarding-header trust
  (`trustForwardedFor` / `trustForwardedProto`) is enabled dynamically
  so tunnel users keep per-client IPs in rate limiting, CIDR and audit;
  it reverts the moment the tunnel stops. The proxy still only trusts
  forwarding headers from loopback peers.
- Tunnel-aware invite fallback: `publicBase ?? tunnel URL ?? local
  target` — open the tunnel, generate the QR, scan on the phone.
- Local TLS and the quick tunnel are mutually exclusive
  (`tls-unsupported`); tunnel start/stop/error events are audited; the
  tunnel process is torn down on stop, listen-address change and dispose.
- Invite retry grace: after a successful invite consume, the same code is
  accepted again only from the same remote IP within 60 seconds, so a flaky
  tunnel that drops the login redirect cannot deadlock the phone into the
  token form. The retry reuses the original device session (it does not
  mint a second one). Any other reuse stays rejected and the audit keeps
  the `via=invite` trail.
- Invite failure copy now tells the user they may already be signed in and
  to open the home page directly, instead of silently degrading to the
  token form.
- Opt-in device home page at `/_dsh_reverse_proxy/home`: session facts
  (device label, login IP/time, expiry estimate, security posture),
  self-rename and self-logout (`POST /_dsh_reverse_proxy/logout`
  revokes only the signed-in device and clears its cookie; audited as
  `session.logout`). Login still lands on `/` by default — the home
  page is reachable from a secondary button on the login form or a
  direct visit.

### Changed

- Control-surface HTTP dispatch is a route table with a single auth gate,
  so a new route cannot ship without the loopback Origin / control-header
  check. Host classification (`isLoopbackHost` / `isWildcardHost`) is
  shared by the host, the settings page, and the settings-persistence wrap.
- Control-surface JSON bodies: malformed JSON is still `400
  invalid-request`; unexpected handler throws become `500 action-failed`
  instead of being reported as a client error.
- Device rename on the settings page uses an inline field (Save / Cancel),
  not `window.prompt`.
- Self-check always reports whether standing token reads are on or off.
- `RuntimeStatus` no longer carries a constant `authenticated: true` field.
- The npm tarball now ships `docs/screenshots/*` so the README gallery
  renders on npm, not only on GitHub.

### Fixed

- Wait-page poll script embeds the status URL and copy via JSON (JavaScript
  context), not HTML escaping.
- Wait-status responses serialize `session.status` with `JSON.stringify`.
- Settings page loopback/wildcard checks now follow the same 127/8 and
  IPv4-mapped rules as the host (e.g. `127.0.0.2` is loopback).
- Invite retry no longer creates a second device; kicking the device
  during the grace window cannot be undone by re-POSTing the invite.
- README / npm screenshot gallery recaptured against the current settings
  page (listen address first, recommended-usage guide, one-click tunnel,
  token-read self-check, inline device rename) plus the login secondary
  button, device home, and approval wait page.

## 0.3.0 (2026-08-17)

### Added

- Device sessions now record the remote IP at login and the most recent
  validated request IP (`createdIp` / `lastSeenIp`), shown in the settings
  panel device list as "Source IP". Records persisted before this change
  keep working and simply have no IP fields.
- The audit log rotates past 8 MB, keeping one previous generation as
  `<auditFile>.1`, so the append-only JSONL can no longer grow without
  bound. Writes are serialized through a queue so concurrent events cannot
  interleave a rotation.

### Changed

- Invites can only be generated while the proxy is running: the control
  route answers `409 not-running` and the panel disables the generate
  button with an explanatory hint. A QR for a stopped proxy could only
  produce a connection-refused (or a literal `:0` URL with an
  auto-assigned port).
- `trustForwardedFor`: forwarded values are only trusted when they are
  literal, non-loopback IPs. A client-injected `CF-Connecting-IP` on a
  non-Cloudflare edge (ngrok/frp/SSH) can no longer impersonate loopback to
  bypass the CIDR allowlist or evade per-IP rate limiting.

### Fixed

- Audit viewer: the result limit now applies after the event filter, not
  before — filtered queries no longer miss matching events that sit just
  beyond the last N raw lines.
- Control actions (start/stop/rotate) answer `500 action-failed` instead
  of hanging the panel when the underlying operation rejects (e.g. a
  close-timeout during stop).
- Login cookie: omitting `sessionMaxAgeSeconds` in a direct `listenProxy`
  call no longer emits an invalid `Max-Age=undefined` attribute.
- Control routes now accept every 127/8 loopback alias (e.g. `127.0.0.2`),
  not just `127.0.0.1` / `::1`.
- Invite bases with a non-http(s) scheme are rejected with `invalid-base`.
- The upstream connect timer is disarmed on the body-overflow path instead
  of firing a second destroy up to `upstreamTimeoutMs` later.
- Concurrent first state loads share one read instead of racing two token
  generations and two state-file writes.
- Audit export: the object URL is revoked after a short delay so the
  download is not cancelled in some browsers (Firefox).
- Audit viewer: an empty limit input now means the default (50), not 1.

### Documentation

- Upgrade path: use `dsh plugin --profile web update --latest dsh-full-remote`.
  A bare `update` stays on an exact pin (`add …@0.2.4`).

## 0.2.5 (2026-08-16)

### Added

- Config `trustForwardedFor`: when enabled and the direct peer is loopback,
  the proxy uses `CF-Connecting-IP` when present, otherwise the rightmost
  `X-Forwarded-For` value, as the remote client IP for CIDR allowlist,
  login rate limiting, audit and logs. This lets a local tunnel
  (cloudflared/ngrok/frp/SSH) distinguish real remote clients instead of
  treating them all as `127.0.0.1`. Keep disabled for LAN direct access.
- Config `requestTimeoutMs` (default 120s) to control the complete request
  timeout; the effective proxy request timeout is always at least
  `headersTimeoutMs`.
- The reverse-proxy self-check now reports whether `trustForwardedFor` is
  active, so operators can see the tunnel IP behavior from the panel.
- In-panel audit log viewer: Settings → Reverse proxy can load the most
  recent JSONL audit events through a loopback-only control route. The
  viewer supports an event-name filter, a bounded result limit, and JSON
  export/download.
- WebSocket upgrades now emit audit events for auth denials, successful
  opens, and non-101 rejections (`access.denied`, `ws.open`, `ws.reject`).
- WebSocket upgrade rate limiting: config `upgradeMaxAttempts` and
  `upgradeLockoutSeconds` lock out a remote IP after repeated failed
  upgrade attempts.

### Fixed

- Index-tap bootstrap no longer assigns `ctx.provide` (GitHub #9). Cordis 4
  Context is a Proxy; replacing that mixin registered later plugins onto
  the connection fiber and broke `ctx.<ownService>` reads such as Better
  Sidebar. After the official connection `apply()` returns, pin
  `isLoopback` on the handle via `ctx.get('connection', false)`.
  `__DSH_FULL_REMOTE_TRUSTED__` is set only after the `__ModuleLoader__`
  wrap succeeds; export-wrap failure now sets `BOOTSTRAP_FAILED`.
- Add an end-to-end TLS proxy test with a self-signed fixture certificate.
- Audit log reads now use a bounded tail window instead of loading the whole
  JSONL file into memory.
- Prevent `ERR_OUT_OF_RANGE` when `headersTimeoutMs` exceeds the default
  request timeout: `requestTimeoutMs` is now configurable and the effective
  request timeout is at least `headersTimeoutMs`.
- `trustForwardedFor` now prefers `CF-Connecting-IP` and otherwise uses the
  rightmost `X-Forwarded-For` value, reducing client-side spoofing of CIDR /
  rate-limit / audit inputs.
- Add IPv6 CIDR parse and match tests.
- Drain upstream responses in the WebSocket non-101 fallback and destroy the
  downstream response when an upstream response stream errors.
- Remove legacy `?token=` prefill from the login page so tokens are not
  placed into browser history.
- Remove the stale `dsh-reverse-proxy-0.1.0.tgz` artifact from the repo root.
- Document the tunnel IP limitation and the new opt-in in both READMEs.

## 0.2.4 (2026-08-16)

### Changed

- Login and wait pages: product kicker and slightly clearer card chrome.

### Documentation

- README: the copyable tunnel target (and extra reachable URLs) is what a
  remote client opens; binding `0.0.0.0` is not a URL.
- Phone invite: Origin must be reachable from the scanning device. Encoding
  `127.0.0.1` makes a phone hit its own loopback.
- Screenshot gallery recaptured; README notes pairing with a mobile-layout
  plugin such as dsh-web-mobile.

## 0.2.3 (2026-08-16)

### Added

- **Fence self-check** in Settings → Reverse proxy: probes
  `settings.describe` against the backend with the same Host/Origin rewrite
  the proxy uses, and reports client trust-bootstrap status.
- **Phone invite**: one-time invite login URL
  (`/_dsh_reverse_proxy/login?invite=…`) with QR (via `uqr`) and one-click
  auto-submit on the login page.
- **Structured audit log** (JSONL beside the state file; default on): login,
  approve/revoke/rename, rotate, token reveal, start/stop.
- **CIDR allowlist** (`allowedCidrs`), **session idle timeout**
  (`sessionIdleSeconds`), and **device rename**.
- **Optional local TLS** (`tlsCertFile` / `tlsKeyFile`) for LAN plaintext
  mitigation; Cookie `Secure` when TLS or `x-forwarded-proto: https`.
- Config `allowTokenRead` to disable standing `GET /token` (token only from
  rotate).
- Persist now **rehydrates sessions** across restarts.

### Changed

- Split control-plane **read/write gates** so status/session polls no longer
  queue behind a slow bind.
- Forwarded requests normalize `sec-fetch-site` to `same-origin`.
- ModuleLoader trust wrap **warns on failure** instead of failing silently.
- Phone invite URLs use single-use `?invite=` codes (15 min TTL); the
  standing access token is no longer embedded in QR / invite links.
- Host sources migrated from `.js` to `.ts`; `noImplicitAny` is now
  enabled and all host parameters are annotated. Unit tests still run as
  plain JS through `node --experimental-strip-types`.

### Fixed

- Strip hop-by-hop headers from upstream responses; reject non-loopback
  `backendHost`; expire pending wait-page sessions; serialize state saves
  through the write gate; drain unauthenticated bodies; default
  `requestTimeout` 120s; require control header for status/sessions reads.
- Do not trust client `X-Forwarded-Proto` unless `trustForwardedProto: true`.
- Warn on invalid `allowedCidrs` entries.
- Panel: reject empty listen port; honor `{ ok: false }` on device actions;
  map `tls-failed` / `token-read-disabled`; per-action busy labels; show
  reachables + self-check tls/audit; unmount-safe async updates.
- Invite login CSP allows auto-submit; `Referrer-Policy: no-referrer`;
  strip `Referer` before upstream; drain lockout/early login bodies;
  sanitize WebSocket upgrade headers (drop `Set-Cookie`); equal login
  delay on success/failure; regenerate short tokens without hydrating
  stale sessions; `close()` only succeeds when the listener is gone.
- Panel: clear invite QR on rotate/listen change; rotate toast when
  restart fails; sessions epoch to avoid poll races; loading status;
  `invalid-base` toast; listen description; safer QR SVG gate.
- Only clear `bound` after `close()` succeeds; scale session touch
  throttle for short idle windows; mark pending revoke as `rejected`
  so the wait page shows the rejection copy.

### Refactoring

- `src/index.ts`: the control-action dispatch map is built once per
  runtime instead of once per request.

### Documentation

- README screenshot gallery recaptured against the 0.2.3 panel; new
  phone-invite QR and fence self-check shots (`docs/rp-demo-*.png`), both
  READMEs updated.

## 0.2.2 (2026-08-16)

### Documentation

- README screenshot gallery recaptured against Settings → Reverse proxy
  (status, listen-address warning, token reveal) plus a phone shot of the
  in-app workspace directory browser. Login-gate shots retaken on 390×844
  and a desktop viewport.

## 0.2.1 (2026-08-15)

### Added

- Reverse-proxy controls now live on the official Settings left nav
  (`settings.section`, order 30), matching the Models / Plugins page
  rhythm. The sidebar footer action, overlay dialog, and DOM-guessed
  layout promotion are gone.

### Fixed

- **Rotate token no longer freezes the control surface.** The HTTP handler
  wrapped `rotateToken` in the serial gate twice; the inner wait deadlocked
  the same gate. `proxy.close()` also has a 2s grace so a lingering SSE
  cannot pin rotate/stop forever.
- Official settings edits persist on a tunnel hostname. The index tap
  declares `__DSH_FULL_REMOTE_TRUSTED__` and wraps `__ModuleLoader__` so
  `connection.isLoopback` is true before official plugins bind. A late
  `settingsScope.bind` wrap cannot rewrite scopes that already chose
  memory persistence.
- **Add workspace works on a phone.** The bundle patch disables
  `directory-picker-auto` (native chooser on the host display) and mounts
  the in-app browse backend + UI pair.
- Opening **Settings → Reverse proxy** from a tunnel hostname maps the
  proxy's plain-text `403` to the "use the local 127.0.0.1 window" toast
  instead of a locale-stuck HTTP blurb.
- Clicking **启动代理** when the listen port is occupied (or would loop
  onto the backend) now surfaces the failure in the panel. `GET /status`
  keeps the last start `reason` until the listen address changes or a
  later start succeeds.

### Changed

- Settings page uses a two-node bridge glyph (local solid, remote
  hollow) instead of the diamond-and-cross that collided with other
  panel icons. Status, start/stop, listen, token, and devices are
  grouped like the official Plugins page; the primary action sits in
  the status card instead of at the bottom.
- Control panel toasts for start/stop/listen outcomes. Bind failures,
  self-loop refusals, disposed plugins, and forbidden remote control each
  get a dedicated message with the next step, instead of a silent 200 or
  a raw `reason` code.
- Client graph inject no longer lists `ui-layout` / `ui-sidebar`; the
  page waits on `slots` from `@deepseek-ai/dsh-client-ui-slots`.

### Documentation

- README install sections now say how to upgrade:
  `dsh plugin --profile web update dsh-full-remote`, then restart.
  Profiles do not auto-update on boot.
- Known Limitations cover settings persistence, the browse-picker pin,
  and the harness-default gear icon on the Settings left nav.

## 0.2.0 (2026-08-15)

### Changed

- npm package and GitHub repository renamed to `dsh-full-remote`. Plugin
  id, cookie name, control prefix, forwarding headers, polyfill marker,
  and state file name are frozen so existing sessions keep working.
- README lead is now the Host/Origin rewrite story, scoped to **server-side
  API completeness**, with the client `isLoopback` boundary written down.
- Install is a single command: `dsh plugin --profile web add dsh-full-remote`.
- `GET /token` requires the same control header and loopback Origin as
  mutations.

### Fixed

- Host/Origin rewrite always uses `127.0.0.1`, decoupled from `backendHost`.
  A `backendHost: 0.0.0.0` can no longer 403 every `/api` call.
- Wildcard listen (`0.0.0.0` / `::`) reports a reachable tunnel target
  instead of an unconnectable bind address; IPv6 authorities are bracketed.
- Self-loop detection treats wildcard listen as covering the backend.
- Wildcard `backendHost` is rejected at plugin load.

### Added

- Panel copy for bind-vs-reachable, plus a "how to choose a listen address"
  section in both READMEs.
- `AbortSignal.any` polyfill next to the existing `randomUUID` shim.
- Console warning when sidebar-foot layout detection falls back to the
  native inline button.

### Documentation

- Proxy healthz path documented as `/_dsh_reverse_proxy/healthz` (the
  public control prefix is never forwarded).
- Overlay mask `aria-label` follows the active locale.
- Mobile-profile docs no longer imply a blank profile is enough; the
  second process still needs a Web UI.

## 0.1.0 (2026-08-15)

### Documentation

- Standard open-source project docs: bilingual READMEs with cross-links and
  badge strip, CONTRIBUTING, SECURITY, issue/PR templates, EditorConfig and
  gitattributes.
- Feature-indexed screenshot gallery (sidebar entry, control panel, runtime
  listen address with warning, token reveal, desktop and mobile login gate).

### Added

- Authenticated reverse proxy for HTTP, SSE, and WebSocket traffic with a
  192-bit access token and derived HttpOnly session cookies.
- Per-device sessions: each login mints an independent device credential
  (hash at rest, never the raw secret); the control panel lists devices and
  can kick any one instantly. Sessions are persisted, capped
  (`maxSessions`), and expire after `sessionMaxAgeSeconds` without activity.
- First-visit approval mode (`approvalMode`): new devices wait on a polling
  page until the local panel approves or rejects them.
- Sidebar entry and control panel: start/stop, status, one-click target copy,
  token reveal and rotation.
- Runtime listen-address UI (IP/port) with persistence and automatic rollback
  to the previous address when a bind fails.
- Hardening knobs in Config: `maxRequestBytes`, `upstreamTimeoutMs`,
  `sessionMaxAgeSeconds`, `maxHeaderSizeBytes`, `headersTimeoutMs`,
  `keepAliveTimeoutMs`, `loginDelayMs`, `loginMaxAttempts`,
  `loginLockoutSeconds`.
- Optional per-request debug logging (`logRequests`).
- Guarded `crypto.randomUUID` polyfill injected into the Web index so remote
  browsers on plain-HTTP (insecure) origins can still attach files; the
  sidebar panel copies the tunnel target and token through the legacy
  clipboard path when the async Clipboard API is unavailable.
- Bilingual README (English / 中文).
- Bilingual control panel: the client UI follows the DeepSeek Harness locale service when
  present (zh/en, optional dependency with zh fallback) and the login gate
  follows the browser's Accept-Language.
- Self-loop protection: starting is refused when the backend address equals
  the listen address.
- Idempotent proxy `close()` (safe for runtime rollback races).

### Security

- Stream-level request body limit (chunked uploads cannot bypass it).
- Spoofable forwarding and hop-by-hop headers stripped; the proxy's own
  session cookie never reaches the backend; upstream `set-cookie` stripped.
- Per-remote-IP login rate limiting (`429` lockout after
  `loginMaxAttempts` failures, `Retry-After` header, bounded in-memory
  buckets) on top of the fixed per-attempt delay.
- Control routes restricted to loopback with a control header and loopback
  Origin check; control paths never forwarded through the public proxy.

### Refactoring

- Host modules split by responsibility: `http-util.js` (shared path/body/response
  plumbing), `pages.js` (all user-facing copy as zh/en tokens + page templates),
  `sessions.js` (device-session store). Removed duplicated `pathnameOf`,
  bounded-body readers, `safeEqual`, and page CSS; every source file now
  carries a module-level JSDoc contract. Client panel extracted
  `DevicesSection` from the overlay.

### Tooling

- ESLint flat config wired into `check` / `check:ci`.
- Fixed CI on GitHub: the CodeQL job now provisions pnpm explicitly, and the
  smoke job builds the harness checkout (`pnpm run build`) before booting —
  a fresh checkout otherwise fails with MissingClientBundleError / "frontend
  dist not built".
- Host entry ships TypeScript declarations (`lib/index.d.ts` via tsdown
  `dts`), and the tarball now includes CONTRIBUTING.md.
- Community-standard install verified end to end: dependencies install from
  npm (no sibling-checkout requirement), self-contained `prepare`, and the
  tarball / directory / git `dsh plugin add` routes are documented and tested.
- CI: `check:ci` (self-contained declarations) plus a real-boot smoke job
  that installs the bundle via `dsh plugin add` and exercises the control
  surface, login gate, rate limiter, and index polyfill against a live
  harness composition (`scripts/smoke.mjs`).
- Dependabot (npm + GitHub Actions) and CodeQL workflows; npm publish
  workflow with provenance (`docs/publishing.md` covers the strategy).
- GitHub metadata checklist (`docs/github-metadata.md`).

### Tests

- Unit and integration tests via `node:test` (security, persistence, header
  forwarding, authenticated proxying, chunked limit, WebSocket upgrade and
  FIN propagation on close, login rate limiting, control surface, Cordis
  lifecycle, self-loop refusal, index fixture snapshot) and `vitest` +
  Testing Library for the client UI (sidebar promotion, clipboard fallback,
  i18n dictionaries).
