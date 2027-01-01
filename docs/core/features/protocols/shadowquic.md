# ShadowQUIC

[All Hiddify features](../index.md){ .hi-back }

ShadowQUIC is a proxy protocol over QUIC from the [shadowquic project](https://github.com/spongebob888/shadowquic).
Its handshake is JLS: a TLS 1.3 handshake that looks like one to a real web site and in which the
client proves it knows a username and password. In a config it is the outbound
`"type": "shadowquic"`, and the inbound of the same type for running a server. The client works
with the reference `shadowquic` server and with mihomo's `shadowquic` listener.

## Why use it

- Your server or your provider gives you an `sq://` link.
- You want a QUIC protocol with no certificate to buy, copy or pin: the server needs no
  certificate of its own.
- A filter that probes servers sees a real web site: a client that is not a user is passed through
  to the site the server imitates.
- You run your own server and want no domain or certificate for it: the inbound imitates any site
  that answers over HTTP/3.

## How it gets past filtering

On the wire it is a QUIC connection with TLS 1.3 and the SNI of `server_name`, a site the server
imitates (its JLS upstream). The client hides a proof of the password in the TLS handshake's random
values. A server that finds the proof answers as a ShadowQUIC server; one that does not forwards
the whole connection to the real site, so a probe gets that site's certificate and pages.

Limits:

- A network that blocks or slows all QUIC, or all UDP, blocks it too.
- It does not help when the server's IP address is blocked.
- The client's QUIC handshake is that of the Go QUIC library (jls-quic-go), not of a browser.
- The imitated site has to answer over QUIC (HTTP/3) for a probe to see it.

## How it works

- The client opens a QUIC connection with JLS. A wrong username or password is not reported: the
  server treats the client as a prober and forwards it to the imitated site.
- Every TCP connection is one QUIC stream that starts with a command and the destination, in the
  SOCKS address format.
- A UDP session opens a control stream that maps each destination to a 16-bit id. Packets go as
  QUIC datagrams, or with `udp_over_stream` in QUIC streams, which a lost packet does not drop
  but which delays the packets behind it.
- `congestion_control` chooses how fast the client sends: `bbr` (default), `cubic` or `new_reno`.
- When the network changes, the QUIC connection is closed and the next connection opens a new one.
- The inbound makes a random certificate when it starts: no client checks it, the JLS handshake
  authenticates both sides. A client that does not prove a user's password never reaches the
  proxy; its packets go to `jls_upstream`.
- In datagram mode a UDP packet has to fit one QUIC packet, and ShadowQUIC does not fragment: a
  UDP packet of more than about 1200 bytes is dropped. `udp_over_stream` carries any size.

## Configuration

Needs the `with_shadowquic` build tag, which Hiddify app builds have and the sing-box Makefile
does not. Without it, a config with `"type": "shadowquic"` fails with "ShadowQUIC is not included
in this build, rebuild with -tags with_shadowquic".

```json
{
  "type": "shadowquic",
  "tag": "shadowquic-out",
  "server": "203.0.113.10",
  "server_port": 443,
  "username": "<username>",
  "password": "<password>",
  "server_name": "www.example.com",
  "alpn": ["h3"]
}
```

Server:

```json
{
  "type": "shadowquic",
  "tag": "shadowquic-in",
  "listen": "::",
  "listen_port": 443,
  "users": [{ "username": "alice", "password": "<password>" }],
  "jls_upstream": { "address": "www.example.com:443" }
}
```

### Outbound fields

| Field | Type | Default | Meaning |
|---|---|---|---|
| `server` | string | required | Server IP address or domain. |
| `server_port` | number | required | Server UDP port. |
| `username` | string | required | The JLS user name. |
| `password` | string | required | The JLS password. |
| `server_name` | string | the server | The SNI of the handshake: the host of the server's JLS upstream, the site it imitates. |
| `alpn` | list | none | The TLS ALPN, as the server expects it (usually `h3`). |
| `congestion_control` | string | `bbr` | `bbr`, `cubic` or `new_reno`. Any other value stops the config from loading. |
| `udp_over_stream` | bool | `false` | UDP in QUIC streams instead of QUIC datagrams. |
| `zero_rtt_handshake` | bool | `false` | Resume the TLS session of an earlier connection. No data is sent before the handshake ends, so it saves no round trip yet. |
| `network` | string | both | `tcp`, `udp`, or empty for both. |
| Dialer fields | | | The usual outbound dialer fields, such as `detour` and `bind_interface`. |

The `tls` block and the QUIC options of TUIC and Hysteria2 do not apply: the handshake is JLS, not
sing-box's TLS.

### Inbound fields

The usual listen fields, and:

| Field | Type | Default | Meaning |
|---|---|---|---|
| `users` | list | required | Users, each with `username` and `password`. The user name is the user in logs and in the `auth_user` rule. |
| `jls_upstream.address` | string | required | `host:port` of the site the server imitates. It has to answer over QUIC (HTTP/3). |
| `jls_upstream.server_name` | string | the host of `address` | The SNI clients show, their `server_name`. Needed when `address` is an IP address. |
| `jls_upstream.detour` | string | direct | The outbound the forwarded clients go through to the site. |
| `alpn` | list | `h3` | The TLS ALPN. |
| `congestion_control` | string | `bbr` | `bbr`, `cubic` or `new_reno`. |
| `zero_rtt_handshake` | bool | `false` | Accept 0-RTT from clients that resume a session. |
| `idle_timeout` | duration | `30s` | A quiet connection is closed after this long. |

### `sq://` links

The link format the ShadowQUIC author endorses
([discussion #160](https://github.com/spongebob888/shadowquic/discussions/160)). `shadowquic://`
is read the same.

```text
sq://<username>:<password>@<server>:<port>?sni=<name>&udp_mode=stream&zero_rtt=true&alpn=h3#<name>
```

| Link | Outbound field |
|---|---|
| user name, password | `username`, `password` |
| host, port | `server`, `server_port` (443 when missing) |
| `sni` | `server_name` |
| `udp_mode` | `udp_over_stream`: `stream`, the default, or `datagram` |
| `zero_rtt` | `zero_rtt_handshake`, on when present |
| `alpn` | `alpn` |
| `congestion_control` or `cc` | `congestion_control`. A Hiddify addition. |
| `#name` | the tag |

sing-box does not read links itself. In Hiddify, hiddify-core (ray2sing) turns a link into this
outbound.

### Notes

- There is no certificate to check. The server is authenticated by the password: only a server
  that knows it can complete the JLS handshake.
- SunnyQUIC, the variant with a real certificate, is not supported, nor the extension stream
  (Brutal negotiation, connection statistics, user management).

## Sources and credits

- [spongebob888/shadowquic](https://github.com/spongebob888/shadowquic): the ShadowQUIC protocol
  and the reference server.
- [ExclaveNetwork/sing-shadowquic](https://github.com/ExclaveNetwork/sing-shadowquic) by dyhkwong:
  the client and the congestion controls in `transport/shadowquic`, copied unchanged (GPL-3.0),
  on [metacubex/jls-quic-go](https://github.com/metacubex/jls-quic-go).
- [MetaCubeX/mihomo](https://github.com/MetaCubeX/mihomo): the server that the inbound is ported
  from (GPL-3.0). Hiddify closes any connection JLS did not authenticate, and hands a UDP
  association to the router with the destination of its first packet.

## See also

- [Juicity](juicity.md), [TrustTunnel](trusttunnel.md): other QUIC protocols
- [All Hiddify features](../index.md)
