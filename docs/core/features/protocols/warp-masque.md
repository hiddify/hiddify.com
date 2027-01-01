# WARP over MASQUE

[All Hiddify features](../index.md){ .hi-back }

WARP over MASQUE connects you to Cloudflare's free WARP VPN with MASQUE, the protocol the
official WARP apps now use. Your IP packets travel inside an HTTP CONNECT-IP request, over
HTTP/3 (QUIC) or HTTP/2 (TLS over TCP). It is an outbound, `"type": "masque"` in the
`outbounds` list, and runs a device enrolled elsewhere: it registers none.

This page is about MASQUE to WARP. The same tunnel runs in two places:

- **The `warp` endpoint with `masque` set** (recommended): one endpoint that registers the
  device, looks up endpoints, and runs WireGuard, AmneziaWG or MASQUE. Its display type is
  `WARP · MASQUE`. See [WARP](warp.md).
- **The `masque` outbound**, described here, which runs the device it is given (`device`) and
  registers none.

For your own MASQUE server, use the `masque-client` and `masque-server` types from upstream
sing-box (RFC 9484 CONNECT-IP, with a path, a username and password, and the usual TLS
settings). They are documented there. The server can also take the clients made for WARP: see
[Your own server](#your-own-server-for-these-clients).

## Why use it

- It works where WireGuard is blocked: the tunnel looks like HTTPS traffic to Cloudflare.
- With `vhttp` set to `auto`, it falls back to HTTP/2 over TCP when UDP or QUIC is blocked.
- Like [WARP](warp.md), it needs no server of your own.
- With `handshake_detour`, the exit can be in another country while the traffic goes direct, at
  the speed of your own line. See "Exit abroad (handoff)".

Choose [WARP](warp.md) when WireGuard works on your network. It has less overhead.

## How it gets past filtering

The tunnel is a TLS connection to Cloudflare with the server name
`consumer-masque.cloudflareclient.com`, over QUIC or over TCP. To a filter it looks like any
other HTTPS connection to Cloudflare. Over HTTP/2, the `tls` block can also split the
ClientHello (`fragment`, `record_fragment`).

When HTTP/3 is blocked, `auto` moves to HTTP/2. When an address or port is blocked, the scanner
finds another one that answers.

Limits: a filter that blocks Cloudflare's MASQUE addresses (`162.159.198.0/24` and
`2606:4700:103::/64`) blocks this outbound. The server name is fixed by Cloudflare, so a filter
that blocks that name also blocks it, unless you change `server_name` to one Cloudflare still
accepts.

More ways around a filter, all off by default:

- `server_names` gives more server names to try. Cloudflare's MASQUE edge answers any name,
  and the tunnel checks the edge's key, not the name. A name `*.example.com` is sent with a new
  random label on each connect, so a filter that learns one name does not catch the next.
  `tls.disable_sni` sends no server name at all.
