# XHTTP transport

[All Hiddify features](../index.md){ .hi-back }

XHTTP is Xray's HTTP transport. It carries a proxy connection as ordinary HTTP requests and
responses: one long download response, and the upload either as many small requests or as one
streaming request. In this fork it is a V2Ray transport, so you set it in the `transport` block of
a VLESS, VMess or Trojan inbound or outbound with `"type": "xhttp"`.

## Why use it

- It works through CDNs and reverse proxies (nginx, Caddy) that pass plain HTTP but break
  WebSocket or gRPC.
- It connects to Xray servers that use XHTTP, so you can use the same server for Xray and
  Hiddify clients.
- It can split upload and download across different addresses or CDNs (`download`).

## How it gets past filtering

To a filter, XHTTP looks like a browser talking to a website over HTTPS: normal GET and POST
requests with the headers of a Chrome `fetch()`, random padding of random length on every request and response,
and no long-lived upgrade to another protocol. Behind a CDN, the filter only sees a connection to
the CDN. The padding and the obfs options (`x_padding_obfs_mode`) change where the padding and the
session data appear, so a request does not have a fixed shape.

It does not hide the server from a filter that blocks the server's IP address or domain, unless
you put a CDN in front of it. Without TLS (or REALITY), the requests are readable.

## How it works

- The client opens one download request (GET) per proxy connection and reads the server's data
  from its response.
- The upload depends on the mode:
  - `packet-up`: the client sends its data in many POST requests, each with a sequence number.
    This works through almost every CDN and proxy.
  - `stream-up`: the client sends its data in one long streaming POST request. Faster, but the
    path must allow a streaming request body.
  - `stream-one`: upload and download share one streaming request. Needs a path that passes
    streaming in both directions, such as a direct TLS or REALITY connection.
  - `auto`: on the server, it accepts all three modes. On the client, it picks as Xray's client
    does: `stream-one` over REALITY, `stream-up` over REALITY with a separate `download`, and
    `packet-up` otherwise. An empty mode is `auto`.
- The upload and download requests of one connection carry the same random session ID. By
  default it is part of the path; `session_placement` and `seq_placement` move the session ID and
  the sequence number into a query parameter, a header or a cookie.
- The HTTP version follows the TLS ALPN: no TLS or `http/1.1` is HTTP/1.1, `h2` is HTTP/2, and
  `h3` is HTTP/3 over QUIC (UDP). A server whose only ALPN is `h3` listens on UDP.
- Over HTTP/2 the client looks like a browser to whoever sees inside the TLS, such as a CDN: the same
  SETTINGS and window sizes, the same order of the headers, and the same priorities. The code is
  Xray's own, so both clients send the same frames. The browser is that of the uTLS fingerprint: Firefox and Safari are
  themselves, with their `User-Agent`, and all others are Chrome. On iOS it is always Chrome, and a
  stream starts with a window of 256 KB, not Chrome's 6 MB, because a VPN process may use only
  50 MB there; the window grows with the speed.
- Over REALITY the client speaks HTTP/2, as Xray's does; REALITY has no ALPN. It spoke HTTP/1.1,
  which XHTTP runs without keep-alive, so every proxy connection made a REALITY handshake of its
  own. The server takes HTTP/2 without ALPN (prior knowledge).
- A TLS client without `alpn` offers `h2` and `http/1.1` and speaks HTTP/2, as Xray's client does.
  A uTLS fingerprint offers the browser's `h2` anyway, so a client that spoke HTTP/1.1 there
  failed against a server that picked `h2`. Set `alpn` to `["http/1.1"]` for a server that only
  speaks HTTP/1.1. REALITY keeps its own ALPN. A TLS server without `alpn` offers the same two.
- XMUX reuses HTTP connections for several proxy connections; the `xmux` options limit how much
  one HTTP connection is reused. By default, as in Xray, every proxy connection goes over one of
  three shared HTTP connections, so a new proxy connection starts without a TCP and TLS handshake.
