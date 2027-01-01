# WARP

[All Hiddify features](../index.md){ .hi-back }

WARP connects you to Cloudflare's free WARP VPN over WireGuard, over AmneziaWG when you set
`awg`, or over MASQUE (HTTP/3 or HTTP/2) when you set `masque`. It registers a free WARP account
by itself, so you don't need a key or a server. It can also send fake packets before each
handshake, look for a Cloudflare address that answers, and switch to another one when the
address in use stops working. It is an endpoint: `"type": "warp"` in the `endpoints` list.

## Why use it

- You get a working VPN with no server of your own and no account setup.
- The traffic leaves from a Cloudflare address, which many sites trust more than a VPS address.
- The scanner finds an address and port that work on your current network, and remembers them
  per network. When you move from home Wi-Fi to mobile data, it starts from what worked there
  before.

If your network blocks UDP, or blocks WireGuard even with noise, set `masque`: the tunnel then
runs over HTTP/3, or HTTP/2 on TCP. See [WARP over MASQUE](warp-masque.md) for how MASQUE
gets past filtering.

## How it gets past filtering

- **Noise.** Before each WireGuard handshake, WARP can send a few fake packets. Some filters
  only look at the first packets of a UDP flow, and a flow that starts with something else is
  not seen as WireGuard. In `quic` mode the fake packets are real QUIC version 1 Initial packets
  with a TLS ClientHello for a well-known name (`www.google.com` by default). A filter that
  decrypts QUIC Initials sees the start of a normal QUIC connection to that site.
- **Other addresses and ports.** Cloudflare serves WARP on many addresses and ports. When the
  default one is blocked, the scanner finds one that is not.
- **A new source port.** When handshakes keep failing, the WireGuard device opens a new socket
  on a new source port. This helps when a filter has flagged one connection, or when a NAT
  mapping expired while the device slept.

Limits: noise does not help against a filter that blocks all UDP, or all traffic to
Cloudflare's WARP ranges. The traffic is still WireGuard after the noise, so a filter that
checks the whole flow can still find it.

On a line that cuts every connection to WARP off after some 100 KB, a WireGuard or AmneziaWG session moves between many of WARP's
addresses while it is in use, when the `scanner` is on. That is kept for the network for a day, and dropped when a tunnel passes on one address. It finds them with small questions through the tunnel, a few hundred a second
during a fast transfer, each of them an entry in the router for some seconds. While nothing goes through the tunnel its keepalives keep one
address open, and no others are looked for. MASQUE over HTTP/3 needs none of this, so `auto` prefers it.

## How it works

**Devices.** WARP needs a device registered with Cloudflare for each tunnel: a WireGuard one, an
AmneziaWG one (a WireGuard device of its own) and a MASQUE one (a device given a MASQUE key). In
`awg` mode alone, a saved WireGuard device is taken when there is no AmneziaWG one, so the device
of an earlier version keeps working. Every device registered is kept
in one pool in the cache file (key `warp-profiles`) unless `cache_file.store_warp_config` is `false` (it is on by default),
shared by all warp endpoints. Each endpoint leases its own devices: two endpoints on one device
would push each other off Cloudflare. It takes, in order:

1. A profile written in the config itself (`private_key`, `interface`, `peers`), for WireGuard;
   for MASQUE, `masque.device`, a device enrolled elsewhere (a `masque://` link's). When
   Cloudflare refuses that device (its key was never enrolled, or the device was deleted), WARP
   remembers it in the cache file, goes on with 2 and 3, and does not try it again while the
   config carries it. A WireGuard profile that is incomplete (no private key, no peer, no peer
   public key, no tunnel address, or no peer address and port) is not used either: WARP logs a
   warning that says what is missing, and goes on with 2 and 3.
2. A device of the kind from the pool that is not retired nor leased by another endpoint: the one
   this endpoint (by `unique_identifier`, or the tag) used before, else any free one. Not with
   `profile.recreate` (then each start registers a new one). A closed endpoint gives its devices
   back.
3. A new device, registered with Cloudflare's API. With `profile.id` and `profile.auth_token`,
   that device is taken instead, until it is retired. With `profile.license`, the license (for
   example a WARP+ key) is applied to a new WireGuard device. The requests go through
   `profile.detour`, or without it a direct connection through the box's dialer; if that fails,
   through a direct connection with the TLS fragment that cuts the server name (`tls.fragment`
   with `tls.record_fragment`, named `direct-sni-fragment` in errors), then through each other
   outbound and endpoint (never itself), the ones that answer their ping first. hiddify-core sets `profile.detour` to its TLS fragment outbound. When no way
   gets through, the error names each way with why it failed. A failed registration is tried again after 1 s, then after twice as long each time, up to every
   30 s, until it works or the endpoint closes.

Devices saved by earlier versions (one per key) are taken into the list.

**When a device is given up.** A network that blocks WARP is not a reason for a new device: a
new one would be blocked the same way, and Cloudflare limits registrations. When WARP has not
been connected for 3 minutes, it asks Cloudflare about the device in use, at most every 10
minutes. Only when Cloudflare answers that the device is gone (HTTP 401, 403, 404 or 410),
disabled, or that its account used up its quota, is the device retired: WARP starts again with
the next saved device, or registers a new one. When the API cannot be reached, or it says the
device is fine, the device stays in use. A device in the config is never retired.

When Cloudflare's edge refuses a pooled MASQUE device (a TLS `unknown certificate` alert, or a
CONNECT-IP 401 or 403), WARP does not wait the 3 minutes: with `profile.check_on_reject` (on by
default) it asks the API about the device at once, at most once per
`profile.reject_check_interval` (1 minute), and retires it on the same answers as above. When the
API cannot be reached or says the device is fine, the device stays: the edge refuses some
connects right after enrolment.

**Tunnel.** `mode` picks the tunnel:

- `wg`: WireGuard, the default.
- `awg`: AmneziaWG, with the `awg` settings, or without them those of the `dns-google` noise
  preset. An `awg` block without `mode` means `awg` too.
- `masque`: MASQUE, over HTTP/3 or HTTP/2. A `masque` block (any setting, or `enabled`) without
  `mode` means `masque` too. The scanner then looks for MASQUE endpoints. `server` and
  `server_port` set the MASQUE server.
- `auto`: WARP gets a WireGuard, an AmneziaWG and a MASQUE device, then makes one handshake with
  each tunnel at once (WireGuard with the endpoint's `noise`, AmneziaWG with its `awg` settings, MASQUE with
  its `masque` settings), two tries each within 5 seconds, and runs the fastest that answered.
  Each tunnel has its own device, so the handshakes do not share a key, and they are handshakes
  rather than whole tunnels so the race costs nothing once it is over. When none answers it uses WireGuard, so the scanner and the
  port rotation can still find a way. While it has not been connected for 3 minutes it races
  again (at most every 10 minutes) and moves to another tunnel that answers. `server` and
  `server_port` apply to the WireGuard peer only. Until it has chosen, the display type is
  `WARP · Auto`, with ` 🔍 Searching...` during the race.
  Without a `masque` block, its MASQUE connects as an Aether link does: eight server names in turn, the
  opener, and the data check.

**Data, not only the handshake.** Some networks let the WireGuard handshake through and drop all that follows.
So after the handshake the tunnel downloads 100 KB from Cloudflare by plain HTTP, and only then is it ready
(MASQUE has its own `data_check`). When nothing comes in for 6 seconds, or the download stalls, or the 200 packets after it cut the tunnel off, `auto` goes on
to another tunnel and does not take this one first at the next start; with one mode, the scanner looks for
another endpoint and noise, up to 6 times. A server that refuses or sends less counts as data. A tunnel through
which much goes out and nothing comes in for 10 to 20 seconds is checked again. When no tunnel carries data, `auto`
starts over after 5 seconds, and waits longer each time, up to 5 minutes. A `wg` or `awg` endpoint without the
scanner has nothing to move to and is not checked.

Without `mode`, `awg` and `masque` together are a config error. When the first start fails
(AmneziaWG fails at once when its detour does not work yet), it is tried again in the same way as
registration.

**Peer.** The tunnel uses the profile's IPv4 peer address (its IPv6 one when there is no IPv4
one) and one of its ports, chosen at random. `server` and `server_port` replace them. Without the
scanner and without `server_port`, a port that completes no handshake within 10 seconds is
replaced by the profile's next port; `"rotate_ports": false` turns this off. `fallback_address`
lists other WARP addresses to try, on the same port, when the one in use gets no handshake in 15
seconds (the WireGuard [`fallback_address`](wireguard-hiddify.md)). For every warp endpoint
behind a detour (the extra security hop, WARP in WARP) hiddify-core turns the rotation off and
gives an IPv6 WARP address here, so it tries only the profile's IPv4 address, which needs smaller
packets and works through proxies without IPv6, and then that IPv6 address.

