# WireGuard: Hiddify additions

[All Hiddify features](../index.md){ .hi-back }

Hiddify adds a few things to the upstream WireGuard endpoint (`"type": "wireguard"`): fake
"noise" packets before each handshake, a user name per peer, automatic recovery when the UDP
socket stops working, and UDP fragmentation turned on by default. Everything else in the endpoint
works as in upstream sing-box and is documented there. This page covers only the Hiddify parts.

## Why use it

- **Noise** helps when a network blocks WireGuard by its first packet. It works with any normal
  WireGuard server, because the server simply drops the fake packets.
- **Peer user names** give per-user stats and `auth_user` route rules when you run WireGuard as a
  server.
- **Recovery** brings the tunnel back on its own after the device sleeps, the NAT mapping expires
  or the network drops the flow, instead of waiting for a network change.
- **UDP fragmentation** keeps WireGuard working inside another tunnel with a smaller MTU.

## How it gets past filtering

Many filters look only at the first few packets of a UDP flow. If those do not look like a
WireGuard handshake, the flow is let through or classified as something else. With noise turned
on, the client sends a few fake packets to the server before every handshake initiation:

- In the default mode the packets are random bytes with a header that looks like the start of a
  QUIC packet.
- In `quic` mode the packets are real QUIC version 1 Initial packets to the name you set in `sni`.
  A filter that decrypts QUIC Initials (anyone can, the keys come from the packet itself) finds a
  valid TLS 1.3 ClientHello for that name with ALPN `h3`. The flow then looks like the start of an
  HTTP/3 connection.

Noise does not change the WireGuard packets themselves. A filter that reads the whole flow can
still find the handshake after the noise. For that case, use [AmneziaWG](amneziawg.md).
Noise also does not help when UDP is blocked.

## How it works

### Noise

- Before each handshake initiation, including retries, the client sends `count` fake packets,
  waiting `delay` milliseconds between them. Then it sends the handshake.
- In the default mode each packet is: one byte picked at random from `header` (if set), the bytes
  `00 00 00 01 08`, 8 random bytes, the bytes `00 00 44 D0`, then `size` random bytes.
- In `quic` mode the first packet carries the ClientHello and the rest carry PING frames, as QUIC
  retransmissions would. Each packet is padded to at least 1200 bytes. `size` and `header` are not
  used.
- In `raw` mode each packet is `size` random bytes, with no header, as Xray's random noise and
  AmneziaWG's junk packets.
- `packets` are sent first, as they are: templates in the AmneziaWG `i1`–`i5` syntax, such as a
  DNS query (`<r 2><b 0x0100…>`) or a SIP `INVITE`, so the special packets of AmneziaWG configs work
  as plain WireGuard noise too.
- A `mode` that names a [noise preset](warp-scanner.md#noise-presets) (`sip`, `dns`, `stun`,
  `random`, `quic-mimic`, `dns-cloudflare`, ...) sends that preset: its packets, then its junk.
  `count`, `size`, `delay` and `sni` set next to it win, and `packets` follow the preset's. `quic`
  without a `count` sends 2 to 4 Initials, as the `quic` preset.
- For a peer given by domain, the noise goes to every resolved address of that domain.
- A noise packet that fails to send is logged and skipped; it never stops the handshake.

### Peer user names

WireGuard accepts a packet from a peer only when its source address is in that peer's
`allowed_ips`. So the source address of a connection tells which peer sent it. When a peer has a
`name`, connections from its addresses get that user name, the same as a user of a VLESS or Trojan
inbound. So do flows forwarded packet by packet (ICMP, traffic to another endpoint) and DNS queries
the endpoint hijacks. When `allowed_ips` of named peers overlap, the most specific prefix wins.

### Recovery

The endpoint runs on sing-box's own WireGuard, [sing-wireguard](https://github.com/SagerNet/sing-wireguard), in Hiddify's copy
(`replace/sing-wireguard`). It does this:

- **New port after failed handshakes.** A handshake that keeps failing from the same socket rarely
  recovers. After 3 unanswered initiations (about 15 seconds) while the peer has no valid session,
  after one when the session left what was sent unanswered for 15 seconds (20 seconds after a filter cut
  the flow), or when a handshake cycle gives up, the socket is reopened on a new random port, which gives a
  new UDP flow. A configured `listen_port` is kept. This happens at most once every 90 seconds.
- **Reopen when receiving fails.** A socket that returns an error is reopened, at most once a second.
- **Reopen when opening failed.** When the socket cannot be opened (no usable interface yet, or the port is taken), the core starts
  anyway, and the next connection or network change tries again.