- An HTTP connection that no proxy connection uses is closed after one minute; the one used last
  is kept for five, so that the next proxy connection still starts without a handshake. Closing
  the outbound, or a change of network, closes them all at once. With `max_concurrency` 1 every
  proxy connection has an HTTP connection of its own, and these stayed open until
  `h_max_reusable_secs` was over, an HTTP/3 one sending a keepalive every 10 seconds.
- An HTTP connection that a request got no answer on for 8 seconds, because a filter cut it or a NAT
  forgot it, takes no new proxy connections: they get a new one. What runs on it goes on.
- Over HTTP/1.1 the uploads of `packet-up` go on a connection of their own. The client dials it
  while it dials the download's connection, so a new proxy connection starts after the time of
  one TCP and TLS handshake, not two.
- In `packet-up` the uploads are at least `sc_min_posts_interval_ms` apart, except the second
  after a first one of less than 512 bytes. VLESS, VMess and Trojan write their request as soon as
  the connection is up, and the application's first bytes (a TLS hello, an HTTP request) in a
  write of their own a moment later: held back by the interval, they left 30 ms late on every new
  connection. Xray's client sends the request with the first bytes. The interval itself is kept to
  the millisecond: a sleep of 30 ms used to end up to a millisecond late.

## Configuration

A VLESS client and a matching server:

```json
{
  "outbounds": [
    {
      "type": "vless",
      "tag": "proxy",
      "server": "example.com",
      "server_port": 443,
      "uuid": "bf000d23-0752-40b4-affe-68f7707a9661",
      "tls": {
        "enabled": true,
        "server_name": "example.com",
        "alpn": ["h2"],
        "utls": { "enabled": true, "fingerprint": "chrome" }
      },
      "transport": {
        "type": "xhttp",
        "mode": "packet-up",
        "path": "/assets",
        "x_padding_bytes": "100-1000"
      }
    }
  ]
}
```

```json
{
  "inbounds": [
    {
      "type": "vless",
      "listen": "::",
      "listen_port": 443,
      "users": [{ "uuid": "bf000d23-0752-40b4-affe-68f7707a9661" }],
      "tls": {
        "enabled": true,
        "server_name": "example.com",
        "alpn": ["h2", "http/1.1"],
        "certificate_path": "/etc/ssl/example.com.crt",
        "key_path": "/etc/ssl/example.com.key"
      },
      "transport": { "type": "xhttp", "mode": "auto", "path": "/assets" }
    }
  ]
}
```

A range field takes a string `"from-to"`, a single number, or `{"from": 1, "to": 2}`.

