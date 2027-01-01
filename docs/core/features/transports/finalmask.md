# finalmask

[All Hiddify features](../index.md){ .hi-back }

`finalmask` applies Xray-core's finalmask masks to the connections an outbound opens. A mask
changes the bytes on the wire: it splits them, adds noise packets, adds headers, or wraps them in
another protocol (DNS, ICMP, a Minecraft-like stream and more). It is the `finalmask` field of the
dial fields, so you can set it on any outbound that dials (and on DNS servers and other places that
take dial fields). The JSON is the same as Xray's `streamSettings.finalmask`.

## Why use it

- To use an Xray server that is set up with finalmask masks: the client must apply the same
  masks, or the server cannot read the traffic.
- To change how a connection looks on the wire without changing the protocol: split the TLS
  ClientHello (`fragment`), send junk UDP packets before a WireGuard or QUIC handshake (`noise`),
  or obfuscate UDP with a password (`salamander`, `tsudoku`). Both work under Hysteria2.

## How it gets past filtering

Filters match on the first bytes and packets of a connection, their sizes and their timing.
Masks change exactly that. `fragment` cuts the ClientHello into small pieces so a filter that does
not reassemble them cannot read the SNI. `noise` sends random packets first, so the real handshake
does not start the flow. Header and wrapping masks make the traffic look like another protocol, or
like random bytes.

Masks that only change sizes and timing (`fragment`, `sni-fragment`, `merge`, `oob`, `mirage`, `ghost`, `noise`) and `tcp-reset` work with any
server. Masks that change the content (headers, `salamander`, `tsudoku`, `webrtc`, `sudoku`, `xdns`, `xicmp`, `xmc`,
`mkcp-legacy`, `realm`) need the same mask on the server, which means an Xray or Hiddify server
configured for it, and so does `proxy-protocol`. `turn` needs only a TURN server: the proxy server sees plain
packets from the relay. `udphop` needs a server that listens on every port it hops to. A mask does not help when
the filter blocks the server's IP address, except two: `xdns` reaches the server through public
DNS resolvers and `turn` through a relay, so the server's own address is never contacted.

## How it works

- `tcp` masks wrap every TCP connection the outbound opens, and `udp` masks every UDP socket and
  connected UDP connection.
- Masks run in list order: the first mask gets the bytes the outbound writes, and the last mask's
  output goes on the wire. Replies pass through them in reverse.
- The masks sit under the protocol and its TLS layer, so they see exactly what would go on the
  wire. With `detour`, they wrap the connection made through the detour outbound.
- The connection is dialed through the masks, as in Xray. A mask that opens sockets of its own
  (`xdns` to its resolvers, `udphop` to each new port, `turn` to its relay) opens them with the
  outbound's dialer, so they take the same `detour`, interface and routing mark as the connection.
  `xdns`, `xicmp`, `udphop` and `turn` replace the socket to the server: they must be the last `udp`
  mask. Two do not: the rendezvous request of `realm` and the Yggdrasil login of `xmc` go over the
  system's own network, so they may not work while a TUN takes all traffic.
- Inbounds take `finalmask` too, with the same JSON as their clients, Hiddify's or Xray's: the `udp`
  masks go on the socket and the `tcp` masks on each accepted connection. `proxy-protocol` has
  to be the last one there, and does what the inbound's `proxy_protocol` does. A WireGuard endpoint with a `listen_port`
  whose peers have no `address` is a server and has them on that port, for the packets of all its peers. With the
  `address` of a peer it is a client: the masks are on its way to the peer, and it does not listen. An AmneziaWG endpoint uses the masks to reach its
  peers only.
- The masks are Xray-core's own code (from Xray-core v26.12.31), except `sudoku`, which Xray had up to v26.12.22, `merge`, `oob` and
  `decoy222`, which come from patterniha's Xray-core, and `ghost` and `tcp-reset`, which come from GFW-knocker's; their behavior and settings follow Xray's documentation for
  `finalmask`. Xray's inbound-only `filter` mask is not available.

## Configuration

A VLESS outbound whose ClientHello is fragmented, and a WireGuard endpoint that sends noise before
each handshake:

```json
{
  "outbounds": [
    {
      "type": "vless",
      "server": "example.com",
      "server_port": 443,
      "uuid": "bf000d23-0752-40b4-affe-68f7707a9661",
      "tls": { "enabled": true, "server_name": "example.com" },
      "finalmask": {
        "tcp": [
          { "type": "fragment", "settings": { "packets": "tlshello", "length": "100-200", "delay": "10-20" } }
        ]
      }
    }
  ],
  "endpoints": [
    {
      "type": "wireguard",
      "tag": "wg",
      "address": ["10.0.0.2/32"],
      "private_key": "...",
      "peers": [{ "address": "203.0.113.1", "port": 51820, "public_key": "...", "allowed_ips": ["0.0.0.0/0"] }],
      "finalmask": {
        "udp": [
          { "type": "noise", "settings": { "noise": [{ "rand": "10-50", "delay": "5-10" }] } }
        ]
      }
    }
  ]
}
```

| Field | Type | Default | Meaning |
|---|---|---|---|
| `finalmask.tcp` | array | — | Masks for TCP connections, in order. |
| `finalmask.udp` | array | — | Masks for UDP, in order. |
| `finalmask.quicParams` | object | — | Accepted so Xray configs load; not used. QUIC protocols have their own options in sing-box. |
| `…[].type` | string | — | Mask type (see below). Case does not matter. |
| `…[].settings` | object | `{}` | The mask's settings, exactly as in Xray. |

Supported mask types:

| Type | `tcp` | `udp` | What it does | Main settings |
|---|---|---|---|---|
| `fragment` | yes | — | Splits the first writes (or the TLS ClientHello) into small pieces with delays. | see below |
| `merge` | yes | — | Holds quick writes and sends them as one, for the first writes of the connection. From patterniha's Xray-core. | see below |
| `oob` | yes | — | Sends each of the first writes with one more byte as TCP urgent (out-of-band) data, which the server drops and a filter may misread. Xray's (patterniha's) `dialMode` `oob.<bytes>`. | see below |
| `decoy222` | yes | — | Sends the first bytes of the TLS ClientHello as a decoy that names an allowed site and is dropped before the server; the real ones follow as a retransmission. No root. Xray's (patterniha's) `dialMode` `Decoy222.<mode>`. | see below |
| `ghost` | yes | — | Shows a filter an allowed server name: five bytes of the TLS ClientHello go out as TCP urgent data, which the server drops, and a filter that counts them reads that name and takes the rest for padding. No root. GFW-knocker's `sniSpoof` method `ghost`. | see below |
| `tcp-reset` | yes | — | Makes a filter forget the connection: a second socket with the same ports is closed with a reset that does not count for the server. No root on Linux and Android, slow to open; Windows needs Npcap. GFW-knocker's `sockopt.tcpReset`. | see below |
| `mirage` | yes | — | Splits the TLS ClientHello into two TLS records, written on their own or in one write, so a filter cannot match the server name. PoriyaVali's Mirage library. | `offset`, `layout` |
| `sni-fragment` | yes | — | Sends the TLS ClientHello in small pieces up to the end of the server name and the rest in one write, with a limit on all the pauses together. Hiddify's own. | see below |
| `fake-ttl` | yes | — | Sends a fake (a ClientHello naming `sni`, or `packet`) before the first write with a TTL too small to reach the server; the kernel then retransmits the real bytes in its place. No root, Linux and Android only. See [SNI spoof without root](../sni-spoof-fake-ttl.md). | `sni`, `packet`, `ttl` |
| `header-custom` | yes | yes | Adds custom bytes the server expects (a fake protocol header). | TCP: `clients`, `servers`, `errors`; UDP: `mode`, `client`, `server` |
| `tsudoku` | yes | yes | Makes the bytes look like another code with a key: TCP and UDP, 1.25 times as many bytes. In Xray from v26.12.31. | see below |
| `sudoku` | yes | yes | The older Sudoku obfuscation, keyed by a password. Xray has it only up to v26.12.22; for a newer server use `tsudoku`. | `password`, `ascii`, `customTable`, `customTables`, `paddingMin`, `paddingMax` |
| `xmc` | yes | — | Makes the stream look like a Minecraft connection. | see below |
| `proxy-protocol` | yes | — | Sends a PROXY protocol header with the client's address first. Put it last in `tcp`. | `version` (`1` or `2`, default `2`) |
| `noise` | — | yes | Sends random or fixed packets before the real ones; a `type` `exp` packet is built from an expression. | `noise` (list of `rand`, `randRange`, `type`, `packet`, `delay`, `gen`, `count`), `reset`, `script` |
| `salamander` | — | yes | Hysteria2's Salamander obfuscation; with `packetSize`, the Gecko variant that also changes packet sizes. | `password`, `packetSize` (at most 2048) |
| `mkcp-legacy` | — | yes | mKCP's old packet headers (`dns`, `dtls`, `srtp`, `utp`, `wechat`, `wireguard`) or its AES-GCM layer. | `header`, `value` |
| `xdns` | — | yes | Carries UDP in DNS queries to the server's domain, through DNS resolvers over UDP, TCP or DoH. | see below |
| `xicmp` | — | yes | Carries UDP in ICMP echo packets. | `ips`, `dgram` |
| `realm` | — | yes | Connects to the peer through NAT hole punching, using STUN servers and a rendezvous URL. | `url` (`realm://` or `realm+http://`), `stunServers`, `tlsConfig` |
| `udphop` | — | yes | Port hopping: moves the UDP flow to another server port, and another local socket, every few seconds or per connection. | see below |
| `turn` | — | yes | Sends the UDP flow through a TURN relay, as a video call does. | see below |
| `webrtc` | — | yes | Makes the UDP flow look like a WebRTC call: STUN, DTLS and SRTP. See [Hysteria2 as a WebRTC call](../protocols/hysteria2-webrtc.md). | `password` |