- **A new handshake when WARP refuses the session.** WARP says so when the client's port changed; the tunnel does not wait 15 seconds
  to notice.
- **IPv4 kept without IPv6.** When the endpoint opens its own sockets (no `detour`) and the IPv6
  socket cannot be opened (IPv6 off, or no IPv6 on the bound interface), the endpoint keeps
  working on IPv4. Before, it did not start.
- **Bounded waits.** Dialing the UDP connection through a `detour` gives up after 15 seconds and is
  retried, so a hung detour does not block the tunnel. TCP connections through the tunnel give up
  after 15 seconds instead of about a minute.

### Fallback addresses

A peer can often be reached at more than one address (WARP at IPv4 and IPv6 ones), and the path
may carry only some of them: a network or proxy without IPv6, or a tunnel too small for IPv6's
larger packets. With `fallback_address`, when packets went out but no handshake came back in 15
seconds, the endpoint sends to the next address, and so on in turn; an idle endpoint is left
alone. When the path changes (the detour's connection is made again, the network changes), it
starts again from the peer's own address, the preferred one. It works with or without a
`detour`. hiddify-core puts an IPv6 WARP exit hop on an IPv4 address and keeps the IPv6 one here.

### Port rotation

Some filters let a UDP flow carry a while and then drop it. With `port_rotation`, the tunnel makes a new handshake from a new
local port after that many packets on one port, so each flow stays short. The server learns the new port from the handshake
and needs no change. The traffic goes on over the old port until the new one is ready. Handshakes are at least 40 ms
apart, so on a fast line some more packets than that use one port; begin with a few thousand. The noise goes out on each new port too. When a flow is cut before its time, which shows
as a second without an answer, the tunnel moves to a new port at once.

It is `wrotation` in GFW-knocker's Xray-core, and that name works here too. It is not for AmneziaWG, nor for the `warp`
endpoint, which has its own way to leave a flow that was cut.

### UDP fragmentation

The endpoint now lets the system fragment its UDP packets, as official WireGuard does. Before, the
"don't fragment" flag was set, so a packet larger than the path MTU (for example WireGuard inside
another tunnel) was dropped. Set `"udp_fragment": false` to get the old behavior.

### MTU discovery

An endpoint works only when every layer under it carries its packets: the network, and the
`detour` when there is one (WARP in WARP, or WireGuard through a proxy). A packet too large for one of them is lost without a word, and
connections stall on their first full-size packet.

- When the endpoint starts, and whenever its path may have changed (the network changed, or its
  connection through the detour was made again because the detour's selector switched or the
  socket was recovered), it sends ICMP
  echo requests through the tunnel to `1.1.1.1` (`2606:4700:4700::1111` without an IPv4 address),
  each as one tunnel packet of its size: first one of 576 bytes (1280 for IPv6), until it is
  answered, then one of `mtu`. On most paths that one is answered, and the MTU stays as it is.
  Otherwise a binary search over the sizes between them, in steps of 16, finds the largest that
  gets through, and that becomes the tunnel's MTU.
- An echo request is lost for other reasons than its size: the target and the routers on the way
  answer only so many a second, and a busy tunnel drops packets. So each request goes out with
  one of the smallest size, and a size counts as too large only when, three times, it is lost and
  the small one is answered. A try in which neither is answered tells nothing and is made again,
  and when the path stops answering altogether the search ends with what it knows. All sizes used
  to go out at once, and of a burst of fifty some were always lost: the MTU came out anywhere from
  1120 to 1408 on a path that carried 1420, and the connections were closed each time.
- On a new path it first drops its session keys and starts a handshake, as WireGuard does when a
  peer's endpoint changes. Otherwise the server keeps sending to the old path for about 15
  seconds.
- When the MTU is lowered, the TCP connections made through the endpoint before are closed, so apps
  reconnect with packets that fit: the server side of such a connection would keep sending
  packets that are lost. A packet larger than the MTU is answered with ICMP "packet too big", as
  a router on the path does.
- When even the smallest request has no answer (a server that drops ICMP, or no route to the
  target), the MTU stays as configured. Discovery never raises the MTU above `mtu`, so set `mtu`
  to the largest value the first layer can carry.
- It is on by default, with or without a `detour`; `"mtu_discovery": false` turns it off. It does
  not run with `"system": true`.

### More than one peer

Since sing-box 1.15.0-beta.6 a peer can have a `tag`, and an outbound reference can name it: `{"tag": "wg-out", "peer": "home"}` in a
rule's `outbound`, in `final`, in a `detour` or in a group. The peers then have no `allowed_ips`: the endpoint's own tag is the first
peer. `allowed_ips` still works and routes by address, as before; sing-box plans to remove it in 1.17. A config that names a peer this way
cannot be hot reloaded: the core has to restart.

## Configuration

```json
{
  "endpoints": [
    {
      "type": "wireguard",
      "tag": "wg-out",
      "address": ["10.8.0.2/32"],
      "private_key": "<base64 private key>",
      "peers": [
        {
          "address": "203.0.113.10",
          "port": 51820,
          "public_key": "<base64 server public key>",
          "allowed_ips": ["0.0.0.0/0", "::/0"]
        }
      ],
      "noise": {
        "fake_packet": {
          "enabled": true,
          "count": "2-4",
          "delay": "5-15",
          "mode": "quic",
          "sni": "www.google.com"
        }
      }
    }
  ]
}
```

### Noise fields (`noise.fake_packet`)

| Field | Type | Default | Meaning |
|---|---|---|---|
| `enabled` | bool | `false` | Send fake packets before each handshake. |
| `count` | range | none | How many packets to send. Nothing is sent while this is `0`. |
| `size` | range | none | Random bytes per packet, in the default mode. Nothing is sent in the default mode while this is `0`. |
| `delay` | range | `0` | Milliseconds to wait between two fake packets. |
| `mode` | string | `""` | `""` for random packets after a short header, `"raw"` for random packets with no header, `"quic"` for real QUIC Initial packets, or the name of a noise preset: `"sip"`, `"dns"`, `"stun"`, `"random"`, `"quic-mimic"`, `"dns-cloudflare"`, `"dns-www-cloudflare"`. |
| `packets` | list of strings | none | Templates sent first, in order, in the AmneziaWG `i1`–`i5` syntax: `<b 0xHEX>`, `<r N>`, `<rc N>`, `<rd N>`, `<t>`, `<qi SNI>`. A template that cannot be built fails the config. |
| `sni` | string | `"www.google.com"` | Server name in the QUIC ClientHello. Only used with `"mode": "quic"`. |
| `header` | list of bytes | none | Default mode only: each packet starts with one of these bytes, picked at random. Write it as numbers, such as `[192, 193, 194]`, or as a base64 string. |
| `no_modify` | bool | `false` | Default mode only: send the packets exactly as built, without writing the peer's `reserved` bytes into them. `quic` mode always does this. |

A range is written as a number (`3`), a string (`"2-4"` or `"3"`), or an object
(`{"from": 2, "to": 4}`). Both ends are included, and each packet gets a new random value.
`from` must not be larger than `to`.

### Peer field

| Field | Type | Default | Meaning |
|---|---|---|---|
| `name` | string | none | User name for connections from this peer. Stats and `auth_user` route rules see this name. |

### Dialer field default

| Field | Type | Default | Meaning |
|---|---|---|---|
| `udp_fragment` | bool | `true` | Let the system fragment WireGuard UDP packets. Upstream's default for this endpoint is `false`. |

### Endpoint field

| Field | Type | Default | Meaning |
|---|---|---|---|
| `mtu_discovery` | bool | `true` | Find the MTU that gets through the layers under the tunnel (see MTU discovery). `false` keeps `mtu`. |
| `fallback_address` | list of IPs | none | Other addresses of the only peer, on its port, tried in turn when the address in use gets no handshake (see Fallback addresses). Needs a single peer given by an IP address. |
| `port_rotation`, or `wrotation` | number | `0` | Packets on one local port before the tunnel goes on from a new one (see Port rotation). `0` is off. Needs one peer with an address, and no `listen_port`. |

### Notes

- The `warp` endpoint takes the same `noise` block and passes it to its WireGuard connection.
- A `wireguard` endpoint with an `awg` block fails to start: use the [`awg` endpoint](amneziawg.md)
  for AmneziaWG obfuscation, or the `awg` block of a `warp` endpoint.
- Noise works with any WireGuard server. The server needs no change.

## Sources and credits

Parts of this feature come from these projects. Thanks to their authors.

- [XTLS/Xray-core](https://github.com/XTLS/Xray-core): the `raw` noise follows Xray's random noise.
- [GFW-knocker/Xray-core](https://github.com/GFW-knocker/Xray-core): the port rotation.
- [reF1nd/sing-box](https://github.com/reF1nd/sing-box): the recovery after a network loss comes from it.

Related projects:

- [amnezia-vpn/amneziawg-go](https://github.com/amnezia-vpn/amneziawg-go): WireGuard with junk packets.

## See also

- [AmneziaWG](amneziawg.md)
- [WARP](warp.md)
- [Paced reads](../paced-reads.md)