- `opener` sends STUN packets, as a WebRTC call starts, and/or a QUIC version 2 packet before
  the QUIC handshake. Some filters (Iran's) cut an unknown UDP flow after 13 to 19 packets: the
  handshake gets through and then the tunnel carries nothing. A flow that starts as STUN is let
  through.

## How it works

**Device.** The outbound needs `device`: a device Cloudflare enrolled for MASQUE (its key, its
tunnel addresses and the endpoints), as `masque://` share links carry it. It never reaches
Cloudflare's API and never registers a device. A config without `device` fails to load with
"masque outbound needs a device (an enrolled MASQUE key); to register a WARP device, use the warp
endpoint with mode masque".

When Cloudflare refuses the device (a key that was never enrolled, or a device that was deleted),
the tunnel keeps trying, and the outbound reports the refusal as why it is not ready. It does not
register a replacement. The `warp` endpoint with `mode` `masque` takes such a device as
`masque.device` and, once Cloudflare refuses it, goes on with its saved or newly registered
devices; see [WARP](warp.md#how-it-works).

**`masque://` links.** hiddify-core reads a `masque://` link to Cloudflare's WARP (an endpoint in
WARP's ranges or under `cloudflareclient.com`, or Cloudflare's server name, or none) as a `warp`
endpoint with `mode` `masque`, with the link's key as `masque.device`, or with none when the link
has no key. Only a link to another MASQUE server becomes this outbound, and it needs its key.

**HTTP version.** `vhttp` chooses how the tunnel connects:

- `h3`: HTTP/3 over QUIC only.
- `h2`: HTTP/2 over TLS and TCP only.
- `auto`: HTTP/3 starts first. HTTP/2 starts too after 3 seconds, or at once if HTTP/3 fails.
  The first to connect wins, and a late success of the other is closed. Some networks drop QUIC
  without an error, so HTTP/3 would only stall; this keeps the wait short.

In `auto`, an HTTP/2 win is remembered so the next connects go straight to HTTP/2. It is
remembered for 1 second, then 10 seconds, 30 seconds, 5 minutes and 10 minutes, one step longer
for each HTTP/2 win in a row. An HTTP/3 win starts over. This way a short HTTP/3 refusal doesn't
keep the tunnel on HTTP/2 for good. If the remembered HTTP/2 fails, the next connect tries HTTP/3
first again.

**Endpoints.** Without the scanner, the tunnel uses the profile's HTTP/3 endpoint and
`162.159.198.2` for HTTP/2, on port 443, or on the port a `device` endpoint was given with.

**Scanner.** With `scanner.enabled`, the outbound looks for an endpoint that answers before it
connects. The scanner works as in [WARP](warp.md#how-it-works), with these differences:

- A probe is the handshake the tunnel starts with: a QUIC handshake for HTTP/3, or a TLS
  handshake over TCP for HTTP/2. It uses the tunnel's TLS settings and the outbound's dialer.
- HTTP/3 and HTTP/2 endpoints are different servers, so they are scored apart. In `auto`, both
  are scanned. An endpoint that stops answering loses a point only when the scan finds another
  one that answers.
- The default ranges are what Cloudflare serves. Over QUIC only `162.159.198.1`,
  `162.159.198.2`, `2606:4700:103::1` and `2606:4700:103::2` answer. Over HTTP/2 all of
  `162.159.198.0/24` and `2606:4700:103::/64` answer, except the first address. The default
  ports are 443, 500, 1701, 4443, 4500, 8095 and 8443. UDP 443 is often blocked, so the HTTP/3
  scan mostly searches the ports. With `scanner.ports`, only those are used, also for an endpoint
  that worked before.
- With `use_ipv6`, only IPv6 endpoints are scanned.

**Failover.** Each connect of the tunnel counts for its endpoint: a success adds to its score, a
failure takes from it. After two failed connects in a row on one HTTP version, the tunnel scans
for the best other endpoint of that version and switches to it. If none answers, it keeps the
current one.

**Refused connects.** A server that answers the CONNECT-IP request with 401 or 403 refuses the
device; the tunnel reports this as a refusal (see "Device"), over HTTP/2 and HTTP/3. Before, the
status of such an answer was lost, so it only counted as a failed connect.

**Server without MASQUE.** On one anycast address Cloudflare has several kinds of server. About
one connection in four lands on one that has no MASQUE: it answers CONNECT-IP with 400, or shows
another key than the MASQUE edge's. The tunnel then connects again at once, on a new connection,
up to `refused_retries` times (3 by default; a negative value turns this off). The key is checked
on every try. Only the last try counts for the endpoint's score and the failover, so a good
endpoint is not dropped for two unlucky connections.

**Server names.** `server_names` lists more TLS server names to try after `server_name`.

- With the scanner, each name is searched and rated like the noise presets of `search_noise`
  (see [WARP scanner](warp-scanner.md)), even when `search_noise` is off: on a network where
  none is rated yet, `server_name` comes first most of the time. The name that gets through is
  rated up on that network, used for the next connects, and kept in the last way, so it comes
  first at the next start. A saved name that is no longer in `server_names` is not used.
- Without the scanner (or with a fixed `server` in the warp endpoint), the tunnel starts with
  `server_name` and moves to the next name after two failed connects in a row on one HTTP
  version, round the list.
- A name `*.example.com` (in `server_names` or in `server_name`) is sent as
  `<label>-<4 hex digits>.example.com`, with a new label for each connect and each probe. The
  labels are `server_name_labels`.
- `tls.disable_sni` sends no server name for `server_name` (entries of `server_names` still send
  theirs). With `tls.ech`, the outer ClientHello carries the ECH config's public name.
- A name that is no domain (an IP address, `x.com:443`, a URL) fails the config when it loads.
  `server_name` itself is checked only when it is a wildcard, so old configs keep loading.
- With empty `server_names` and a `server_name` without `*.`, the tunnel connects exactly as
  before.

**Opener.** `opener` sends packets before the QUIC Initial of each HTTP/3 connection, as Aether
does:

- `stun`: two STUN binding requests shaped as WebRTC's ICE connectivity checks (USERNAME,
  ICE-CONTROLLING, PRIORITY, MESSAGE-INTEGRITY and a valid FINGERPRINT). Cloudflare does not
  answer them; that is harmless.
- `quic-v2`: one 1200-byte QUIC version 2 packet. The server answers with a version
  negotiation; the connect waits for that answer for up to `opener_wait` (600 ms by default), so
  the flow has an answer before the real handshake starts.
- `auto`: both, STUN first.
- `off` or empty (the default): nothing.

When the connection has sent nothing for `opener_refresh` (15 s by default), the STUN pair (or,
with `quic-v2` alone, the QUIC v2 packet) is sent again before the next packet: filters forget an
idle flow after about 30 s. The scanner's HTTP/3 probes and the warp endpoint's auto-mode probe
send the same opener, so a probe that gets through means the tunnel gets through. HTTP/2 (TCP)
never sends it. Through a `detour`, the opener goes to the proxy with the rest of the flow. A
`finalmask` UDP noise of the dialer goes before the opener.

**Data check.** CONNECT-IP can succeed while no packet flows: a filter drops the HTTP/3
datagrams after the handshake, or a server accepts the request and forwards nothing. The tunnel
then shows as connected and carries nothing, and in `auto` HTTP/3 wins and HTTP/2 never gets a
chance. With `data_check.enabled`, each leg checks, once CONNECT-IP succeeds, that packets flow:
it sends a DNS query (`cloudflare.com`, type A) from the tunnel's address through the tunnel to
public resolvers, a new one in turn every `resend` and at once after each answer. It passes at
`answers` answers. Without them in `timeout`, the leg fails: in `auto` the other leg takes over,
and the failed connect counts for the endpoint as any other. Packets of other flows that arrive
during the check go on as usual. The queries come from the tunnel's first IPv4 address (to the
IPv4 resolvers), else its first IPv6 one.

