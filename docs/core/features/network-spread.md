# Network spread

[All Hiddify features](index.md){ .hi-back }

Network spread uses all the internet connections of the device at once: Wi-Fi, mobile data,
Ethernet. Each TCP connection to a server goes over one of them, so many connections together get
the bandwidth of all. It is the value `"spread"` of `network_strategy`. The Hiddify app calls it
"Combine internet connections".

## Why use it

- Two slow connections, such as rural Wi-Fi and mobile data, carry more together than either alone.
- A network that is connected but has no internet, or on which a server is blocked, does not stop
  the proxy: the connection opens over another one.
- It needs nothing on the server.

Measured on Linux, 12 downloads of 1 MB at once over two links of 20 Mbit/s: 5.3 s with the default
strategy and 2.6 s with spread. With the second link dropping every packet: 5.3 s with both.

What it does not do:

- One connection does not get faster: it stays on the network it was opened on. A proxy that puts
  everything into one connection (multiplex, gRPC, HTTP/2) gains little. To split single
  connections use [Bond](protocols/bond.md), which needs its own server.
- UDP stays on the default network, and so do the protocols over it (Hysteria2, TUIC, WireGuard,
  WARP): nothing tells whether a network carries UDP to a server. The UDP of a SOCKS5 proxy keeps its
  TCP connection on the default network too, as servers take both only from one address.
- When the default network changes, all connections are reset, as without it.

## How it gets past filtering

It does not hide anything. But the providers of two networks often filter differently, and a server
blocked on one of them is then reached over the other.

## How it works

- A new connection takes the network with the fewest open connections. They end sooner on a fast
  network, so it gets more of them.
- When it has not opened within `fallback_delay` (300 ms), or failed, the next network is tried
  beside it, and the first to open wins.
- A network that did not reach a server while another did comes last for that server, for 1 minute at
  first and up to 10 minutes. The same goes for a connection that opened, and on which the server
  then never answered (3 s) or that was reset before its first byte: filters do that.
- The connections of a network that is gone are closed at once, so they are opened again elsewhere.
- Addresses of a local network are not spread, nor is anything while there is only one network.
- On Windows, Linux and macOS a network is an interface with a default route, so those of virtual
  machines and containers are not used. On Android and iOS the system lists the networks.

## Configuration

For every outbound:

```json
{
  "route": {
    "auto_detect_interface": true,
    "default_network_strategy": "spread"
  }
}
```

| Field | Type | Default | Meaning |
|---|---|---|---|
| `route.default_network_strategy` | string | | `spread` for every outbound without a strategy of its own. |
| `network_strategy` (outbound) | string | the route's | `spread` for this outbound, or `default` to keep it on the default network. |
| `fallback_delay` / `route.default_fallback_delay` | duration | `300ms` | How long a network has before the next one is tried too. |

## Notes

- `route.auto_detect_interface` is required.
- Not with `network_type`, `fallback_network_type`, `bind_interface` or a bind address, and not in a
  route rule. An outbound with `tcp_fast_open` is not spread.
- A site reached directly sees one user come from two addresses and may log them out. Give direct
  outbounds `"network_strategy": "default"`, as hiddify-core does.
- On Android the app has to ask for mobile data while Wi-Fi is on, or the system turns it off. An
  IPv6-only mobile network is used for servers with an IPv6 address only.
- On Linux a strict reverse path filter (`net.ipv4.conf.*.rp_filter = 1`) drops the answers on every
  network but the default one; 2 (loose) works.
- Two networks behind one router add nothing.
- Test on two links: `TestH_SpreadLiveServer` with `HIDDIFY_SPREAD_LISTEN`, and `TestH_SpreadLive`
  with `HIDDIFY_SPREAD_SERVER`.

## See also

- [Bond](protocols/bond.md)
- [Balancer](groups/balancer.md)
