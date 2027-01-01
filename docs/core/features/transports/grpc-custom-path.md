# Custom gRPC paths

[All Hiddify features](../index.md){ .hi-back }

The gRPC transport's `service_name` can be a full custom path, as in Xray. A name that starts with
`/` is read as `/<service>/<stream>`, so `/my/path/Tun` sends requests to the path
`/my/path/Tun`. Any other name works as before and gives the path `/<service_name>/Tun`. This is
the `service_name` field of a `"type": "grpc"` transport, on clients and servers.

## Why use it

- To connect to Xray servers that use a custom gRPC path. Before, sing-box always sent
  `/<service_name>/Tun` and could not reach them.
- To let Xray clients with a custom path connect to a sing-box server.
- To pick a path that fits the site behind a CDN or reverse proxy, instead of one that ends in
  `/Tun`.

## How it gets past filtering

The path only lets you choose where the request goes; how gRPC looks is described below. A path that matches
the decoy site makes the traffic less distinct for a filter that inspects decrypted traffic (a CDN
or a reverse proxy that routes by path). It does not help against a filter that cannot see inside
TLS.

## How it works

- `/<service>/<stream>`: everything between the first `/` and the last `/` is the service, and
  the part after the last `/` is the stream. `/my/path/Tun` is service `my/path`, stream `Tun`.
- Xray's server form `/<service>/<stream>|<multi stream>` also names the stream of Xray's multi
  mode, so a server can use the same value as an Xray server, such as `/my/path/Tun|TunMulti`. Our
  server takes Xray clients in that mode (`"multiMode": true`) there, and with a plain name at
  `/<service_name>/TunMulti`. Our client does not use the mode and ignores the part after `|`.
- Each path segment is URL-escaped, as in Xray.
- A name without a leading `/` is the service and the stream is `Tun`, as before.
- Both gRPC implementations read the name the same way: the full gRPC one (in builds with the
  `with_grpc` tag) and the built-in gRPC-lite one.

## HTTP/2 that looks like Chrome's

With a uTLS fingerprint of Chrome or a browser made from it (`chrome`, `edge`, `360`, `qq`), with or
without REALITY or ECH, the gRPC client opens its HTTP/2 connection as Chrome does: the same SETTINGS
in the same order, the same windows, the same order of the headers and the same priorities. There is
nothing to set. Before, the ClientHello said Chrome and the HTTP/2 inside it said grpc-go, which a CDN
or a reverse proxy that compares the two can see.

- Nobody outside the TLS sees any of this. A filter on the way sees no difference, except in the sizes
  of the first packets.
- A request is still one of gRPC: `content-type: application/grpc` and `te: trailers` have to be there,
  and no browser sends `te`. The user agent is Chrome's, as in Xray's gRPC client.
- With any other fingerprint, and without uTLS, the client is grpc-go as before.
- A stream may have 6 MB on the way that no app has read yet, as in Chrome. The window is a promise to
  the server, so a phone may have to hold that much for each download that is paused. On iOS and on
  small routers a stream starts with 256 KB (128 KB when very little memory is free) instead, and the
  window grows with the speed, up to the memory there is. grpc-go starts with 64 KB and measures the
  link, up to 16 MB.
- `idle_timeout`, `ping_timeout` and `permit_without_stream` work as before.

## Configuration

```json
{
  "outbounds": [
    {
      "type": "vless",
      "server": "example.com",
      "server_port": 443,
      "uuid": "bf000d23-0752-40b4-affe-68f7707a9661",
      "tls": { "enabled": true, "server_name": "example.com", "alpn": ["h2"] },
      "transport": { "type": "grpc", "service_name": "/my/path/Tun" }
    }
  ]
}
```

| Field | Type | Default | Meaning |
|---|---|---|---|
| `service_name` | string | `""` | A plain name (the path is `/<name>/Tun`), or a custom path `/<service>/<stream>`, optionally followed by `\|<multi stream>` (for Xray clients in multi mode; a client ignores it). |

Client and server must give the same path. Tested in both directions, with both
implementations, against Xray 26.10.21 and 26.3.27.

## Sources and credits

Parts of this feature come from these projects. Thanks to their authors.

- [XTLS/Xray-core](https://github.com/XTLS/Xray-core): the custom gRPC path format follows it.

## See also

- [XHTTP transport](xhttp.md)