An unknown type, a TCP-only type in `udp` (or the other way round) or bad settings is a
configuration error that names the mask, such as `finalmask.tcp[0] fragment`.

`fragment` settings:

| Field | Type | Default | Meaning |
|---|---|---|---|
| `packets` | string | — | `tlshello` splits the TLS ClientHello; a range such as `"1-3"` splits those writes of the connection. |
| `length` | range | — | Size of each piece in bytes. |
| `delay` | range | `0` | Wait between pieces in milliseconds. |
| `lengths` | range list | — | One length per piece, in place of `length`. |
| `delays` | range list | — | One delay per piece, in place of `delay`. |
| `maxSplit` | range | — | Largest number of pieces. |

A range is `"from-to"` or a number; a range list is an array of them, or a single one.

`noise` with `"type": "exp"` takes `packet` as an expression of segments: `<b 0x1700>` fixed
bytes in hex, `<r 10-20>` random bytes, `<rc 8>` random letters, `<rd 4>` random digits, `<t>` a
timestamp, `<c>` a counter, `<n>` a nonce. `script` is the path of a local `.lua` file that makes
the packets instead of `noise` (Xray has turned inline scripts off for now).

An item of `noise` can have two more settings, from GFW-knocker's Xray-core:

| Field | Type | Default | Meaning |
|---|---|---|---|
| `count` | number or range | `1` | How many packets the item sends, 1 to 50, with `delay` after each. |
| `gen` | string | — | The kind of packet, in place of `packet` and `type`. Each one is new. Only `quic` and `quicv1` can have `rand` with it. |

| `gen` | Packet |
|---|---|
| `stun` | A STUN check, as a video call in a browser sends. |
| `sip` | A SIP OPTIONS request, as an internet phone sends. |
| `rtp`, `srtp` | The start of an audio stream: at least 3 packets that count up. `srtp` is like a browser's. |
| `quicinit` | A packet of 1200 bytes shaped as a QUIC version 2 Initial. |
| `quic`, `quicv1` | The header of a QUIC version 2 or 1 packet, with `rand` random bytes after it. |

```json
{ "type": "noise", "settings": { "noise": [{ "gen": "srtp", "count": "5-10", "delay": "5-10" }] } }
```

A `wireguard://` link with GFW-knocker's `wnoise=rtp` or `wnoise=srtp` gets this mask, unless it has an `fm=` of its own,
and so do `quicinit`, `quicv1` and a start in hex. In a `masque://` link every `wnoise` is this mask.

`xdns` settings, for the client:

| Field | Type | Default | Meaning |
|---|---|---|---|
| `domains[].names` | string list | — | The server's domains; queries go to their subdomains. Required. |
| `domains[].types` | number list | `[16]` | DNS record types to ask for: 1 (A), 5 (CNAME), 16 (TXT), 28 (AAAA). |
| `domains[].edns0` | number | `0` | EDNS0 UDP size to announce. The same value on the server lets a reply carry more: without it a reply holds about 500 bytes, too few for mKCP segments. |
| `domains[].alphabet` | string | base32 | 32 different letters and digits that names are written with, the same on the server. |
| `domains[].lenLimit`, `labelLimit` | number | `255`, `63` | Longest query name and label. |
| `resolvers[].addrs` | string list | — | Resolvers: `8.8.8.8` or `udp://8.8.8.8:53`, `tcp://9.9.9.9:53`, `https://1.1.1.1/dns-query`. Required. |
| `resolvers[].worker` | number | `32` | Queries in flight per resolver. |
| `resolvers[].tlsConfig` | object | — | TLS of a DoH resolver, as Xray's `tlsSettings`: `serverName`, `alpn` (`["h3"]` for DoH over QUIC), `fingerprint`, `pinnedPeerCertSha256`, `verifyPeerCertByName`, `echConfigList` and the like. Required for `https://`. |
| `resolvers[].quicConfig` | object | — | QUIC settings of a DoH resolver over h3, as Xray's `quicParams`. |
| `extraPoll` | number | `0` | Extra empty queries per write, 0 to 3, so replies come back sooner. |

`xdns` asks each resolver from a new local port every ten queries, as some filters silence a flow of DNS queries.

The settings of earlier Xray versions still load: `"resolvers": ["t.example.com+udp://8.8.8.8:53"]`
becomes the domain `t.example.com` with the resolver `udp://8.8.8.8:53`, and `{"name": ...}` and
`{"type": ..., "addr": ...}` become `names` and `addrs`.

`udphop` settings:

| Field | Type | Default | Meaning |
|---|---|---|---|
| `mode` | string | — | Comma separated: `intervalLocal` changes the local socket, `intervalRemote` the server port on a timer, `perConnRemote` picks a server port per connection. Required. |
| `interval` | range | `30` | Seconds between hops, at least 5. |
| `remotePorts` | port list | — | Server ports to hop between: `"20000-20100,443"`. |
| `remoteIPs` | string list | — | Server addresses or prefixes to hop between as well. |

`turn` settings:

| Field | Type | Default | Meaning |
|---|---|---|---|
| `servers` | list | — | TURN servers: `server` (`turn:host:3478`, UDP only, no `turns:`), `username`, `password`. The next one is tried when one fails. Required. |
| `timeout`, `lifetime`, `idle` | number | Xray's | Times of the request and the relay address, as in Xray. |
| `noChannelBind` | boolean | `false` | Do not use TURN channels, for servers that lack them. |

`xmc` settings; both ends need the same `password`, `profiles`, `paddings` and channels:

| Field | Type | Default | Meaning |
|---|---|---|---|
| `hostname` | string | — | The server name in the Minecraft handshake. |
| `profiles`, `password` | list, string | — | Signed player profiles (`username`, `uuid`, `texturesValue`, `texturesSignature`) and the key. Required without `yggdrasil`. |
| `yggdrasil` | object | — | Log in with a third-party account server in place of `profiles`: `api`, `username`, `password`, `player`. |
| `paddings`, `noPadding` | list, boolean | built in | The start's padding: `length`, `direction` (`c2s`, `s2c`), `delay` in milliseconds. `noPadding` sends none. |
| `dataChannel`, `paddingChannel` | string | `xmc:data`, `xmc:pad` | Names of the plugin channels. |
| `protocolVersion` | number | detected | The Minecraft version to present. |

`merge` settings:

| Field | Type | Default | Meaning |
|---|---|---|---|
| `times` | number | `0` | How many merged writes to send; then writes pass through. `0` or less merges for the whole connection. |
| `delayMs` | number | `30` | A held write goes out when no new one comes for this many milliseconds. |
| `maxBytes` | number | `16384` | Held bytes go out at once when they reach this size. |

`oob` settings:

| Field | Type | Default | Meaning |
|---|---|---|---|
| `bytes` | number list | — | One byte (0 to 255) per write: write `i` is sent with `bytes[i]` as urgent data. Required. |

`mirage` settings:

| Field | Type | Default | Meaning |
|---|---|---|---|
| `offset` | number | `5` | Size of the first record's handshake bytes (1 to 16383). Safe sizes depend on the network: 1, 2, 4 and 5 passed in Iran in 2026, 3 and 6 or more were dropped. |
| `layout` | string | `separate` | `separate` writes each record on its own (what MCI and Irancell let through in September 2026); `single` writes both in one write (what Iran let through in August 2026). |

`mirage` only changes the first write when it is one complete ClientHello with a server name; any
other first write goes out unchanged. Put it last in `tcp`, or after the masks that need the plain
ClientHello. A bad `offset` can make the filter drop the whole connection, even for an allowed name.

`sni-fragment` settings:

| Field | Type | Default | Meaning |
|---|---|---|---|
| `length` | number or range | `1-10` | Bytes in a piece. |
| `delay` | number or range | `0` | Pause between two writes in milliseconds. |
| `maxDelay` | number | `150` | Longest total of all the pauses in milliseconds. Longer ones are shortened in proportion. |
| `maxSplit` | number | `128` | Most pieces up to the end of the server name (2 or more). Pieces get longer than `length` to keep to it. |

```json
{ "type": "sni-fragment", "settings": { "length": "1-5", "delay": "2-8", "maxDelay": 100 } }
```

`sni-fragment` does not change the bytes and makes no new TLS records, unlike `fragment` with
`tlshello`. The server name is always cut, also when `length` is longer than the name. Only the first
write is cut, and only when it is one complete ClientHello with a server name; anything else goes out
unchanged. Do not put it under another mask that splits the ClientHello (`fragment`, `mirage`), nor over `decoy222`.

`fake-ttl` works on the socket too: put it last in `tcp`. Its first write fails when it is not next to a TCP socket, rather than going out without the fake.

`oob` works on the socket, so put it last in `tcp`; a share link's `dialMode=oob.0,32` becomes
`{"type": "oob", "settings": {"bytes": [0, 32]}}` after the link's other masks. It needs a real
TCP socket: through a `detour` it does nothing.

`tsudoku` settings, the same on both sides:

| Field | Type | Default | Meaning |
|---|---|---|---|
| `password` | string | — | A UUID, the key. Required. |
| `paddingRate` | number | `0` | Padding, 0 to 1: how many more symbols than the data needs. Each side can have its own. |
| `lowEntropy` | boolean | `false` | Bytes that look less random, for a filter that blocks what looks fully random. |

A Hysteria2 outbound with it:

```json
{
  "type": "hysteria2",
  "server": "example.com",
  "server_port": 443,
  "password": "...",
  "tls": { "enabled": true, "server_name": "example.com", "alpn": ["h3"] },
  "finalmask": {
    "udp": [{ "type": "tsudoku", "settings": { "password": "bf000d23-0752-40b4-affe-68f7707a9661" } }]
  }
}
```

It hides the protocol and does not encrypt: the protocol inside still has to. Over UDP each packet gets 1.25 times as long, more with
`paddingRate`, so a QUIC packet no longer fits in one IP packet and is sent in fragments, which some networks drop. `sudoku` and
`tsudoku` do not understand each other.

`decoy222` settings:

| Field | Type | Default | Meaning |
|---|---|---|---|
| `mode` | string | — | What stands after `Decoy222.` in Xray's `dialMode`: `[strict.][method.][drop.]<name>`, such as `chatgpt.com`, `auto.chatgpt.com` or `swap.17.chatgpt.com`. Required. |

| Part of `mode` | Meaning |
|---|---|
| `strict` | Closes a connection that cannot get its decoy. Without it, the connection goes on without one, and the log says why. |
| method | `hello` (default): the ClientHello of Chrome 120 for the name. `swap`: the real ClientHello with the name exchanged. `hex`: the bytes given in place of the name. `get`, `post`: an HTTP request for the name. `embed`: the decoy is inside the real ClientHello, as an extension the server ignores, and only what is before it is lost first. |
| drop | How the decoy is lost. `auto` (default): measures how many hops away the server is and sends the decoy with a TTL that is lower by at least two and a quarter of the way, and goes at most ten hops far unless the filter is farther. It tries `md5` and `ipopt` where that does not work. `1` to `255`: this TTL. `md5`: with a TCP MD5 signature, which the server refuses (Linux). `ipopt`: with IP options (IPv4). |

`decoy222` works on the socket: put it last in `tcp`, and under no mask that splits the ClientHello
(`fragment`, `sni-fragment`, `tls_fragment`). It cannot be used with `tcp_fast_open`. Through a `detour` it does nothing, as the
filter does not see that ClientHello. The kernel decoys work on Linux, Android and Windows 10 1703 and later. On
Apple's systems only `embed` can work, so the other methods with a name become `embed` there, and `strict` and `hex`
fail to load. `embed` needs a uTLS fingerprint. Without a TTL it begins with 1, and when a connection gets no answer it looks for one that works, up to
8, and sends the ClientHello again on a new connection.