**A peer outside WARP's ranges.** Cloudflare's API now hands some new devices a peer address
outside its WARP ranges (such as `172.66.3.170`), which answers no WireGuard handshake. Dialled
first, it cost the first start 15 seconds, until `fallback_address` was tried. With
`peer_outside_ranges` `last` (the default), when the tunnel dials the profile's peer (without
the scanner, or when the scan found nothing, or behind a detour), such an address is tried last:
the tunnel starts on the first `fallback_address` of the same family that is in WARP's ranges,
or without one on WARP's well-known address (`162.159.192.1`, or `2606:4700:d0::a29f:c001` for
IPv6), then the other fallback addresses, then the profile's address. The race of auto mode
measures the same address. `first` keeps the old order. `server` is always dialled as it is.

**NAT64 (WireGuard in MASQUE).** WARP places the exit of a tunnel in the country of the address
that dials it. A WireGuard or AmneziaWG warp endpoint whose `detour` is another WARP (an Aether
`wg-over-masque` link, or the extra security hop over a MASQUE profile) is dialled from the outer
tunnel's address, which carries your country, so it exits in your own country. With `nat64`,
such an endpoint dials its IPv4 peer as `[prefix::a.b.c.d]:port` through a public NAT64 gateway
abroad: Cloudflare sees the gateway's IPv4 address, and the exit is in the gateway's country.

- It applies only with `detour` set, in mode `wg` or `awg` (and their legs in `auto`), without
  `server`. A config error is given for an unknown mode, country or a prefix that is not a /96;
  a warning when the block cannot apply (no detour, `server` set).
- In mode `masque` behind a `detour` (MASQUE in MASQUE, an Aether `mim` link with `nat64`) the
  MASQUE peer goes through a NAT64 the same way, so the inner tunnel exits in the gateway's
  country. Its peer is the device's IPv4 MASQUE endpoint (HTTP/2's for `vhttp` `h2`) or an IP
  `server`. MASQUE has no fallback addresses: it dials the first gateway that answered (and
  `auto` dials directly when none does). `nat64.mtu` does not apply, and `masque.use_ipv6`
  turns it off with a warning.
- The built-in gateways come in tiers, tried in order: NL `2a00:1098:2b::1:0:0/96` and GB
  `2a00:1098:2c::5:0:0/96`; FI `2a01:4f9:c010:3f02:64::/96`; US `2602:fc59:11:64::/96` and
  `2602:fc59:b0:64::/96`. Within a tier each device starts at another gateway (by a hash of the
  device id), so users spread across them. `countries` keeps the gateways of those countries;
  `prefixes` adds your own after them. The gateway the last tunnel connected through is tried
  first.
- Before the tunnel starts, each gateway is probed through the detour, all at once: a TCP
  connection to `probe_address` embedded in its prefix, within `probe_timeout`. The first that
  answered becomes the peer and the others that answered its fallback addresses (tried in turn
  after 15 seconds with no handshake). In `auto` mode the profile's peer itself and
  `fallback_address` follow, dialled directly. When no gateway answers (a detour without IPv6),
  `auto` dials directly and warns that the exit is in your own country; `only` dials the gateways
  anyway and never directly, so it fails rather than shows your country, and it does not use
  `fallback_address`.
- An IPv6 peer is replaced by WARP's well-known IPv4 address, as a NAT64 carries IPv4 only.
- IPv6 costs 20 bytes more per packet, so the tunnel's MTU is capped at `nat64.mtu` (1200, which
  with the WireGuard headers fits a 1280 MASQUE tunnel).
- The gateways are run by third parties. They cannot read the tunnel, but they see its timing and
  volume, and may disappear. That is why it is off unless set. The exit country is not checked
  after the handshake.

