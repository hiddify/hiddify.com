# Juicity

[All Hiddify features](../index.md){ .hi-back }

Juicity is a proxy protocol over QUIC from the [juicity project](https://github.com/juicity/juicity),
the one that dae and daed use. It takes TUIC's authentication and carries UDP inside QUIC streams
instead of datagrams. In a config it is the outbound `"type": "juicity"`, and the inbound of the
same type for running a server. It works with the reference `juicity-server` and `juicity-client`.

It runs on sing-box's own QUIC and TLS, like TUIC and Hysteria2, so the dialer fields, `detour`,
ECH and the QUIC options apply to it.

## Why use it

- Your server or your provider gives you a `juicity://` link.
- You want a third QUIC protocol next to Hysteria2 and TUIC. A filter that learns to recognize one
  of them does not recognize the others by the same rule.
- Your line loses packets. Juicity sends UDP in reliable streams, so a lost packet is sent again by
  QUIC within milliseconds. With TUIC's native UDP the application has to notice and retry, which
  for DNS takes seconds.

The cost of reliable UDP is delay for real-time traffic: in a game or a call, a late packet holds
back the ones after it on the same session. For that traffic, `underlay` sends UDP as datagrams
beside the QUIC connection instead (see [Underlay](#underlay)).

## How it gets past filtering

On the wire Juicity is a QUIC connection with TLS 1.3 and the ALPN `h3`, the same as HTTP/3 to a
web site. Everything after the handshake is encrypted by QUIC. The server does not answer the
authentication, so a probe cannot tell a wrong password from a slow server, and a connection that
does not authenticate within `auth_timeout` is closed.

Limits:

- It does not serve a real web site, so a probe that asks for a page over HTTP/3 gets none.
- A network that blocks or slows all QUIC, or all UDP, blocks it too.
- It does not help when the server's IP address is blocked.
- The client's QUIC handshake is that of the Go QUIC library, not of a browser: uTLS does not apply
  to QUIC.

## How it works

- The client opens a QUIC connection and sends one message on a one-way stream: its UUID and a
  32-byte token. Both sides derive the token from the TLS session, the UUID and the password
  (TLS keying material, as in TUIC v5), so the password is never sent and a recorded token is of no
  use on another connection.
- Every TCP connection is one QUIC stream that starts with the destination. When the application
  sends nothing first (SSH, SMTP), the request is sent alone after 300 ms.
- Every UDP session is one QUIC stream too. Each packet in it carries its own address and length,
  so one session can talk to many destinations (full cone).
- The reference server allows 100 streams on a connection. When they are all in use, the client
  opens another connection, and closes it when its last stream ends.
- A QUIC keep-alive every 10 seconds holds a connection with quiet streams open. Juicity has no
  heartbeat of its own.
- `congestion_control` chooses how fast each side sends: `bbr` (default), `cubic` or `new_reno`.
  The two sides do not have to use the same one.

### Underlay

With `"underlay": true` on the outbound, UDP does not go in QUIC streams. This mode comes from the
reference implementation and is not in the specification:

- For every destination of a UDP session, the client picks a random key and a 32-byte salt and
  sends both, with the destination, on its authentication stream, inside the QUIC connection.
- It then opens a UDP socket of its own to the server's port and sends each packet as a datagram,
  encrypted with that key (the shadowsocks AEAD format with chacha20-poly1305). Answers come back
  the same way.
- The server tells these datagrams from QUIC by their first byte, finds the key by the salt of the
  first datagram from a new address, and from then on that address is one session to that
  destination.

A lost packet is then lost, as in plain UDP: no delay for the packets after it, and no QUIC
congestion control. The datagrams are random bytes, not QUIC, so a filter that lets only
recognized protocols through blocks them while QUIC still passes; keep `underlay` off there. TCP
always goes in streams.

Every server takes underlay datagrams: the inbound here, and the reference `juicity-server`.
Two flaws of the reference server are worked around by the client:

- It forwards the first datagram of a session without decrypting it. The client first sends one
  with no payload, so the reference server sends 48 bytes of noise to the destination and no
  packet is lost. This inbound drops it.
- It handles every datagram in its own goroutine, and it drops what arrives on the authentication
  stream together with the authentication. The client waits 10 ms after the empty datagram, and
  at least 50 ms after the authentication before the first key.

## Configuration

Needs the `with_quic` build tag, which Hiddify builds have. Without it, a config with
`"type": "juicity"` fails with "QUIC is not included in this build, rebuild with -tags with_quic".

Client, for a server with a certificate from a public CA:

```json
{
  "type": "juicity",
  "tag": "juicity-out",
  "server": "example.com",
  "server_port": 443,
  "uuid": "2bd2d1f1-5fd5-4dfa-9b0a-5a1b3f6f4f5e",
  "password": "<password>",
  "congestion_control": "bbr"
}
```

Client, for a server with a self-signed certificate. The hash is what
`juicity-server generate-certchain-hash fullchain.pem` prints, and what a `juicity://` link has in
`pinned_certchain_sha256`:

```json
{
  "type": "juicity",
  "tag": "juicity-out",
  "server": "203.0.113.10",
  "server_port": 23182,
  "uuid": "2bd2d1f1-5fd5-4dfa-9b0a-5a1b3f6f4f5e",
  "password": "<password>",
  "pinned_certchain_sha256": "aQc4fdF4Nh0DvC7jIkd3kwZzMk0hQfCHh2OZwBDQ4rc=",
  "tls": { "server_name": "example.com" }
}
```

Server:

```json
{
  "type": "juicity",
  "tag": "juicity-in",
  "listen": "::",
  "listen_port": 23182,
  "users": [
    { "name": "alice", "uuid": "2bd2d1f1-5fd5-4dfa-9b0a-5a1b3f6f4f5e", "password": "<password>" }
  ],
  "tls": {
    "enabled": true,
    "certificate_path": "fullchain.pem",
    "key_path": "private.pem"
  }
}
```

### Outbound fields

| Field | Type | Default | Meaning |
|---|---|---|---|
| `server` | string | required | Server IP address or domain. |
| `server_port` | number | required | Server UDP port. |
| `uuid` | string | required | The user's UUID. |
| `password` | string | `""` | The user's password. |
| `congestion_control` | string | `bbr` | `bbr`, `cubic` or `new_reno`. Any other value stops the config from loading. |
| `pinned_certchain_sha256` | string | none | The hash of the server's certificate chain, in base64 (standard or URL-safe) or hex. With it the server is checked by this hash only: the certificate's CA, dates and name are not checked, and `tls.insecure` is not needed. |
| `network` | string | both | `tcp`, `udp`, or empty for both. |
| `underlay` | bool | `false` | UDP as encrypted datagrams beside the QUIC connection, one session per destination, instead of in QUIC streams. See [Underlay](#underlay). |
| `tls` | object | on | TLS is always on, also without this block or with `enabled: false`. Use it for `server_name`, `insecure`, `certificate`, `certificate_path`, `certificate_sha256`, `ech` and the other [TLS fields](https://sing-box.sagernet.org/configuration/shared/tls/#outbound). `alpn` is `h3` unless set. `utls` and `reality` do not work over QUIC. |
| `idle_timeout`, `keep_alive_period`, `stream_receive_window`, `connection_receive_window`, `max_concurrent_streams`, `initial_packet_size`, `disable_path_mtu_discovery` | | | The QUIC options of TUIC and Hysteria2. `keep_alive_period` is 10s unless set. |
| Dialer fields | | | The usual outbound dialer fields, such as `detour` and `bind_interface`. |

### Inbound fields

The usual listen fields, and:

| Field | Type | Default | Meaning |
|---|---|---|---|
| `users` | list | required | Users, each with `uuid`, `password` and an optional `name` for logs and the `auth_user` rule. |
| `congestion_control` | string | `bbr` | `bbr`, `cubic` or `new_reno`. |
| `auth_timeout` | duration | `10s` | How long a new connection may stay without a valid authentication. |
| `tls` | object | required | The server's certificate and key. `alpn` is `h3` unless set. |
| QUIC options | | | As for the outbound. `max_concurrent_streams` is the stream limit of one connection; leave it out for no limit. |

### `juicity://` links

```text
juicity://<uuid>:<password>@<server>:<port>?congestion_control=bbr&sni=<name>&allow_insecure=1&pinned_certchain_sha256=<hash>
```

| Link | Outbound field |
|---|---|
| user name, password | `uuid`, `password` |
| host, port | `server`, `server_port` |
| `congestion_control` | `congestion_control` |
| `sni` | `tls.server_name` |
| `pinned_certchain_sha256` | `pinned_certchain_sha256` |
| `allow_insecure=1` | `tls.insecure: true`, only when there is no `pinned_certchain_sha256`. The reference server writes both for a self-signed certificate; the hash alone is enough and keeps the proxy marked as secure. |
| `alpn`, `ech` | `tls.alpn`, `tls.ech` |
| `underlay=1` | `underlay: true`. A Hiddify addition; the reference programs do not write it. |
| `#name` | the tag |

sing-box does not read links itself. In Hiddify, hiddify-core (ray2sing) turns a link into this
outbound.

### Notes

- A wrong UUID or password is not reported by the server. It shows as connections that close just
  after they open.
- With `pinned_certchain_sha256` the hash covers every certificate the server sends, in order.
  When the server renews its certificate, the hash changes.
- The reference client reads a hex hash as base64 and then never matches it. Here hex works.
- `pinned_certchain_sha256` with `utls`, `reality` or a TLS `engine` stops the config from
  loading.
- The reference client uses underlay only for destinations on port 0, so in practice never. A
  reference client works with this inbound in either case.
- In underlay mode each destination is a session of its own, with its own socket: a UDP session
  that talks to many destinations opens many.
- A UDP packet is limited to 65535 bytes.

## Sources and credits

Parts of this feature come from these projects. Thanks to their authors.

- [juicity/juicity](https://github.com/juicity/juicity): the Juicity protocol, its
  [specification](https://github.com/juicity/juicity/blob/main/docs/spec_en.md) and the reference
  server and client that the tests run against.
- [ExclaveNetwork/sing-juicity](https://github.com/ExclaveNetwork/sing-juicity) by dyhkwong: the
  Juicity client and server on sing-box's QUIC that `transport/juicity` is ported from (GPL-3.0).
  Hiddify added the extra connections at the stream limit, the keep-alive, the pinned
  certificate chain and underlay.
- [SagerNet/sing-quic](https://github.com/SagerNet/sing-quic): the TUIC code that both follow, and
  the congestion controls.

Related projects:

- [daeuniverse/outbound](https://github.com/daeuniverse/outbound): the Juicity client of dae, on
  its own QUIC library, and the underlay format.
- [Zothie/hiddify-sing-box](https://github.com/Zothie/hiddify-sing-box/tree/feat/juicity): a
  Juicity outbound for this fork that wraps the dae client.
- [xchacha20-poly1305/husi](https://github.com/xchacha20-poly1305/husi): also uses sing-juicity.

## See also

- [Proxy security](../proxy-security.md)
- [All Hiddify features](../index.md)
