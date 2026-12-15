/**
 * Proxy transport defaults aligned with DeepSeek Harness Web `/api`.
 *
 * The reverse proxy sits in front of the connection bridge, which buffers
 * each RPC body in memory. Harness 0.3.0 sizes that cap for the default 200 MiB
 * aggregate image limit after base64 expansion plus envelope headroom
 * (`DEFAULT_MAX_REQUEST_BODY_BYTES` = 300 MiB in
 * `@deepseek-ai/dsh-client-connection`). A tighter plugin cap 413s remote
 * `session.prompt` bodies that carry images before Harness ever sees them.
 */

/** Match the Harness `/api` bridge default (300 MiB). */
export const DEFAULT_MAX_REQUEST_BYTES = 300 * 1024 * 1024

/**
 * Time for a remote client to finish sending headers plus body.
 * Node 18+ uses five minutes; vision RPCs over a phone tunnel need that
 * window more than the previous 120 s default.
 */
export const DEFAULT_REQUEST_TIMEOUT_MS = 300_000

/** TCP connect, and first POST byte after the client finishes sending. */
export const DEFAULT_UPSTREAM_TIMEOUT_MS = 15_000

/**
 * First-byte wait for host command POSTs such as `/api/commands/execute`.
 * Harness command handlers (for example `/compact`) may legitimately run
 * longer than the transport health deadline before the first response byte;
 * this is intentionally longer than `upstreamTimeoutMs`.
 */
export const DEFAULT_COMMAND_TIMEOUT_MS = 300_000

/** Time for a client to finish sending the request head. */
export const DEFAULT_HEADERS_TIMEOUT_MS = 15_000