**Connected state.** The peer gets a keepalive every 25 seconds, as in the WARP apps, so the
handshake stays fresh while the path works. `persistent_keepalive_interval` changes it, for a
mobile NAT that forgets a UDP flow sooner. It is at most 50 seconds: WireGuard renews the handshake
only when it sends, 120 seconds after the last one, so a longer keepalive would let the handshake
age past the 3 minutes of the ready check; a larger value is lowered to 50 with a warning. WARP counts as connected (no "Connecting...") only
while the last handshake is less than 3 minutes old; through a detour that stops working, it
shows as connecting again. Over MASQUE, it counts as connected while it has a connection to the
server.

**Status and display type.** The type shown for the endpoint names the tunnel:
`WARP · WG`, `WARP · AWG` or `WARP · MASQUE`; then, once the scanner has chosen,
` · 🔍 <address:port>` or ` · 🔍 Not found`. The status is not in the type; the app shows it
from the status the core sends, as for every outbound and endpoint:

| Status | When |
|---|---|
| registering | A device is being registered. |
| searching | The scanner looks for an endpoint that answers. |
| connecting | It has not connected yet. |
| reconnecting | It was connected and the peer stopped answering. |
| failed | The config cannot work (a profile without peers, MASQUE not in the build); the type then ends with why, `: <error>`. |
| ready | It carries traffic. |

For example `WARP · MASQUE · 🔍 162.159.198.1:443`, or, failed, `WARP · WG: <error>`.

**Waiting for the detour.** Naming the network, the race of auto mode, the scanner and the
handshakes all go through `detour`. When it does not carry traffic yet, as with WARP in WARP,
whose inner WARP starts together with the outer one, each of them fails at once. So once WARP has
its devices (they are registered without `detour`), it waits until the detour is ready. For a
group it waits for the member the group uses now, through nested groups. A lazy detour at rest
says it is ready, so WARP holds it while it waits: it is created and connects then. While the
detour is registering or searching, WARP waits for as long as that takes, since nothing gets
through it meanwhile. While the detour is connecting, WARP waits at most 30 seconds, then connects
through it as it is, because some proxies connect only at their first connection. It does not
wait for a detour that failed. Meanwhile its dials fail with `waiting for its detour <tag>`, and
the log says when the wait starts and ends. While the detour is down, auto mode does not count the
tunnel in use as failed, and the port rotation does not move to the next port.

**Group detour.** When `detour` is a group (a selector, URL test or balancer), WARP follows the
member it resolves to, through nested groups. The WireGuard or AmneziaWG socket, or the MASQUE
connection, would otherwise stay on the member the group left. How WARP moves depends on who
moved the group:

- **The user moved a selector:** WARP reconnects through the new member at once, and in auto mode
  races the tunnels again.
- **The group moved by itself** (a URL test, a balancer, a fallback): WARP moves at most every 30
  seconds, and joins the moves in between; a group that comes back to its member before then
  changes nothing. It moves at once when the member it left had failed its last test, or when
  WARP is not connected. Then it opens a new tunnel through the new member next to the one in use
  (in auto mode, after a new race), and moves traffic to it only once it connects, within 25
  seconds; when it does not connect, the old tunnel stays.

The standalone `masque` outbound follows the same rules, and reconnects its tunnel.

**Noise.** Before each handshake initiation, the device sends `count` fake packets, with a
random `delay` between them. In the default mode each packet is a short header and `size`
random bytes. In `quic` mode the first packet carries the ClientHello for `sni`, and the others
carry PING frames, as QUIC retransmissions would. Noise applies to the WireGuard mode. With
`awg`, AmneziaWG's own junk settings are used instead.

**Handshake recovery.** After 3 unanswered handshake initiations, when there is no working
session, the device reopens its socket on a new source port. It also does this when it gives up
on a handshake. This happens at most once every 90 seconds. A set `listen_port` is kept.

**Scanner.** With `scanner.enabled`, WARP looks for an endpoint (address and port) that
answers before it connects:

- Each probe is a real WireGuard handshake made with the profile's keys, sent after the
  configured noise, through the endpoint's own dialer. `detour` and interface binding apply.
- Endpoints are tried in this order: the endpoints known on this network, by score; then
  endpoints that scored well on other networks; then random addresses in `cidrs` on `ports`;
  then endpoints at the lowest score (-10) last.
- An endpoint that answers slower than `max_rtt` counts as a failure.
- The scan ends when an endpoint with a score of 3 or more answers, or when 4 endpoints have
  answered. Among the answers, the higher score wins, then the lower round-trip time.
