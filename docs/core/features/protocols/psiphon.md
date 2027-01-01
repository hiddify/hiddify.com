# Psiphon

[All Hiddify features](../index.md){ .hi-back }

The Psiphon outbound connects to the Psiphon network through the official Psiphon tunnel core,
built into sing-box. Psiphon runs the servers, so you only need this outbound. It is an
outbound: `"type": "psiphon"` in the `outbounds` list.

## Why use it

- You get a working proxy with no server of your own and no account.
- It is a good last resort when your own servers are blocked: Psiphon keeps many servers and
  many ways to reach them, and updates its server list by itself.
- You can pick the country the traffic leaves from with `egress_region`.

Psiphon is shared by many users. It is often slower than your own server, and it carries TCP
only.

## How it gets past filtering

Psiphon does the work, not sing-box. The tunnel core knows many Psiphon servers and several
obfuscated protocols to reach them. It tries them until one connects, and downloads a signed,
updated server list once it is in. When one server or protocol is blocked, it moves to another.

When Psiphon is the first hop, the built-in tunnel core is a fork (the Shir o Khorshid branch)
that can also front through CDN edges it scans for: the edges of Akamai, Fastly, Cloudflare,
CloudFront, Bunny and others, each with the TLS server names it answers for. A network that
blocks Psiphon's own fronting addresses rarely blocks every edge of every CDN. Hiddify's
[scanner](warp-scanner.md) finds the edges that get through on your network first, with a quick
TLS handshake, and the tunnel core dials those before it walks the rest itself.

It does not help when the network blocks all traffic to the outside, or when every Psiphon
server it knows is blocked and it cannot fetch a new list.

## How it works

- At start, the outbound builds a Psiphon config (see `config` below), opens its data store in
  `data_directory`, and starts the tunnel core in the background. Startup does not wait for the
  tunnel.
- Until the tunnel is up, the outbound shows "Connecting..." and connections through it fail.
  When the first tunnel is up, the mark goes away, and Hiddify's
  [monitoring](../groups/monitoring.md) tests it at once.
- The tunnel core makes its own connections to Psiphon servers. These go through this
  outbound's dial settings (for example `detour`), through a local SOCKS bridge, so they do
  not loop back into your VPN. If you set `upstream_proxy_url`, that proxy is used instead.
