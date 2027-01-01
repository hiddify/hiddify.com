# SNI spoof without root (fake-ttl)

[All Hiddify features](index.md){ .hi-back }

`fake-ttl` is a method of sing-box's TLS spoof (`tls.spoof`): it sends a fake ClientHello with an
allowed server name before the real one, like the other methods, but needs no raw socket and no
administrator/root rights. It works on Linux and Android, inside Android's VPN service too. The
same trick is the [finalmask](transports/finalmask.md) TCP mask `fake-ttl`.

## Why use it

The other spoof methods (`wrong-sequence`, `wrong-checksum`, `wrong-ack`, `wrong-md5`,
`wrong-timestamp`) write the fake with a raw socket, which needs root: they never work on Android
or on a desktop core without the rights. `fake-ttl` brings the spoof there.

## How it gets past filtering

A filter that reads only the first data of a connection, and does not rebuild the TCP stream,
reads the fake and its allowed server name, and lets the connection through. The fake never
reaches the server, so the real handshake and its certificate check do not change.

## How it works

1. The first write of the connection (the real ClientHello) is held back. The fake is copied into a
   page of memory of its own, and the socket's TTL (IPv6 hop limit) is set to `spoof_ttl`.
2. The fake is put into the socket by reference (`vmsplice` into a pipe, `splice` into the socket):
   the kernel sends it from that page, and keeps the page until the server acknowledges the bytes.
3. When the fake has left (`TCP_INFO` shows nothing unsent, at most one retransmission timeout),
   the page is overwritten with the real bytes and the TTL restored.
4. The fake dies on the way: routers drop it when its TTL runs out. The server never acknowledges
   it, so the kernel retransmits those bytes with the normal TTL, now read from the page: the real
   bytes, at the same sequence numbers. The rest of the first write is sent after them as usual.

The fake is as long as the shorter of the fake and the first write. The first write waits for one
retransmission, about 200 ms or one round trip more.

## Configuration

```json
{
  "outbounds": [
    {
      "type": "vless",
      "server": "example.com",
      "server_port": 443,
      "uuid": "bf000d23-0752-40b4-affe-68f7707a9661",
      "tls": {
        "enabled": true,
        "server_name": "example.com",
        "spoof": "www.google.com",
        "spoof_method": "fake-ttl",
        "spoof_ttl": 6
      }
    }
  ]
}
```

| Field | Default | Meaning |
|---|---|---|
| `spoof` | — | The allowed server name in the fake ClientHello. |
| `spoof_method` | `wrong-sequence` | `fake-ttl` for this method. |
| `spoof_ttl` | `8` | TTL (IPv6 hop limit) of the fake, 1 to 255. Only with `fake-ttl`; the config fails to load with another method. |

The route action `route-options` takes the same as `tls_spoof`, `tls_spoof_method` and
`tls_spoof_ttl`.

As a finalmask TCP mask, last in `tcp`:

```json
"finalmask": { "tcp": [ { "type": "fake-ttl", "settings": { "sni": "www.google.com", "ttl": 6 } } ] }
```

| Setting | Default | Meaning |
|---|---|---|
| `sni` | — | Send a fake TLS ClientHello naming it. |
| `packet` | — | Send these bytes (base64) as the fake instead. Set one of `sni` and `packet`. |
| `ttl` | `8` | TTL of the fake, 1 to 255. |

## Notes

- `spoof_ttl` must be smaller than the number of hops to the server, and large enough to pass the
  filter. If the fake reaches the server, the handshake fails; lower the TTL. If the filter still
  blocks, raise it.
- Linux and Android only (`vmsplice`). On other systems a config with it fails to load. Before
  Linux 4.6 the kernel cannot say when the fake has left; the connection works, often without
  the spoof.
- It needs the proxy's own TCP socket: not behind a detour, a TLS fragment, a TCP finalmask before
  it, or TCP Fast Open. The finalmask mask fails the write if it is not next to the socket.
- REALITY and QUIC cannot carry it, as with the other methods.

## See also

- [finalmask](transports/finalmask.md)
- [TLS fragment](tls-fragment.md)
- [TLS tricks](tls-tricks.md)