| Field | Type | Default | Meaning |
|---|---|---|---|
| `mode` | string | `auto` | `auto`, `packet-up`, `stream-up` or `stream-one`. On a server, a mode other than `auto` rejects requests of the other modes. |
| `host` | string | TLS server name, then server address | HTTP Host of the requests. On the server, requests for another host are refused. |
| `path` | string | `/` | Request path. It may carry a query (`/path?ed=2048`), which is sent with every request. |
| `headers` | object | — | Extra request headers. Must not contain `Host`. Without a `User-Agent`, all headers of a `fetch()` are added, those of the uTLS fingerprint's browser over HTTP/2 and Chrome's elsewhere. `chrome`, `edge`, `firefox` or `safari` as the `User-Agent` adds that browser's; `curl` and `golang` only set theirs. |
| `x_padding_bytes` | range | `100-1000` | Length of the random padding added to each request and response. It cannot be 0. |
| `x_padding_obfs_mode` | bool | `false` | Use the four options below for the padding. Off, the padding goes into the `Referer` query (client) and the `X-Padding` header (server), as older Xray does. |
| `x_padding_placement` | string | `queryInHeader` | Where the padding goes: `queryInHeader`, `header`, `query` or `cookie`. |
| `x_padding_key` | string | `x_padding` | Query or cookie name of the padding. |
| `x_padding_header` | string | `X-Padding` | Header that carries the padding (for `header` and `queryInHeader`). |
| `x_padding_method` | string | `repeat-x` | `repeat-x` (a run of `X`) or `tokenish` (random base62 text that looks like a token). |
| `session_placement` | string | `path` | Where the session ID goes: `path`, `query`, `header` or `cookie`. |
| `session_key` | string | `x_session` (query, cookie), `X-Session` (header) | Name of the session ID's query, header or cookie. |
| `session_id_placement`, `session_id_key` | string | — | Xray's new names of the two above. |
| `session_id_table` | string | — | Client: the characters of the session ID, or the name of a set: `Base62`, `Alphabet`, `ALPHABET`, `alphabet`, `BASE36`, `base36`, `HEX`, `hex`, `number`. Without it the ID is a UUID. |
| `session_id_length` | range | — | Client: length of the session ID. Required with `session_id_table`. |
| `seq_placement` | string | `path` | Where the packet-up sequence number goes: `path`, `query`, `header` or `cookie`. |
| `seq_key` | string | `x_seq` (query, cookie), `X-Seq` (header) | Name of the sequence number's query, header or cookie. |
| `uplink_http_method` | string | `POST` | HTTP method of upload requests. `GET` is allowed only in `packet-up`. A server takes any method. |
| `uplink_data_placement` | string | `auto` | Where upload data goes: `body`, or `header` / `cookie` (only in `packet-up`). `auto` is the body on a client; a server takes the data from any of them (in headers and cookies named by `uplink_data_key`). |
| `uplink_data_key` | string | `x_data` (cookie), `X-Data` (header) | Name of the header or cookie that carries upload data. |
| `uplink_chunk_size` | range | `3000-4000` (header), `2048-3072` (cookie) | Size of each upload data chunk in a header or cookie. At least 64. |
| `no_grpc_header` | bool | `false` | Do not send `Content-Type: application/grpc` on upload requests. |
| `no_sse_header` | bool | `false` | Server: do not send `Content-Type: text/event-stream` on download responses. |
| `sc_max_each_post_bytes` | range | `1000000`; `4000` on a client that puts the data in headers or cookies | Largest packet-up upload request, in bytes. Servers take about 8 KB of headers. |
| `sc_min_posts_interval_ms` | range | `30` | Client: least time between two packet-up uploads, in milliseconds. |
| `sc_max_buffered_posts` | integer | `30` | Server: packet-up uploads kept while waiting for a missing one. |
| `sc_stream_up_server_secs` | range | `20-80` | Server: how often, in seconds, it sends padding on a stream-up response so proxies keep it open. |
| `trusted_proxies` | list | private addresses | Server: the reverse proxies and CDNs it believes `X-Forwarded-For` from. See below. |
| `xmux` | object | see below | Reuse of HTTP connections. |
| `h2_params` | object | — | Fine-tuning of HTTP/2, Xray's `h2Params`. See below. |
| `download` | object | — | Client: send the download request somewhere else. See below. |

`xmux` fields (all ranges). When `xmux` is not set or empty, `max_connections` is 3,
`h_max_request_times` is 600-900 and `h_max_reusable_secs` is 1800-3000, as in Xray.

| Field | Type | Default | Meaning |
|---|---|---|---|
| `max_concurrency` | range | `0` | Proxy connections per HTTP connection. Cannot be set with `max_connections`. |
| `max_connections` | range | `0` | Number of HTTP connections to open and share. |
| `c_max_reuse_times` | range | `0` | How many proxy connections one HTTP connection serves before it is retired. |
| `h_max_request_times` | range | `0` | How many HTTP requests one HTTP connection sends before it is retired. |
| `h_max_reusable_secs` | range | `0` | Seconds after which an HTTP connection is no longer reused. |
| `h_keep_alive_period` | integer | HTTP/2: the browser's; HTTP/3: quic-go's | Keepalive period in seconds. Negative turns it off. |

A `0` means no limit.

`h2_params` fields, for client and server. They apply to HTTP/2 only. Leave them out to look like
Chrome: a client that sets one of the sizes no longer does.