- The endpoints that failed lose a point only when another endpoint answered in the same scan:
  when none answers, the network (or the noise) is to blame, not the endpoints.
- IPv4 and IPv6 ranges are both scanned when the network has a global address of that family.
  When one family is unreachable, it is skipped for the rest of the scan.
- If no endpoint answers, WARP uses the profile's endpoint.
- The scanner is off when `server` is set.

**Scores.** Each endpoint has a score from -10 to 10 on each network:

- An answer adds 1, up to 10. An answer from a negative score sets it to 1.
- A failure takes 1, at most once an hour, so one outage costs one point.
- Only an endpoint that answered on the network before is marked down. The ranges hold millions
  of address and port pairs, so a random endpoint that failed is all but never drawn again: it is
  not recorded, and the book keeps its room for endpoints that work.
- An endpoint that answered in the last 7 days never drops below -5.

The same score rates the noises and the tunnels of auto mode, which are drawn by it (see
[WARP scanner and noise](warp-scanner.md#ratings)).

Scores are kept in the cache file when `cache_file` is enabled. A network not seen for 30 days
is forgotten, and each network keeps its best 128 endpoints and 512 address blocks.

**Network names.** A network is named by the type of the default interface (Wi-Fi, cellular,
ethernet), plus the country and the /16 (IPv4) or /32 (IPv6) of the public address. The public
address comes from `https://www.cloudflare.com/cdn-cgi/trace`, or from
`https://www.speedtest.net/cdn-cgi/trace` when the first does not answer. The request goes
through the endpoint's dialer. This keeps a carrier's address pool, or an ISP that changes your
address, as one network. The Wi-Fi name is not used, because reading it needs a location
permission. When neither trace answers, the interface type alone names the network.

**Failover.** With the scanner on, WARP checks the endpoint in use:

- after a network change (it waits 2 seconds, then names the new network), and
- every minute, when traffic goes out but no handshake has completed for 3 minutes.

The check probes the endpoint in use twice. If it answers, its score goes up. If not, WARP scans
again without it. When another endpoint answers, the one in use loses a point, and WARP starts a
new inner WireGuard endpoint on the best answer, switches traffic to it, and then closes the old
one. If the scan finds nothing, WARP keeps the current endpoint, and its score stays. The first handshake of each endpoint also counts as an answer.

## Configuration

```json
{
  "experimental": {
    "cache_file": {
      "enabled": true,
      "store_warp_config": true
    }
  },
  "endpoints": [
    {
      "type": "warp",
      "tag": "warp",
      "noise": {
        "fake_packet": {
          "enabled": true,
          "mode": "quic",
          "count": "2-4",
          "delay": "10-30"
        }
      },
      "scanner": {
        "enabled": true
      }
    }
  ],
  "route": {
    "final": "warp"
  }
}
```

### Endpoint fields

| Field | Type | Default | Meaning |
|---|---|---|---|
| `profile` | object | | How to get the WARP account. See below. |
| `unique_identifier` | string | the tag | Key of the saved profile and scores in the cache file. |
| `server` | string | profile's peer | Peer address to use instead of the profile's. Turns the scanner off. |
| `server_port` | number | a profile port | Peer port to use instead of the profile's. |
| `noise` | object | off | Fake packets before each handshake. See below. |
| `awg` | object | | AmneziaWG settings (`jc`, `jmin`, `jmax`, `s1`–`s4`, `h1`–`h4`, `i1`–`i5`). When any is set, the tunnel uses AmneziaWG instead of WireGuard. |
| `mode` | string | from the blocks | `wg`, `awg`, `masque`, or `auto` (the fastest that answers). See How it works. |
| `masque` | object | | MASQUE settings. When any is set, or `enabled`, the tunnel uses MASQUE instead of WireGuard. See below. Needs the `with_masque` build tag. |
| `scanner` | object | off | Endpoint scanner and failover. See below. |
| `mtu` | number | WireGuard default | Tunnel MTU. |
| `mtu_discovery` | bool | `true` | [MTU discovery](wireguard-hiddify.md) of the WireGuard or AmneziaWG tunnel. `false` keeps `mtu`. |
| `rotate_ports` | bool | `true` | Without the scanner and `server_port`, try the profile's next port when the one in use gets no handshake. |
| `fallback_address` | list of IPs | none | Other WARP addresses, tried in turn on the same port when the one in use gets no handshake (WireGuard and AmneziaWG). |
| `peer_outside_ranges` | string | `last` | Where a profile peer address outside Cloudflare's WARP ranges goes: `last` (after a WARP address) or `first` (the old order; `keep` is the same). See "A peer outside WARP's ranges". |
| `nat64` | object | off | Dial the WireGuard or AmneziaWG peer, or in mode `masque` the MASQUE peer, through a public NAT64 when `detour` is set. See below. |
| `persistent_keepalive_interval` | number (seconds) | `25` | Keepalive of the WireGuard or AmneziaWG peer, at most `50`. |
| `system` | bool | `false` | Use a system interface, as in the `wireguard` endpoint. |
| `name` | string | | Interface name when `system` is on. |
| `listen_port` | number | random | Local UDP port. |
| `udp_timeout` | duration | | UDP NAT timeout, as in the `wireguard` endpoint. |
| `workers` | number | | WireGuard worker count, as in the `wireguard` endpoint. |
| `private_key`, `interface`, `peers` | | | A complete WARP profile in Cloudflare's format. When given, no account is registered. An incomplete one is not used: a warning says what is missing, and a saved device is taken or a new one is registered. |

Dial fields (`detour`, `bind_interface` and the rest) apply to the tunnel, the scanner probes
and the network name check.

### `profile`

| Field | Type | Default | Meaning |
|---|---|---|---|
| `private_key` | string | random | WireGuard private key for the new account. |
| `license` | string | | WARP license key to apply to the new account (for example WARP+). |
| `id`, `auth_token` | string | | An existing device. With both, the device is fetched instead of registered, and `private_key` is required: it must be the device's own key. |
| `detour` | string | direct | Outbound or endpoint tag used first to reach Cloudflare's API for registration; the others are tried after it. |
| `recreate` | bool | `false` | Register a new device at each start instead of taking a saved one. |
| `check_on_reject` | bool | `true` | When the edge refuses a pooled MASQUE device, ask the API about it at once and retire it if it is gone. `false` waits for the check after 3 minutes, as before. |
| `reject_check_interval` | duration | `1m` | Least time between two such checks. |

### `nat64`

| Field | Type | Default | Meaning |
|---|---|---|---|
| `mode` | string | `off` | `off`; `auto`: the gateways that answer, then the peer directly; `only`: the gateways, never directly. Empty is `only` when `countries` or `prefixes` is set, otherwise `off`. |
| `countries` | list of strings | all built-in | Built-in gateways to use, by country: `NL`, `GB`, `FI`, `US`. An unknown country is a config error. |
| `prefixes` | list of strings | | Your own NAT64 /96 prefixes (no length means /96), tried after those of `countries`. |
| `probe_timeout` | duration | `4s` | How long the probe of each gateway through the detour waits. |
| `probe_address` | string | `1.1.1.1:443` | IPv4 address and TCP port the probe connects to through each gateway. |
| `mtu` | number | `1200` | The tunnel's MTU is capped at this while a gateway is used. |

```json
{"type": "warp", "tag": "inner", "mode": "wg", "detour": "outer-masque", "nat64": {"mode": "auto"}}
```

### `masque`

An empty `masque` object is dropped when the config is read, so write `"masque": {"enabled": true}`
to use MASQUE with every default.

| Field | Type | Default | Meaning |
|---|---|---|---|
| `enabled` | bool | `false` | Use MASQUE with every default. |
| `vhttp` | string | `auto` | `h3`, `h2`, or `auto` (HTTP/3, falling back to HTTP/2). |
| `server_name` | string | `consumer-masque.cloudflareclient.com` | TLS server name. |
| `use_ipv6` | bool | `false` | Use the IPv6 endpoint. |
| `tls` | object | | `insecure`, `cipher_suites`, `curve_preferences`, `fragment`, `fragment_fallback_delay`, `record_fragment`, `kernel_tx`, `kernel_rx`, `ech`. `ech` takes `enabled`, `config` and `query_server_name`: the ClientHello then carries an encrypted config list. WARP publishes no config of its own and rejects the public one, so a rejection falls back to a plain handshake, which the pinned peer key still verifies. |
| `udp_keepalive_period` | duration | `30s` | QUIC keepalive. |
| `udp_initial_packet_size` | number | | First QUIC packet size. |
| `reconnect_delay` | duration | | Wait between connect attempts. |
| `device` | object | | A device enrolled elsewhere, used before the saved devices and registering: the fields of the `masque` outbound's [`device`](warp-masque.md#device). A device that cannot work (a key that does not parse, no address) fails the config. See "Devices" above for a device Cloudflare refuses. |

The endpoint's `mtu` (1280 to 9000 over MASQUE), `udp_timeout`, `scanner`, `server`,
`server_port` and dialer fields apply too. `noise`, `listen_port`, `workers`, `system` and `name`
are WireGuard settings and are not used.

### `noise.fake_packet`

Ranges take a number (`5`), a string (`"5-10"`) or an object (`{"from": 5, "to": 10}`).

| Field | Type | Default | Meaning |
|---|---|---|---|
| `enabled` | bool | `false` | Send fake packets. |
| `count` | range | | Number of packets before each handshake. Nothing is sent when it is 0. |
| `delay` | range | | Wait between packets, in milliseconds. |
| `mode` | string | `""` | `quic` sends real QUIC Initial packets. `raw` sends `size` random bytes with no header, as Xray's random noise and AmneziaWG's junk. Empty sends random packets after a short header. |
| `packets` | list of strings | | Sent first, in order, as they are: templates in the AmneziaWG `i1`–`i5` syntax (`<b 0xHEX>` bytes, `<r N>` random bytes, `<rc N>` random letters and digits, `<rd N>` random digits, `<t>` the Unix time, `<qi SNI>` a QUIC Initial). A template that cannot be built fails the config. |
| `sni` | string | `www.google.com` | Server name in the QUIC ClientHello. Only for `quic` mode. |
| `size` | range | | Random bytes in each packet. Needed in the default mode. Not used in `quic` mode. |
| `header` | bytes (base64) | | Bytes to pick the first byte of each packet from. Not used in `quic` mode. |
| `no_modify` | bool | `false` | Send packets as they are, without the changes the WireGuard connection makes to its packets. `quic` mode always sends them as they are. |

### `scanner`

| Field | Type | Default | Meaning |
|---|---|---|---|
| `enabled` | bool | `false` | Scan for an endpoint that answers, and fail over. |
| `ports` | list of numbers | profile's ports, or a built-in list of WARP ports | The only ports tried, on random addresses and on endpoints that worked before. |
| `cidrs` | list of prefixes | Cloudflare's WARP ranges | Ranges to pick random addresses from. |
| `max_rtt` | duration | `1s` | Slowest handshake accepted. |
| `timeout` | duration | `2s` | How long one probe waits for an answer. |
| `count` | number | `64` | Most endpoints tried in one round of a scan. Known endpoints are always tried. |
| `concurrency` | number | `8` on Android and iOS, `32` elsewhere | Probes run at once. MASQUE: `4` for all the outbounds together, unless set. All the scans of the process together run at most 32 (phones) or 128 (desktops). |
| `search_noise` | bool | `false` | Also look for noise that gets through. See below. |
| `noise_presets` | list of strings | all presets | The presets `search_noise` tries, in order. |
| `search_timeout` | duration | `1m` | How long a search goes on, round after round, before it gives up and offers a deep search. A deep search has no limit or a long one: below zero, a deep search from the start; above `3m`, a deep one with that limit. |
| `deep_concurrency` | number | twice `concurrency` | Probes a deep search runs at once. |
| `block_bits_ipv4` | number | `24` | Size of the IPv4 blocks rated on each network. |
| `block_bits_ipv6` | number | `48` | Size of the IPv6 blocks rated on each network. |

**Noise search.** With `search_noise`, when no endpoint answers with the configured noise, the
scan is tried again with each noise preset, on at most 16 endpoints each, and the first preset
that gets an answer is used: as the WireGuard noise, or with `awg` as the junk and special
packets (`jc`, `jmin`, `jmax`, `i1`–`i5`; the other `awg` settings are kept). The preset is
remembered for the network in the cache file and tried first there next time. The presets come
from WARP configs that work:

| Preset | What it sends before the handshake |
|---|---|
| `xray-random` | 5 random packets of 5 to 10 bytes, 2 to 5 ms apart, as Xray's WARP noise |
| `quic` | 2 to 4 QUIC Initials for `www.google.com` |
| `dns-google` | DNS queries for `google.com` (A, AAAA, HTTPS), then 6 junk packets of 56 to 160 bytes |
| `dns-cloudflare` | DNS queries for `cloudflare.com` (A, AAAA), then 9 junk packets of 81 to 224 bytes |
| `dns-www-cloudflare` | DNS queries for `www.cloudflare.com` (A, AAAA), then 6 junk packets of 43 to 109 bytes |
| `quic-mimic` | a QUIC Initial and a short-header packet, then 4 junk packets of 60 to 199 bytes |
| `sip` | a SIP `INVITE` and its `100 Trying`, then 10 junk packets of 42 to 224 bytes |
| `stun` | 2 STUN Binding Requests, then 4 junk packets of 40 to 120 bytes |

The probe sends what the device sends: the configured noise, or with `awg` its junk and special
packets.

With MASQUE, the noise searched is the TLS server name: the configured `masque.server_name` and
the `tgju` (`tgju.org`) and `speedtest` (`www.speedtest.net`) presets, for a filter that blocks
the default `consumer-masque.cloudflareclient.com` (see
[WARP scanner and noise](warp-scanner.md#masque-the-server-name-as-noise)).

The default ranges are `162.159.192.0/24`, `162.159.193.0/24`, `162.159.195.0/24`,
`188.114.96.0/24` to `188.114.99.0/24`, `2606:4700:d0::/64` and `2606:4700:d1::/64`, then the
wider ranges WARP endpoints were also seen in: `162.159.192.0/21`, `188.114.96.0/20`,
`8.6.112.0/24`, `8.34.70.0/24`, `8.34.146.0/24`, `8.35.211.0/24`, `8.39.125.0/24`,
`8.39.204.0/24`, `8.39.214.0/24`, `8.47.69.0/24`, `2606:4700:100::/48` and `2606:4700:d0::/48`.
The ranges take turns, drawn by their rating on the network, and a new address comes from a walk
of the range, so the narrow ranges, which answer most, keep their share of the tries next to the
wide ones. See [WARP scanner and noise](warp-scanner.md#search-and-deep-search) for the search
time, the deep search and the block ratings.

Notes:

- The endpoint needs the `with_wireguard` build tag, and `awg` needs `with_awg`. Both are in the
  default tags.
- The profile and the scores live in the cache file. Without `cache_file`, each start registers
  a new account and the scanner starts with no history.
- The tunnel starts in the background. Until it has a tunnel, connections fail with what it is
  doing, for example `WARP is not connected yet, registering a device`, or with `WARP failed: ...`
  when it cannot work as configured. Why its last attempt failed is logged and is the endpoint's
  status error, which the app shows as the proxy's error; it is not in the connections' errors,
  which other endpoints keep (hiddify-app#2874).
- If registration or the first start fails, the error is logged and it is tried again until it
  works or the endpoint closes.

## Sources and credits

Parts of this feature come from these projects. Thanks to their authors.

- [kyochikuto/sing-box-plus](https://github.com/kyochikuto/sing-box-plus): the WireGuard probe of the endpoint scanner is adapted from it.
- [amnezia-vpn/amneziawg-go](https://github.com/amnezia-vpn/amneziawg-go): the AmneziaWG mode.
- [XTLS/Xray-core](https://github.com/XTLS/Xray-core): the `xray-random` noise.
- [Leadaxe/sing-box-lx](https://github.com/Leadaxe/sing-box-lx): the MASQUE `vhttp` auto mode and endpoint failover follow it.

Related projects:

- [ViRb3/wgcf](https://github.com/ViRb3/wgcf): an unofficial WARP client and account registration.
- [bepass-org/warp-plus](https://github.com/bepass-org/warp-plus): WARP with an endpoint scanner and Psiphon.
- [Diniboy1123/usque](https://github.com/Diniboy1123/usque): an open reimplementation of WARP's MASQUE protocol.
- [shtorm-7/sing-box-extended](https://github.com/shtorm-7/sing-box-extended): also has WARP.

## See also

- [WARP scanner and noise](warp-scanner.md): how the scanner, noise, the noise search and auto
  mode work together
- [WARP over MASQUE](warp-masque.md)
