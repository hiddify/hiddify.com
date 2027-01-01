# OpenConnect (AnyConnect)

[All Hiddify features](../index.md){ .hi-back }

OpenConnect connects to the VPN servers of companies: Cisco AnyConnect and ocserv, GlobalProtect, Fortinet, F5,
Pulse and Juniper Network Connect. The `openconnect` endpoint comes from upstream sing-box (the
`sing-openconnect` library). Hiddify builds it in with the `with_openconnect` tag, makes it say why it cannot
connect, and hiddify-core imports `openconnect://` links. This page covers only the Hiddify side.

## Why use it

- Your company, university or provider gives you an AnyConnect or ocserv server.
- You need a VPN that signs in over HTTPS on port 443.

## How it gets past filtering

The sign-in and the tunnel run inside TLS on a normal HTTPS port, so a filter sees a TLS connection. AnyConnect then
moves the packets to DTLS over UDP when it can; `no_udp` keeps them in TCP, where UDP is blocked or watched. A
filter that blocks by IP, or that knows the TLS client or the requests of these VPNs, can still block it.
An ocserv in camouflage looks like a website to anyone who probes it without its secret (`camouflage_secret`).

## How it works

- A client that is not `on_demand` is connecting until its tunnel is up, and is tested as soon as it is.
- The library does not fail when the server refuses the password: it waits for an answer to the server's form. The
  endpoint status is failed meanwhile, and its error is the proxy error (see below).

- When the server asks for more, such as a one-time code, the login stays open and the app shows the server's form
  (`adapter.PendingAuthChallenge`). The answer goes to that login (`CompleteAuthChallenge`). A wrong code is asked for
  again as a code, not as a wrong password, and a `lazy` endpoint is not closed while it waits.
- A code from an authenticator app needs no question with `token` (`totp`, `hotp`, `stoken`).
- A confirmation on the phone (push) with no form needs nothing: the client waits for the server's answer.
- Sign-in on a web page (SAML, single sign-on) of AnyConnect, GlobalProtect, Fortinet and F5: the pending challenge has a
  `Browser` instead of a form, with the page and what of it answers the gateway: cookies, response headers or the
  address of a callback. The app shows the page and gives them to `CompleteAuthChallenge`.

## Configuration

```json
{
  "type": "openconnect",
  "tag": "office",
  "server": "vpn.example.com:443",
  "flavor": "anyconnect",
  "username": "user",
  "password": "password",
  "auth_group": "Staff",
  "tls": { "server_name": "vpn.example.com" }
}
```

| Field | Meaning |
|---|---|
| `server` | the address, with a port when it is not 443, or a whole `https://` address when the server needs a path |
| `flavor` | `anyconnect` (default, also ocserv), `gp`, `fortinet`, `f5`, `pulse` or `nc` |
| `username`, `password` | the account |
| `auth_group` | the group to sign in to, by its name or value, when the server lists several |
| `camouflage_secret` | the `camouflage_secret` of an ocserv with `camouflage = true`: what follows `?` in its address. It is sent as it is, only to `server` and only with the `anyconnect` flavor |
| `no_udp` | keep the packets in TCP |
| `base_mtu` | the MTU of the network under the tunnel, 1406 by default. A lower one helps where large packets are lost |
| `tls` | always on; it has no `enabled` and no `utls`. `peer_fingerprint` pins the server's certificate |

The other fields are upstream's.

A link becomes this endpoint in hiddify-core (ray2sing):

```text
openconnect://user:pass@host:port/path?flavor=anyconnect&group=Staff&sni=&insecure=1&pin=pin-sha256:...&no_udp=1&secret=...&bmtu=1300#name
```

The port is 443 when it is left out, and only the server is required. `insecure=1` skips the certificate check;
`pin` trusts these certificates alone. `secret`
is `camouflage_secret` and `bmtu` is `base_mtu`; a `bmtu` that is no MTU is left out.

## When it cannot connect

| Error of the proxy | What it means |
|---|---|
| `authentication failed: ...` | the server refused the user name and password, or asks for them and there are none |
| `authentication failed: dynamic challenge required: ...` | it asks for something else: a one-time code, a group (its choices are listed), a browser, a client certificate |
| `server certificate not trusted: ...; to trust it: peer-fingerprint AB:CD:...` | the certificate is not trusted. The fingerprint is the SHA-256 of its **public key**, not of the certificate |

The words are those of the OpenVPN client. To trust the certificate, set `tls.peer_fingerprint` to `sha256:` and
the 64 digits without colons. Nothing is trusted without the user. A pinned server that shows another key fails the same
way, with `peer fingerprint mismatch` and the new fingerprint.

`HTTP 401` or `HTTP 404` at the first request can also be an ocserv in camouflage whose `camouflage_secret` is missing or wrong:
it answers as a website then. A refusal (401 or 403) at that request says `dynamic challenge required` with `check its address and camouflage secret`,
because the server has not seen the user name and password yet.

## Limits

- A sign-in on a web page works only where a browser can show it: see "How it works". A gateway that wants the
  user's own browser (AnyConnect `sso-v2-browser-mode` external) is not supported, nor a page whose certificate the
  system does not trust.
- There is no server side. L2TP is not supported.

## See also

- [SSTP](sstp.md)