Some filters let a UDP flow through and cut it after its first 100 to 120 packets towards the
server (seen on an Iranian line in December 2026): the handshake and the answers pass, and the
tunnel is dead a moment later. So an HTTP/3 leg then sends `packets` (200) small packets that nobody
answers, one at a time, and has to bring one more DNS answer. That costs about 30 KB and half a
second. About one flow in six is not cut, and which one depends on its ports and the server: when
a leg fails here, the tunnel makes `flows` (6) connections at once, up to 24, each from a new port,
to WARP's servers in turn (162.159.198.1 and .2, 162.159.199.1 and .2; only to `server` when it is
set), and keeps the first that passes. From then on, and after a stall, it starts that way until
the network changes.

Small packets pass on a connection that is about to stall, so after the answers the leg downloads
`download` bytes (100 KB) over HTTP through the tunnel, from `download_urls` in turn, and only then
counts as connected. A download that has begun and brings nothing for `download_idle` fails the leg.
A download server that refuses, is down or sends less says nothing about the leg: it passes at the
next packet that comes back. So does a leg whose download still goes on after 15 seconds, as it is
slow, not stalled. The time of the check is not counted in the endpoint's score.

**Stalled connection.** A filter can let a connection work for a while and then drop what follows,
with nothing closed. QUIC notices after 30 seconds or more, HTTP/2 much later, and the
handshake of the same endpoint still works. With `stall_timeout` (6 s by default for the `warp` endpoint, off for a
`masque` outbound, whose server may not reach the public resolvers), a connection
that carries packets out and none in for that long is dropped, and the tunnel asks the scanner for
another endpoint (without one, for the next of `server_names`; with neither, it connects to the same
endpoint again). Silence alone is not enough, since a packet to a dead host has no answer either:
from half the time on, DNS queries go through the tunnel to the resolvers of `data_check`, and any
packet that comes back clears the connection. An idle tunnel sends nothing.

**Exit abroad (handoff).** Cloudflare tags a WARP session with the place its handshake came
from, and the tag stays for the life of the QUIC connection. `handshake_detour` uses that, as
Aether's `--handshake-via`: each HTTP/3 connection makes its QUIC handshake and CONNECT-IP
through another outbound (the detour, which has to carry UDP: a [Psiphon](psiphon.md)
outbound with `egress_region`, a proxy, another tunnel), and then the same QUIC connection moves
to a socket of the tunnel's own dialer. The exit stays where the detour is;
the traffic goes direct. Step by step:

1. The handshake and CONNECT-IP go through the detour, within `handshake_detour_timeout` (10 s).
   The detour is looked up by its tag at each connect: a tag no outbound has, or an outbound
   without UDP, fails the connect with that reason.
2. A DNS query goes through the tunnel, and the move waits for its answer for up to
   `handoff_settle` (1.2 s); it goes on without one.
3. The connection's packets, DNS queries among them, go out through a socket of the tunnel's dialer
   (the `opener` goes first, as on any HTTP/3 connection) instead of the detour, with the same
   connection ID, as if a NAT had given the client another address. A socket that gets no answer
   in `handoff_try` (1.6 s) is dropped and another one is tried, until `handoff_timeout` (10 s).
4. Once the server answers a socket, the detour is closed. DNS queries, every other one padded to
   about a full datagram (1060 to 1150 bytes), go through the tunnel every 450 ms until one is
   answered, within the same `handoff_timeout`.

A handoff that does not get there fails the connect, with the reason (no path answered: UDP may
be blocked on this line, or the detour reaches another Cloudflare server than this line does).
The tunnel then connects again, through the detour, after the reconnect wait; it never stays on
the detour. As with Aether, the detour has to reach the same Cloudflare data center as your own
line, or the connection has nowhere to move: from Iran, which lands on Frankfurt, a German exit
does. The move is not the active migration of QUIC (a new connection ID and PATH_CHALLENGE): WARP's edge
turns that off (`disable_active_migration`), and a connection moved that way stops carrying data.
Tested against WARP with Psiphon in DE and NL as the detour.

Psiphon refuses browsers' QUIC on port 443 but carries this handshake. Of the ports of WARP's
MASQUE endpoints its servers carry only 443 and 8443, and the scanner probes from this line, so
it does not see that: set `scanner.ports` to `[443, 8443]` with a Psiphon detour.

Over HTTP/2 nothing moves: TCP cannot change its address. A config with `handshake_detour` and
`vhttp` `h2` (or `use_http2`) fails to load. With `vhttp` `auto` (the default), only the HTTP/3
leg makes its handshake through the detour; an HTTP/2 leg that wins leaves from your own line,
and as the handoff takes longer than `auto` waits for HTTP/3 (3 s) before it starts HTTP/2 too,
HTTP/2 often wins. A warning says so at start. Set `vhttp` to `h3` to always hand off, as Aether
does. `data_check` runs after the move, through your own line. The move is made from the
tunnel's own dialer, so a `detour` of the tunnel itself is what "your own line" means.

```json
{
  "outbounds": [
    { "type": "psiphon", "tag": "psiphon-de", "egress_region": "DE" },
    {
      "type": "masque",
      "tag": "warp-masque",
      "vhttp": "h3",
      "handshake_detour": "psiphon-de",
      "device": { "private_key": "MHcCAQEEI...", "ipv4": "172.16.0.2", "endpoint_v4": "162.159.198.2:443" }
    }
  ]
}
```

**Network change.** After a network change, the outbound names the new network (for the scores)
and drops the tunnel connection. The next use connects again.

**Connected state.** The outbound counts as connected (no "Connecting...") only while it has a
connection to Cloudflare's server, not as soon as it is set up; when the connection drops,
through a detour or otherwise, it shows as connecting until it reconnects. Its display type is
`WARP · MASQUE`, with the scanner status after it as for [WARP](warp.md).

**Group detour.** When `detour` is a group, the tunnel reconnects when the group moves to
another member.

**Through a proxy.** QUIC reads each packet into a buffer of about one packet. A proxy that
decrypts in place, like Shadowsocks, needs more room, so each packet is read whole from a
proxy's packet connection and then copied. Before, a full packet was cut off and the HTTP/3
tunnel never connected through Shadowsocks, VLESS or Trojan.

## Configuration

```json
{
  "outbounds": [
    {
      "type": "masque",
      "tag": "warp-masque",
      "vhttp": "auto",
      "device": {
        "private_key": "MHcCAQEEI...",
        "ipv4": "172.16.0.2",
        "endpoint_v4": "162.159.198.2:443"
      },
      "scanner": {
        "enabled": true
      }
    }
  ],
  "route": {
    "final": "warp-masque"
  }
}
```