A filter that did not see the decoy, or does not allow its name for this IP, may let the handshake through and stop the connection some
packets later. Such a connection is closed after 6 to 12 seconds, with a warning in the log, and not when the system has a
TCP user timeout for it. Xray's `transmitfile` is accepted and changes nothing: on Windows the
mask always works that way, and never loads the WinDivert driver, so `md5` does not work there.

`ghost` settings:

| Field | Type | Default | Meaning |
|---|---|---|---|
| `sni` | string or list | — | The allowed server names (at most 200 characters each); each connection shows one of them. A string may have several, with commas. Required. |
| `delay` | number or range | `20` | Pause between the seven parts of the ClientHello in milliseconds, 1 to 2000. |
| `strict` | boolean | `false` | Closes a connection that cannot be hidden. Without it, the connection goes on with its real server name, and the log says why. |

```json
{ "type": "ghost", "settings": { "sni": "www.example.com" } }
```

`ghost` works on the socket: put it last in `tcp`, and under no mask that splits the ClientHello. It cannot be used with
`tcp_fast_open`, and does nothing through a `detour`. It needs a uTLS fingerprint, whose post-quantum key share it leaves out
so that the ClientHello fits in one packet. It does not work with REALITY, which shows an allowed name anyway. No root is
needed on any system.

`tcp-reset` settings:

| Field | Type | Default | Meaning |
|---|---|---|---|
| `method` | string | `ttl` | `ttl`: the reset dies on the way, one hop before the server. `seq`: it reaches the server, which has to ignore it; many servers do not. |
| `ttl` | number or `auto` | `auto` | TTL of the reset, for the method `ttl`. `auto` measures how many hops away the server is, at least 4, and goes lower after failures. |
| `strict` | boolean | `false` | Fails in place of opening a usual connection. |
| `keepAlive` | number | `5` | Seconds between TCP keep-alives: a filter that forgot the connection may drop what the server sends until the client sends something. |

`tcp-reset` changes how the socket is opened and not its bytes, so its place in `tcp` does not matter, and it can stand next to `ghost` or
`decoy222`. A connection takes from one to four seconds to open, as it waits for an answer that the server repeats after a second. With
some servers it does not work at all: then a usual connection follows after nine seconds. Use it where nothing else helps, best with a
transport that keeps few connections open. It works on Linux and Android with kernel 5.7 or later, on Windows, and only for IPv4; elsewhere the
connection is a usual one, and `strict` fails to load. It cannot be used with `tcp_fast_open`, `tcp_multi_path` or `netns`, and does
nothing through a `detour`. While a TUN takes the traffic of sockets that are not bound to an interface (a TUN without `auto_redirect` on
Linux), the connection is a usual one too.

On Windows the reset is a forged packet, sent with [Npcap](https://npcap.com), a driver that the user has to install; without it the
connection is a usual one. There a connection does not wait for the repeated answer, but it works over Ethernet and Wi-Fi only. The
adapter must be open to the user who runs the core, which Npcap can restrict to administrators when it is installed.

An Xray config with GFW-knocker's `tlsSettings.sniSpoof` or `sockopt.tcpReset` is read by hiddify-core: the method `ghost` becomes the mask
`ghost`, the method `decoy` the mask `decoy222` with the first of its names (its `margin`, `delay` and `fingerprint` are not used), and `tcpReset` the mask `tcp-reset`.

Related options: the outbound's [`tls_fragment`](../tls-fragment.md) is added as the first
`fragment` mask, or `sni-fragment` with its `sni` method. [`tls_tricks`](../tls-tricks.md) changes the ClientHello itself and is not a mask.
`tls_fragment` cannot be used with `tcp_fast_open`.

## Sources and credits

Parts of this feature come from these projects. Thanks to their authors.

- [XTLS/Xray-core](https://github.com/XTLS/Xray-core): the finalmask masks come from it.
- [patterniha/Xray-core](https://github.com/patterniha/Xray-core): the `merge`, `oob` and `decoy222` masks.
- [GFW-knocker/Xray-core](https://github.com/GFW-knocker/Xray-core): the `ghost` and `tcp-reset` masks, and `gen` and `count` of `noise`.
- [PoriyaVali/mirage](https://github.com/PoriyaVali/mirage): the `mirage` TCP mask.
- [SNiBypass Android](https://github.com/mado3ein/SNiBypass-Android): the idea of `sni-fragment` (no code).

## See also

- [XDRIVE transport](xdrive.md)
- [TLS fragment](../tls-fragment.md)
- [TLS tricks](../tls-tricks.md)
- [XHTTP transport](xhttp.md)