- The tunnel core's connections always go through that bridge or proxy, which carries TCP only,
  so in-proxy (WebRTC) protocols are turned off and the QUIC ones are left out. As the first hop
  it tries every other protocol, the CDN fronted ones included. Behind another proxy (a `detour`,
  such as Hiddify's extra security chain, or `upstream_proxy_url`) it tries the TCP protocols,
  with tactics off: that proxy already gets out, so the scanner is off too. A `config` that sets
  `LimitTunnelProtocols` keeps its own list.
- **Protocol mode and tactics** (`protocol_mode`, see [Protocol modes and Conduit](#protocol-modes-and-conduit)):
  `direct` and `cdn` also turn tactics off, as Aether's `--psiphon-mode` does: the tunnel core
  applies its tactics over its config, and they could bring the other protocols back. In `cdn` mode
  the tunnel core's own CDN scan is on, also behind a proxy (with `scanner.sets`), where the
  scanner does not run; in `auto` mode behind a proxy the CDN fronted protocols are named but the
  tunnel core drops them, as it has no CDN scan there. In `direct` mode the scanner still names the
  network and rates the protocols, but probes no edge, and the tunnel core's CDN scan is off.
  `inproxy` keeps its tactics: its brokers come with them.
- **What the tunnel core gets:** when the outbound is created, an info log line says the
  protocols, whether tactics are on, the tunnel core's own CDN scan, and the region, read from the
  final config, so a `config` that changes any of them is shown as it is.
- **Region:** `egress_region` is upper-cased; anything but a two-letter code fails at load (such a
  value matches no server, and Psiphon used to search until it gave up). When the tunnel core lists
  the regions of the servers it knows for the protocols it tries, and the region asked for is not
  among them, a warning names the regions on offer: no tunnel comes up there until a server list
  brings one. Next to other Psiphon outbounds the list may be another's and is not used.
- **Why an attempt failed:** an attempt that ends without a tunnel is logged with the first two and
  the last warning or error notices of the tunnel core (a server list that cannot be fetched, dials
  that time out); errors of the start itself keep their cause. The notices are kept only while the
  outbound is the only Psiphon one, as they do not say whose they are.
- **Server entries file** (`server_entries_file`): a file of server entries, in the form the remote
  server list unpacks to (one hex-encoded entry a line), imported at each start before the tunnel
  core runs, so the first connection does not depend on downloading the server list, which a
  censored network often blocks. A downloaded list is merged over it. A file that does not exist
  fails at load, and one that cannot be read as server entries fails the start. The tunnel core
  does not check these entries' signatures, so the outbound is a ModPsiphon (below).
- **Scanner** (first hop only, unless `scanner.enabled` says otherwise): before the tunnel core
  starts, the scanner names the network (interface type, country and public address range),
  then tries the CDN edges with a TLS handshake that looks like Chrome's, with each set's server
  names and with none. The certificate is not checked: an edge answers a name it does not serve
  with its own certificate and fronts all the same, while a network that filters the name resets
  the handshake. Edges Psiphon connected over on this network come first, then good ones from
  other networks, then the addresses a few names of each CDN resolve to (most addresses of a
  CDN's ranges do not answer), then new ones: each network walks the edges in an order of its
  own and goes on where the last scan stopped. The scan stops once `candidates` edges of each CDN
  could have answered. For each CDN that answered, the tunnel core gets a dial override that
  applies only to the Psiphon servers fronting through that CDN (matched by their fronting
  addresses), with its edges and the server name they answered with: an edge of another CDN
  only answers 400 or 404. Each server of a CDN that answered then cycles through that CDN's
  edges; the tunnel core's own scan, which numbers its candidates across all servers and pairs
  every edge with every server, is off then, and on only when the scanner found no edge. Only the edge Psiphon connects over gains a point on the network: an edge
  that answers TLS may still not front Psiphon. Scores are kept in the cache file, and the
  detected network also names the tunnel core's network, so what worked on Wi-Fi is not tried
  first on mobile data.
- **Last way first** (first hop only): the outbound remembers the way through of the tunnel that
  came up last: its protocol, the CDN edge it fronted through when the protocol is a fronted one,
  and the network. The first attempt of a search (at the start, and after the tunnel core stopped) starts
  the tunnel core at once with it: that protocol first, a dial override for that edge, the
  network's name, for at most 30 seconds, while the scanner names the network and scans the
  edges in the background. When the tunnel comes up, the outbound is ready, and the scan's scores
  serve the next attempts. When it does not, the attempt ends and the search goes on as above,
  with the scan that ran meanwhile. A working tunnel is not dropped for a better edge: the tunnel
  core takes it at its next connect. The tunnel core also tries the server it connected to last
  first, by itself.
- **Search and deep search** (first hop only): the scans and the tunnel core's attempts go on
  for the scanner's `search_timeout` (1 minute); an attempt ends at the end of that time. When
  no tunnel comes up in it, the outbound offers a deep search and goes on trying with its restart
  backoff: the app asks the user, since a deep search may go on for hours and use a lot of
  battery and CPU, and starts it at once, ending the attempt that runs. A deep search gives the
  tunnel core no time limit in its aggressive mode, with more workers, and the scans
  `deep_concurrency` probes. A new network starts a normal search again. `search_timeout` below
  zero is a deep search from the start, and above 3 minutes a deep one with that limit. Behind
  another proxy there is no search time.
- **Only with a network:** before each attempt of the tunnel core, Psiphon waits until the device
  has a network (Wi-Fi or mobile data, not paused); the wait does not count toward the search
  time. A network change while it searches starts the attempt again on the new network.
- **First hop:** Psiphon is the first hop with no `detour`, or with a `direct` one (looked up at
  the start, when every outbound exists), and without `upstream_proxy_url`. Its scanner then
  shares the store of the WARP scanners that reach the network directly (see
  [WARP scanner and noise](warp-scanner.md#search-and-deep-search)): the same scores and
  network name, and one scan for two Psiphon outbounds (one per region) that scan at once.
- **Hot reload:** a changed Psiphon outbound (its region, its scanner) is replaced without a
  restart: the new one starts, then the old one closes, and the new one goes on with the shared
  scores. The tunnel core's data store and notice writer are global; they are shared, counted and
  kept across the replacement (tested: US, then DE, then US again).
- **Protocols by their rating:** each attempt draws 3 protocols, by weight, from all of them, and
  the tunnel core tries those first for the first 20 candidates, then all of them. The weight is
  the protocol's rating on the network: a tunnel that comes up gives its protocol a point, an
  attempt that ends without one takes a point from the 3 it tried first (at most one an hour), and
  a protocol not rated yet weighs 1. While FRONTED-MEEK-CDN-OSSH is not rated, the CDN routes the
  scanner found give it a weight of 4: the tunnel core applies the routes to its CDN protocols
  alone, the way the scanner reached them (TLS on TCP). So the protocols that got through come up
  most, every protocol still has its turn, and the core does not go through all of them before
  the one that works. The CDN sets and the server names are drawn by their rating the same way
  (see [WARP scanner and noise](warp-scanner.md#search-and-deep-search)). In a deep search no
  protocol is tried first: in its aggressive mode the tunnel core dials the first protocols alone,
  for the whole attempt.
- When the network changes, the outbound tells the tunnel core to reconnect.
- When the tunnel core stops (it gives up after `establish_tunnel_timeout`, or fails), it is
  started again after 5 seconds, then twice as long each time, up to every 5 minutes; a
  connection resets the wait. Once it was connected, the longest wait is 30 seconds.
- **Lost tunnel:** the tunnel core first tries to replace it by itself. As the first hop, when it has not
  within 30 seconds (time without a network does not count), it is stopped and a new search starts at
  once with a new scan. Behind another proxy the tunnel core goes on by itself.
- Several Psiphon outbounds can run at once, for example one per `egress_region`. Each keeps its
  downloads in `data_directory/<tag>`; what an earlier version kept in `data_directory` itself is
  moved there. The tunnel core reports its state without saying which outbound it is about, so
  next to other Psiphon outbounds each one checks its own tunnel before it shows as connected.
- Each TCP connection is opened through the Psiphon tunnel to its real destination.
- UDP goes through the tunnel's udpgw channel, the one Psiphon's own VPN apps use: the Psiphon
  server takes it in and sends each datagram from its own UDP socket. All UDP of a tunnel shares
  one channel inside the tunnel's TCP connection, so voice and video calls and games work, with
  more delay and loss handled by TCP instead of the app. A destination given as a domain is
  resolved first, as udpgw carries only IP addresses; DNS on port 53 is answered by the Psiphon
  server's resolver. A Psiphon server can refuse some UDP ports by its traffic rules, and keeps
  at most 32 UDP flows per client, dropping one after 30 seconds idle. The udpgw client is in the
  tunnel core fork, not in upstream Psiphon.
- QUIC (UDP port 443) is refused, as before: over udpgw it is slower than the TCP the browser
  then uses, through the same tunnel. The handshake of a MASQUE tunnel whose
  `handshake_detour` is this outbound is carried ([WARP over MASQUE](warp-masque.md)): it has no
  TCP to fall back to.

## Configuration

```json
{
  "type": "psiphon",
  "tag": "psiphon",
  "egress_region": "DE"
}
```

| Field | Type | Default | Meaning |
|---|---|---|---|
| `config` | string | `""` | A Psiphon config to start from. `"hiddify"` uses the config built into the Hiddify app, if this build has one; otherwise a warning is logged and the defaults are used. Any other value is the Psiphon JSON config, either a `henc://` value sealed for the app public key (anyone can make one with `HiddifyCli config encrypt --mode full`; only builds with the app private key open it) or in base64. Empty means the defaults. |
| `data_directory` | string | `"data/psiphon"` | Where Psiphon keeps its data: each outbound in a folder named after its tag. |
| `egress_region` | string | `""` | Two-letter country code of the exit server, for example `"US"` or `"DE"`, in either case. Empty lets Psiphon choose; any other value fails at load. |
| `server_entries_file` | string | `""` | A file of Psiphon server entries imported at each start; the outbound is then a ModPsiphon. Empty imports none. |
| `propagation_channel_id` | string | `"FFFFFFFFFFFFFFFF"` | Psiphon client identity value. |
| `sponsor_id` | string | `"FFFFFFFFFFFFFFFF"` | Psiphon client identity value. |
| `network_id` | string | `"test"` | Psiphon network ID. With the scanner on and this unset, the network the scanner detects. |
| `client_platform` | string | `"<system>_hiddify"` | Platform string sent to Psiphon, for example `Android_hiddify` or `Windows_hiddify`; Psiphon picks its tactics by it. |
| `client_version` | string | `""` | Version string sent to Psiphon. |
| `remote_server_list_url` | string | Psiphon's public list URL | Where to download the server list. |
| `remote_server_list_download_filename` | string | `"remote_server_list"` | File name for the downloaded list. |
| `remote_server_list_signature_public_key` | string | Psiphon's public key | Key that checks the list's signature. |
| `upstream_proxy_url` | string | `""` | Send Psiphon's own connections through this proxy, for example `socks5://127.0.0.1:1080`. Empty uses the outbound's dial settings. |
| `allow_default_dns_resolver_with_bind_to_device` | bool | `true` | Let Psiphon use the system DNS resolver while bound to a network interface. |
| `establish_tunnel_timeout` | duration | `3m` | How long the tunnel core tries to connect before it gives up. Values under one second count as one second. |
| `server_affinity_grace_period` | duration | `0` (the tunnel core's `1s`) | The head start the server of the last tunnel gets at the next start before the other servers are tried. The tunnel core keeps that server and tries it first, but with a short head start another server usually wins behind a detour or on a slow network, which means another exit IP. A longer head start (for example `10s`) keeps the same server, and so the same exit IP, while it still answers; when it does not, the start is that much slower. A change of `egress_region` drops the remembered server, and Psiphon's server tactics may set their own head start. |
| `scanner` | object | | The CDN edge scanner, below. |
| `protocol_mode` | string | `"auto"` | Which tunnel protocols are tried: `auto` all of them, `direct` only those that dial a Psiphon server directly, `cdn` only those fronted through a CDN, `inproxy` only those relayed by an in-proxy (Conduit) peer. See [Protocol modes and Conduit](#protocol-modes-and-conduit). |
| `inproxy_personal_compartment_id` | string | `""` | The compartment ID of a personal Conduit: only peers with this ID relay the tunnel. Implies `protocol_mode: "inproxy"`. |
| `obfuscated_server_list_root_url` | string | the config's, or Psiphon's | Where the obfuscated server lists (OSL) are fetched from. Another root makes the outbound a ModPsiphon (below). |

### `scanner`

```json
{
  "type": "psiphon",
  "tag": "psiphon",
  "scanner": { "sets": ["psiphon-akamai", "fastly"], "candidates": 2 }
}
```

| Field | Type | Default | Meaning |
|---|---|---|---|
| `enabled` | bool | unset | Turn the scanner on or off. Unset: on when Psiphon is the first hop (no `detour` and no `upstream_proxy_url`), off behind another proxy. |
| `sets` | list of strings | all | The built-in CDN sets to use, for the scanner and the tunnel core's own scan: `legacy-android-overrides`, `curated-fronting`, `psiphon-akamai`, `fastly`, `psiphon-bunny`, `cloudflare`, `cloudfront`, `vercel`, `github`, `google`. |
| `cidrs` | list of IPv4 prefixes | built-in sets | Edges to scan instead of the built-in sets. |
| `server_names` | list of strings | `[]` | TLS server names tried with `cidrs`; each edge is also tried without one. |
| `candidates` | int | `2` | How many answering edges of each CDN go to the tunnel core; the scan stops once that many per CDN set answered. |
| `count` | int | `256` | The most edges probed in one round of a scan. |
| `concurrency` | int | `16` on Android and iOS, `48` elsewhere | Probes run at once. |
| `search_timeout` | duration | `1m` | How long the search goes on before it offers a deep search. Below zero, a deep search from the start; above `3m`, a deep one with that limit. |
| `deep_concurrency` | int | twice `concurrency` | Probes a deep search runs at once. |
| `block_bits_ipv4` | int | `24` | Size of the IPv4 blocks rated on each network. |
| `block_bits_ipv6` | int | `48` | Size of the IPv6 blocks rated on each network. |
| `timeout` | duration | `3s` | How long one probe waits for its handshake. |
| `max_rtt` | duration | `2s` | The slowest handshake accepted. |

The usual dial fields (`detour`, `bind_interface` and the rest) also apply, as described above.
The `network` field is accepted but has no effect: the outbound is TCP only.

For each identity and server list field, the order is: the value set in the outbound, then the
value in `config`, then the default.

### Protocol modes and Conduit

`protocol_mode` keeps a part of the protocols the outbound would try (the first-hop list, the
TCP list behind a detour, or `LimitTunnelProtocols` of `config`):

- `auto` (default): all of them; nothing changes.
- `direct`: the protocols that dial a Psiphon server (`OSSH`, `TLS-OSSH`, `QUIC-OSSH`, unfronted
  meek, ...). The tunnel core's own CDN scan is off.
- `cdn`: the protocols fronted through a CDN (`FRONTED-MEEK-*`, the fork's `FRONTED-MEEK-CDN-*`
  included). The scanner finds the edges as usual.
- `inproxy`: the `INPROXY-WEBRTC-*` variant of each protocol: the tunnel goes through a volunteer
  Psiphon Conduit peer, paired by Psiphon's brokers, over WebRTC. Tactics stay on, since the
  brokers come with them.

In-proxy runs on UDP, and the tunnel core leaves it out while its own connections go through an
upstream proxy. So an in-proxy outbound does not use the SOCKS bridge: the tunnel core dials by
itself, and its sockets are bound to the physical network like sing-box's own (auto detect
interface, the platform's protect on Android and iOS, `default_mark`, the auto redirect mark).
It must be the first hop: a `detour` that is not direct, or an `upstream_proxy_url`, fails when
the outbound starts or loads. The outbound's own dial fields (`bind_interface`, `routing_mark`)
do not apply to it; the route's defaults do.

`inproxy_personal_compartment_id` pairs the outbound with a personal Conduit run by someone the
user knows: the tunnel core then uses only the peers with that ID.

```json
{ "type": "psiphon", "tag": "conduit", "inproxy_personal_compartment_id": "<id from the Conduit>" }
```

A mode that leaves no protocol (for example `cdn` with a `config` limited to `OSSH`) fails when
the outbound loads.

### ModPsiphon: servers or keys that are not Psiphon's own

A share link or a config can set its own server list and the key that signs it
(`remote_server_list_url`, `remote_server_list_signature_public_key`), or its own server and
server-entry key (in `config`), or a file of server entries (`server_entries_file`), whose
signatures nobody checks. Such an outbound then trusts whatever servers that list names, not
Psiphon's. It still works, but:

- its display type is **`ModPsiphon`**, not `Psiphon`, so the user does not take it for the Psiphon
  network;
- it keeps its files apart: `<data_directory>-mod/<id>/<tag>`, where `<id>` is made from its
  server list, keys and server. Servers it learned never mix with Psiphon's, nor with another
  ModPsiphon's, and Psiphon's files are never moved into it;
- a warning is logged when it is created.

Psiphon's own are the defaults and the app's embedded config (`"hiddify"`). A `henc://` or
base64 `config` is not trusted for this: anyone can make one. A link that names Psiphon's own
list and key is plain Psiphon.

## Sources and credits

Parts of this feature come from these projects. Thanks to their authors.

- [Psiphon-Labs/psiphon-tunnel-core](https://github.com/Psiphon-Labs/psiphon-tunnel-core): the official Psiphon tunnel core.
- [CluvexStudio/psiphon-tunnel-core](https://github.com/CluvexStudio/psiphon-tunnel-core) (branch `shirokhorshid`): the fork built in, with the CDN fronted protocols, the CDN fronting scan and its edge lists.
- [CluvexStudio/Aether](https://github.com/CluvexStudio/Aether): the protocol choices as first hop and behind a proxy, the `cdn` and `direct` modes, the region check, the report of tactics from the final config, the notices of a failed start and the server entries file.
- [patterniha/MITM-DomainFronting](https://github.com/patterniha/MITM-DomainFronting): server names in the fork's CDN edge lists.

Related projects:

- [bepass-org/warp-plus](https://github.com/bepass-org/warp-plus): combines WARP with Psiphon.

## See also

- [WARP scanner and noise](warp-scanner.md): the scanner engine, its scores and its walk
- [Monitoring](../groups/monitoring.md)
- [Balancer](../groups/balancer.md)