| Field | Type | Default | Meaning |
|---|---|---|---|
| `device` | object | required | A device already enrolled for MASQUE, used as is: no call to Cloudflare's API. See below. |
| `vhttp` | string | `auto` | `h3`, `h2` or `auto`. Empty means `auto`, or `h2` when `use_http2` is on. |
| `use_http2` | bool | `false` | Older way to choose HTTP/2. `vhttp` takes priority. |
| `server_name` | string | `consumer-masque.cloudflareclient.com` | TLS server name. `*.domain` gets a new random label on each connect. |
| `server_names` | list of strings | empty | More server names to try after `server_name`, searched and rated with the scanner, in turn without it. `*.domain` is a wildcard. See "Server names". |
| `server_name_labels` | list of strings | `cdn`, `edge`, `api`, `static`, `img`, `assets` | Label prefixes of a wildcard: `*.example.com` is sent as `<label>-<4 hex>.example.com`. |
| `refused_retries` | number | `3` | Connects made again at once when the server has no MASQUE (a 400 to CONNECT-IP, or another key). `0` is the default; a negative value turns it off. |
| `opener` | string | `off` | Sent before each HTTP/3 handshake: `stun`, `quic-v2`, `auto` (both) or `off`. See "Opener". |
| `opener_wait` | duration | `600ms` | Longest wait for the answer to the QUIC v2 packet. A negative value does not wait. |
| `opener_refresh` | duration | `15s` | The opener is sent again before a packet that follows this long without one sent. A negative value never sends it again. |
| `data_check` | object | off | Check that packets flow on each connect. See below. |
| `stall_timeout` | duration | `6s` in a `warp` endpoint, off in a `masque` outbound | Drop a connection that carries packets out and none in for this long, and move to another endpoint. A negative value turns it off. See "Stalled connection". |
| `disable_connection_id` | bool | `false` | Connect over HTTP/3 without a QUIC connection ID of the client. By default it sends one of 20 bytes, as Cloudflare's own client does, because Cloudflare ends some connections without one with `PROTOCOL_VIOLATION`. Set this only if a filter blocks connections that have one. With `handshake_detour` a short one of 4 bytes stays, since the move needs it. |
| `handshake_detour` | string | empty (off) | Tag of an outbound that carries UDP, through which each HTTP/3 connection makes its handshake and CONNECT-IP before it moves to this line. Not with `vhttp` `h2`. See "Exit abroad (handoff)". |
| `handshake_detour_timeout` | duration | `10s` | Most time the QUIC handshake and CONNECT-IP through the detour take. |
| `handoff_timeout` | duration | `10s` | Most time the move to this line takes, from the first new socket to an answer through it. |
| `handoff_try` | duration | `1.6s` | Time a new socket has to answer before another one is tried. |
| `handoff_settle` | duration | `1.2s` | Most time the move waits first for a DNS answer through the detour. A negative value does not wait. |
| `use_ipv6` | bool | `false` | Connect to Cloudflare over IPv6. The profile has no IPv6 HTTP/2 endpoint, so `auto` uses HTTP/2 only when the scanner finds one and otherwise stays on HTTP/3; `h2` needs the scanner. |
| `scanner` | object | off | Endpoint scanner and failover. Same fields as in [WARP](warp.md#scanner). |
| `tls` | object | | TLS settings. See below. |
| `udp_timeout` | duration | sing-box default | Idle timeout of UDP sessions in the tunnel. |
| `udp_keepalive_period` | duration | `30s` | QUIC keepalive period. |
| `udp_initial_packet_size` | number | QUIC default | QUIC initial packet size. When set, path MTU discovery is off. |
| `mtu` | number | `1280` | MTU of the tunnel, `1280` to `9000`. Over HTTP/3, a packet larger than the path carries gets an ICMP "packet too big" back, so TCP adjusts to it. |
| `reconnect_delay` | duration | `0` | Wait between failed connects of the tunnel. |
| `unique_identifier` | string | the tag | Key of the scanner scores in the cache file. |

Dial fields (`detour`, `bind_interface` and the rest) apply to the tunnel, the scanner probes
and the network name check.

### `device`

A device enrolled elsewhere, as `masque://` share links carry it. Cloudflare's API is not reached, so it works where the API is blocked; the keys must belong to a device that Cloudflare enrolled for MASQUE.

| Field | Type | Default | Meaning |
|---|---|---|---|
| `private_key` | string | | The device's ECDSA key: base64 (standard or URL) of SEC 1 or PKCS #8 DER. |
| `endpoint_public_key` | string | the edge's | The endpoint's key: PEM, or base64 of PKIX DER. Cloudflare's MASQUE edge presents one fixed certificate on every endpoint and port, and its key is built in, so links that carry no key (MahsaNG's) still pin the endpoint. |
| `ipv4`, `ipv6` | string | | Tunnel addresses. At least one. |
| `endpoint_v4`, `endpoint_v6` | string | | HTTP/3 endpoints, an IP or `ip:port`; the port of the first one given is used, 443 without one. At least one. |
| `endpoint_h2_v4`, `endpoint_h2_v6` | string | Cloudflare's | HTTP/2 endpoints. |
| `id`, `license` | string | | The device's ID and license, for information. |