| Field | Type | Default | Meaning |
|---|---|---|---|
| `max_receive_buffer_per_stream` | integer | client: 6 MB; server: 1 MB | Bytes the other side may send on one stream before they are read. |
| `max_receive_buffer_per_connection` | integer | client: 15 MB; server: 1 MB | The same for all streams of a connection. On a client that sets it, it is a limit for what the unread streams hold together: when they reach it, the others wait. |
| `max_read_frame_size` | integer | client: 16 KB; server: 1 MB | Largest frame it takes, from 16 KB to 16 MB. |
| `max_decoder_header_table_size` | integer | client: 64 KB; server: 4 KB | Table for the headers it receives. |
| `max_encoder_header_table_size` | integer | 4 KB | Table for the headers it sends. |
| `max_concurrent_streams` | integer | at least 100 | Server: streams a client may have open on one connection. |
| `strict_max_concurrent_requests` | bool | `false` | Client: wait when the server's limit of streams is reached, instead of opening another connection. |
| `send_ping_timeout` | duration | `h_keep_alive_period` | Send a PING after this long without a frame. |
| `ping_timeout` | duration | `15s` | Close the connection when the PING is not answered for this long. |
| `write_byte_timeout` | duration | none | Close the connection when nothing can be written for this long. |
| `permit_prohibited_cipher_suites` | bool | `false` | Allow TLS ciphers that HTTP/2 forbids. |

`download` takes the same fields as the transport (except `mode`) plus `server`, `server_port`,
`tls` (the same form as the outbound's `tls`) and `detour` (an outbound tag to dial through).
The upload goes to the outbound's server and the download to this one; both servers must reach
the same XHTTP server behind them, for example two CDNs in front of one origin.

### The client's address behind a proxy or a CDN

A reverse proxy or a CDN in front of the server connects from its own address, and names the client
in the `X-Forwarded-For` header. The server uses that address in its log and for rules on the source
address. Anybody can send the header, so the server believes it only from trusted proxies:

- Without `trusted_proxies`, those are the loopback, private and link-local addresses. A local nginx or
  Caddy, a proxy in another container and a tunnel such as `cloudflared` work without any setting.
- A CDN that connects to the server directly, or to an nginx in front of it, is not trusted until you
  list its addresses. Connections still work, but the log and the rules see the CDN's address. The
  server writes one warning about it to the log when the CDN connects to it directly.
- `trusted_proxies` takes addresses and ranges. The list replaces the default, so add the address
  of a local nginx too:

```json
"transport": {
  "type": "xhttp",
  "path": "/assets",
  "trusted_proxies": ["127.0.0.1", "173.245.48.0/20", "103.21.244.0/22"]
}
```

Your CDN publishes its ranges, for example [Cloudflare](https://www.cloudflare.com/ips/).

The header holds a chain of addresses. The server reads it from the end and takes the first address
that is not a trusted proxy, so an address that the client itself added is not used.

`["0.0.0.0/0", "::/0"]` trusts everybody, as the server did before this option. Any client can then
appear under any address. When the server runs in a container and its port is published with a proxy or
NAT that hides the client's address, all clients come from a private address: list the address of
your real proxy there.

This is not Xray's `trustedXForwardedFor`, which lists header names, not addresses.

Compatibility: tested in both directions against Xray 26.3.27, 26.12.22 and 26.12.31. Option names are the
snake_case forms of Xray's names (`xPaddingBytes` is `x_padding_bytes`). Both sides must use the
same path, padding placement and session/seq placement. A wrong option is a configuration error
when the config loads.

## Sources and credits

Parts of this feature come from these projects. Thanks to their authors.

- [XTLS/Xray-core](https://github.com/XTLS/Xray-core): the XHTTP transport and its modes come from it.

Related projects:

- [shtorm-7/sing-box-extended](https://github.com/shtorm-7/sing-box-extended): also has XHTTP.
- [Leadaxe/sing-box-lx](https://github.com/Leadaxe/sing-box-lx): also has XHTTP.

## See also

- [REALITY in Hiddify](../reality-hiddify.md)
- [VLESS encryption](../protocols/vless-encryption.md)
- [finalmask](finalmask.md)
