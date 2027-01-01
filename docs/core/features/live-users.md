# Live users

[All Hiddify features](index.md){ .hi-back }

Users of a running server are added and removed by a hot reload, and nobody else is disconnected. A
removed user is disconnected at once, on the connections that are open too.

## Why use it

A panel changes the users of its server all day: one pays, one runs out of traffic, one is new. The
core used to replace the whole inbound for that, which cut the connections of every user on it, each
time. Now a change of one user is felt by that user only.

## How it gets past filtering

It does not. It keeps a server usable while its users change.

## How it works

A hot reload (`HotReload` of the box) compares the new config with the running one. When an inbound
differs only in `users`, or a server endpoint only in `users` or `peers`, it keeps running, with its port
and its connections, and takes the new list:

- **A new user** can connect at once.
- **A removed user** cannot connect any more, and the open connections are closed. A session that
  carries many connections (QUIC, multiplex, AnyTLS) may stay open until it is idle, but every new
  connection through it is refused.
- **A changed password, UUID, key or flow** makes another user: connections with the old one are closed.
- **A changed name** with the same secret is the same user. The open connections are closed, so the rules
  for the new name count at once, and the client goes on with the session it has. With `mieru`, `naive`,
  `ssh`, `socks`, `http`, `mixed` and `openvpn-server` the client signs in with the name, so there it is
  another user.
- **The others** notice nothing. The order of the list does not matter, and traffic is still counted for
  the right user.

When more than that changes, the inbound or endpoint is replaced and its connections end, as before.
`HotReloadResult.Users` names those that took a new list; the replaced ones are in
`HotReloadResult.Inbounds.Replaced` and `HotReloadResult.Outbounds.Replaced`, the latter with everything
that goes through the endpoint.

| Inbound | A change of `users` |
|---|---|
| `vless` | live, with every transport and multiplex. Replaced when a user gets a `flow` and the server had started with kernel TLS (`kernel_tx`, `kernel_rx`) for users without one |
| `vmess` | live. Replaced when a user, old or new, has an `alterId` above 0 |
| `trojan`, `anytls`, `hysteria`, `hysteria2`, `tuic`, `naive`, `ssh` | live |
| `shadowtls` | live with version 3; versions 1 and 2 have no users |
| `shadowsocks` | live. Replaced between no users and some users, and with `destinations` |
| `snell` | live. Replaced between no users and some users |
| `mieru` | live. Replaced when a name comes with another password than it had before |
| `socks`, `http`, `mixed` | live, also for the next request of an HTTP connection that stays open. Replaced between no users and some users, and when a name has two passwords |
| `juicity`, `shadowquic`, `trusttunnel` | replaced |

| Endpoint | A change of its users |
|---|---|
| `wireguard`, `awg` with `listen_port` | live (`peers`), see below. Replaced with `system` or `useIntegratedTun`, whose routes are of the peers, with a `tag`, a `fallback_address`, a domain as `address` or no `allowed_ips` in a peer, and when a peer that has an `address` comes, goes or changes; with `awg` when any peer has an `address` or `reserved`, or when two share an address |
| `openvpn-server` | live (`users`), see below. Replaced between no users and some users, and when a name has two passwords |
| `ikev2-server`, `sstp-server`, `masque-server`, `tunnel_server` | replaced |
| every client | replaced: its peers are its way out |

### WireGuard and AmneziaWG

- The other peers keep their session keys and the address they were last heard from. They make no new
  handshake.
- A peer that is gone is removed from the device, and its connections in the network stack end, so none of
  them goes on for a peer that gets the address next. Its client is not told: WireGuard has no message for it.
- Other `allowed_ips` end the open connections of the peer and keep the tunnel. Another `pre_shared_key`
  ends the tunnel, and the client makes a new handshake. Another `persistent_keepalive_interval` ends nothing.
- Connections that the server opened to a peer get no answer when the peer is gone, and time out.

### OpenVPN

- All sessions of a removed user end, also several of them with `duplicate_cn`. The client is told to
  connect again (`RESTART`), as OpenVPN does with `client-kill`, and is refused then.
- Another password or `address` ends the sessions of that user. When the new `address` of one user is in use
  by another, that one's session ends too, and its client gets another address.

## Configuration

The users need nothing: change `users`, or `peers`, and reload.

The traffic counters of the V2Ray API name their users in the config, and a change of that list needs a
restart. With `all_users` they count everyone, also a user who comes later:

```json
{
  "experimental": {
    "v2ray_api": {
      "listen": "127.0.0.1:8080",
      "stats": {
        "enabled": true,
        "all_users": true
      }
    }
  }
}
```

| Field | Type | Default | Meaning |
|---|---|---|---|
| `experimental.v2ray_api.stats.all_users` | boolean | `false` | Count the traffic of every user with a name; `users` is not needed then. Needs the build tag `with_v2ray_api`. |

Rules cover users who come later with `auth_user_regex`. A rule with `auth_user` lists its users, so every
change of the list is a change of the rules, and that does more than taking a new user list. Put the group at
the end of the name instead, and move a user into it by changing the name:

```json
{
  "route": {
    "rules": [
      { "auth_user_regex": "\\.vip$", "outbound": "fast" }
    ]
  }
}
```

| Field | Type | Default | Meaning |
|---|---|---|---|
| `route.rules[].auth_user_regex` | list of strings | empty | Matches when the name of the inbound user fits one of these [expressions](https://pkg.go.dev/regexp/syntax). A connection without a user never matches. |

## Notes

- Give every user a name. The counters and the rules with `auth_user` know a user by the name, and two
  users with one name are counted together.
- The counters of a removed user stay until the core stops, so the last traffic can still be read.
- A list the server cannot take (a wrong UUID, a missing key, a peer twice) is an error of the hot reload,
  and the server keeps the users it had. When something else of the same reload was applied before it, neither config runs whole: the next hot
  reload then asks for a restart.
- A mieru server holds a refused connection open for up to a minute on purpose, and a client goes on using
  it. Who tried before the user was added gets in after that, or at once with a restarted client.
- hiddify-core's `srun` does a hot reload on `SIGHUP`, and restarts only when that is not possible.

## See also

- [App considerations](../app_considerations.md)