A device that cannot work (a key that does not parse, no address, no endpoint) fails the config.
A device Cloudflare refuses is not replaced; see "How it works". `profile` is no longer read:
the outbound registers no device.

### `scanner` defaults for MASQUE

| Field | Default |
|---|---|
| `ports` | 443, 500, 1701, 4443, 4500, 8095, 8443 |
| `cidrs` | HTTP/3: `162.159.198.1/32`, `162.159.198.2/32`, `2606:4700:103::1/128`, `2606:4700:103::2/128`. HTTP/2: `162.159.198.0/24`, `2606:4700:103::/64`. |

The other scanner fields and their defaults are the same as in [WARP](warp.md#scanner).

### `tls`

| Field | Type | Default | Meaning |
|---|---|---|---|
| `insecure` | bool | `false` | Don't check that the server's key is the one in the profile. |
| `certificate_public_key_sha256` | list of strings | | Check the server by the SHA-256 (hex) of its certificate's public key instead, one of these; Xray's `pinnedPeerPublicKeySha256`. |
| `cipher_suites` | list of strings | | TLS cipher suites to offer. |
| `curve_preferences` | list of strings | | Key exchange curves to offer. |
| `fragment` | bool | `false` | Split the ClientHello into TCP segments (HTTP/2). |
| `fragment_fallback_delay` | duration | | As in a TLS block's `fragment_fallback_delay`. |
| `record_fragment` | bool | `false` | Split the ClientHello into TLS records (HTTP/2). |
| `kernel_tx`, `kernel_rx` | bool | `false` | Use kernel TLS. Linux only. |
| `disable_sni` | bool | `false` | Send no server name for `server_name`. The key pin still checks the server. It cannot be combined with `fragment` or `record_fragment`, which split the ClientHello at its server name: such a config fails to load. |
| `utls` | object | | `{"enabled": true, "fingerprint": "chrome"}`: send the ClientHello of a browser (HTTP/2; HTTP/3 has no such choice). `fingerprint` alone, Xray's name for it, does the same. |

A tcp mask of [finalmask](../transports/finalmask.md) works over HTTP/2: `ghost` and `decoy222` hide the server name, as
`sniSpoof` in GFW-knocker's Xray-core does. With `ghost` the fingerprint is `chrome` when none is set.

### `data_check`

| Field | Type | Default | Meaning |
|---|---|---|---|
| `enabled` | bool | `false` | Check, after CONNECT-IP succeeds, that DNS answers come through the tunnel. |
| `timeout` | duration | `10s` | Time the check waits for its answers; the leg fails after it. |
| `answers` | number | `2` | Answers that pass the check. |
| `resend` | duration | `700ms` | Time after which the next query goes, to the next resolver, when no answer came. |
| `resolvers` | list of IPs | `9.9.9.9`, `208.67.222.222`, `94.140.14.14`, `8.8.8.8`, `2620:fe::fe`, `2620:119:35::35`, `2a10:50c0::ad1:ff`, `2001:4860:4860::8888` | Resolvers asked in turn, those of the family of the tunnel address used. `stall_timeout` asks them too. |
| `packets` | number | `200` | Small packets an HTTP/3 leg sends after the answers, before one more answer has to come. A negative value sends none. |
| `flows` | number | `6` | Connections made at once when one was cut off within `packets`. `1` tries one after the other. |
| `download` | number | `102400` | Bytes to download through the tunnel after the answers. A negative value downloads nothing. |
| `download_urls` | list of strings | `http://speed.cloudflare.com/__down?bytes={bytes}` | `http` or `https` URLs tried in turn; `{bytes}` is replaced by `download`. |
| `download_idle` | duration | `5s` | The leg fails when a download that has begun brings nothing for this long. |

It adds a few round trips and about 130 KB to each connect. If every resolver is filtered at the
WARP exit, every connect fails, which is why it is off by default. hiddify-core turns it on for
WARP.

### In the `warp` endpoint

What the `masque` block of a `warp` endpoint does not say is set for a filtered line, as an Aether link connects:
`opener` is `auto`, `server_names` are eight common names on Cloudflare when no server name is given, and `data_check` is
on. `opener: "off"`, a `server_name` or `data_check: {"enabled": false}` turn each off.

`server_names`, `server_name_labels`, `refused_retries`, `opener`, `opener_wait`,
`opener_refresh`, `data_check`, `stall_timeout`, `disable_connection_id`, `handshake_detour`, `handshake_detour_timeout`,
`handoff_timeout`, `handoff_try`, `handoff_settle` and `tls.disable_sni` go in the warp
endpoint's `masque` block too, with the same meaning, and apply when it runs MASQUE (`mode`
`masque`, or `auto` once it picks MASQUE). `handshake_detour` cannot be the warp endpoint
itself.

