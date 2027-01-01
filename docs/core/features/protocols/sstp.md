# SSTP

[All Hiddify features](../index.md){ .hi-back }

SSTP (Secure Socket Tunneling Protocol) is a Microsoft VPN that carries PPP inside one HTTPS
connection. The `sstp-client` endpoint comes from upstream sing-box (the `sing-sstp` library).
Hiddify builds it in with the `with_sstp` tag, and hiddify-core imports `sstp://` links.
This page covers only the Hiddify side.

## Why use it

- Your provider or company gives you an SSTP server (Windows RRAS, SoftEther, Mikrotik).
- You need a VPN that looks like HTTPS on port 443.

## How it gets past filtering

The tunnel runs inside TLS to a normal HTTPS port, so a filter sees a TLS connection. `sni` can
name another host than the server. The TLS client is the usual one, so `tls.utls` and the
other TLS options work. A filter that blocks by IP or that inspects the SSTP handshake inside TLS
can still block it.

## How it works

- Endpoint type `sstp-client`; options as in upstream: `server`, `server_port` (443), `username`,
  `password`, `host` (the name the server expects in the request), `auth_methods`
  (`mschapv2`, `mschap`, `pap`, `chap`, `eap-tls`), `mppe`, `tls` (always on) and the usual dial options.
- `with_sstp` is in `TAGS` in the Makefile.
- A link `sstp://user:pass@host:port?sni=&insecure=1&auth=mschapv2,mschap&mppe=1&host=#name`
  becomes this endpoint in hiddify-core (ray2sing). The port is 443 when it is left out;
  `sni` is the host when it is left out; `insecure=1` skips the certificate check.
- Like the other VPN endpoints, keep top can manage it as a lazy endpoint.

## Custom path and a server without TLS

The path of an SSTP request is fixed in the specification
(`/sra_{BA195980-CD49-458b-9E23-C84EE0ADCD75}/`), so anyone who asks for it learns that the host is an
SSTP server. Hiddify adds two options that let the server hide behind an HTTPS proxy (HAProxy)
on port 443, together with a website and the other protocols:

- `path` on `sstp-server` and `sstp-client`: replaces the fixed path. It is compared exactly, and the
  server answers 404 on every other path, the standard one too. Without it nothing changes.
- `"tls": {"enabled": false}` on `sstp-server`: listens without TLS, for a proxy that has already ended
  it, so nothing is encrypted twice. It must be the only TLS option: a server whose `tls` is missing, or has
  other options but no `enabled`, is still refused. An empty `"tls": {}` reads the same as
  `{"enabled": false}`, so it is a server without TLS too.

Server:

```json
{
  "type": "sstp-server",
  "tag": "sstp",
  "listen": "127.0.0.1",
  "listen_port": 5443,
  "path": "/secret/sstp",
  "tls": { "enabled": false },
  "address": "10.88.0.1/24",
  "users": [{ "username": "user", "password": "password" }]
}
```

Client:

```json
{
  "type": "sstp-client",
  "tag": "sstp-out",
  "server": "example.com",
  "server_port": 443,
  "path": "/secret/sstp",
  "username": "user",
  "password": "password",
  "tls": { "enabled": true }
}
```

- The client always uses TLS. The proxy sends that path to the server and must keep the
  connection open in both directions.
- HAProxy can do this in `mode http`, choosing the server by path (tested with 3.0). nginx cannot in its `http`
  block: it answers 400, as the `Content-Length` of every SSTP request (18446744073709551615, from the
  specification) is too large for it. Its `stream` block with `ssl` works, but it does not see the path and sends
  the whole port to the server (tested with 1.30).
- Only this client knows `path`. Windows and other SSTP clients need the standard path; they
  can use a server without TLS behind a proxy too, when `path` is not set.
- Without TLS the server does not know which certificate the client saw. The crypto binding is then checked
  without the certificate hash (the nonce and the MAC over the login keys are still checked),
  and `eap-tls` and `peap`, which need the certificate, are not available.
- Never listen without TLS on a public address: with `pap` the password would be readable. The default `listen` is
  `127.0.0.1`; on an address that is not loopback the server starts, with a warning in the log.

## When it cannot connect

The user name and password stay in the endpoint (in the profile) and are kept across subscription updates by the app. When the server refuses them (`PPP authentication failed`, which is not retried) or its certificate is not trusted, the endpoint status is failed and its error is the proxy error, so the app can ask the user. An untrusted certificate error ends with `peer-fingerprint AB:CD:...` (SHA-256 of the leaf). The app may offer to trust it by setting `tls.certificate_sha256` to it, which replaces the certificate authority check. Nothing is trusted without the user: an invalid certificate is never accepted by itself.

## Limits

- TCP only underneath; there is no UDP transport.
- The server side (`sstp-server`) is upstream's with the two options above, and is not offered by the app.