### Your own server for these clients

A `masque-server` endpoint also takes the clients made for WARP, this outbound and the MASQUE outbound of GFW-knocker's
Xray-core, when its users have a `public_key`. A client is then known by its key, and needs no password.

```json
{
  "type": "masque-server",
  "listen": "::",
  "listen_port": 443,
  "address": ["172.16.0.1/24"],
  "private_key": "<base64 or PEM>",
  "users": [{ "username": "phone", "public_key": "<base64 or PEM>", "address": ["172.16.0.2/32"] }]
}
```

| Field | Other name | Meaning |
|---|---|---|
| `private_key` | `privateKey` | The P-256 key the server is known by. The certificate is made from it, and clients pin its public key. Leave it out when `tls` has a certificate. |
| `users` | `clients` | The users. One can have a password, a key or both. |
| `users[].public_key` | `publicKey` | The P-256 public key of the client's device. |
| `users[].username` | `email` | Its name. Without one it is the start of the key's hash. |
| `version` | `transport` | `2`, `3` or both; as `transport`, `h2`, `h3` or `both`. |

- The other names are those of GFW-knocker's Xray-core, and mean the same.
- This outbound uses the address of its `device`, not the one the server gives. So give the user that `address`, inside the
  server's network. Xray's client takes what it is given.
- When a device connects again and its address is in use, its tunnel before is ended.
- The key made with `openssl ecparam -name prime256v1 -genkey -noout` works, as SEC 1 or PKCS #8.

Notes:

- The outbound needs the `with_masque` build tag. It is in the default tags of the Makefile.
  Without it, the config fails to load with "MASQUE outbound is not included in this build".
- The scanner scores live in the cache file, under `unique_identifier` or the tag. Without
  `cache_file`, the scanner starts with no history.
- The tunnel starts in the background. Connections wait for the first start to finish. If it
  failed, they fail with "tunnel not initialized".
- When a connect fails, the tunnel logs the error and tries again after `reconnect_delay`.

## Sources and credits

Parts of this feature come from these projects. Thanks to their authors.

- [SagerNet/sing-box](https://github.com/SagerNet/sing-box): the MASQUE support this outbound runs on.
- [Diniboy1123/connect-ip-go](https://github.com/Diniboy1123/connect-ip-go): CONNECT-IP for Cloudflare's WARP, a fork of [quic-go/connect-ip-go](https://github.com/quic-go/connect-ip-go). Its version of December 2026 is copied into `transport/masque/connectip`.
- [Leadaxe/sing-box-lx](https://github.com/Leadaxe/sing-box-lx): `vhttp` auto, `server_name` and endpoint failover follow it.
- [CluvexStudio/Aether](https://github.com/CluvexStudio/Aether): the opener, the data check, and the handoff of `handshake_detour` (its `--handshake-via`).

- [GFW-knocker/Xray-core](https://github.com/GFW-knocker/Xray-core): the browser fingerprint, and the server for clients with a key.

Related projects:

- [Diniboy1123/usque](https://github.com/Diniboy1123/usque): an open reimplementation of WARP's MASQUE protocol.
- [shtorm-7/sing-box-extended](https://github.com/shtorm-7/sing-box-extended): also has MASQUE.

## See also

- [WARP](warp.md)
