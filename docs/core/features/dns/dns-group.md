# DNS group

[All Hiddify features](../index.md){ .hi-back }

A DNS group asks several DNS servers for one query and returns the best answer. It can drop
answers that point into blocked ranges, so a poisoned reply from a filtered resolver does not
win. It is a DNS server: `"type": "group"` in the `dns.servers` list. Upstream sing-box has the
group type; Hiddify adds `mode`, `ignore_ranges`, `error_ttl`, `win_ttl`, `member_timeout`, `last_resort` and
`last_resort_ttl`, and keeps the
older `multi` type as an alias.

## Why use it

- Your resolvers are unreliable or slow, and you want an answer from whichever one works.
- Your network's resolvers return fake addresses (for example a censor's block page) for some
  names, and you want those answers thrown away.
- You want one server used most of the time, with the others taking over only when it fails.

## How it gets past filtering

DNS filtering usually answers a blocked name with a fixed address, such as a block page in a
private range. `ignore_ranges` drops A and AAAA records in those ranges. A response with no
address left is not an answer, so the group waits for another server, for example an encrypted
one through the proxy. It does not help when the filter drops the query or answers with an
address you don't list.

## How it works

The group has four modes:

| Mode | What it does |
|---|---|
| `parallel` (default) | Asks every server at once and returns the first good answer. |
| `sequential` | Asks the servers in order until one gives a good answer, the best scored first: the next one at once when a server fails, and after 500 ms when it is silent (counted from when the proxy it is behind has connected; longer behind a DNS tunnel), while it goes on. A server that answers moves up and one that fails moves down, and each server gets a bounded share of the query's time. |
| `stable` | Asks only its current server. When that server fails, asks the others at once; the first to answer becomes the current server. |
| `fastest` | Like `stable`, but keeps the current server only for `win_ttl`. Then it asks every server at once again and the fastest becomes the current server. |

In every mode:

- A good answer still has records after `ignore_ranges`. An A or AAAA query needs an address:
  a CNAME left alone after filtering is not enough.
- SERVFAIL and REFUSED count as failures.
- A NODATA answer is a good answer too: NOERROR with no record of the asked type and the zone's
  SOA in the authority section (RFC 2308), as for the AAAA query of a site without IPv6. The
  domain exists and has no such record, so the other servers are not asked.
- Any other response without an answer, such as NXDOMAIN or an empty NOERROR without SOA, is kept
  and returned only if no server gives a good answer.

In `sequential` mode:

- Each server has a score from -10 to 10, 0 at the start. The servers are asked from the highest
  score down; servers with the same score keep their listed order.
- The server whose answer is used gains a point, and is at least 1 after it: one answer puts a
  server that kept failing ahead of every server that did not answer. It gains nothing when a server
  ranked ahead of it was not asked because its detour was not ready: it answered only in that
  server's place, and a point would keep it ahead of that server once the detour is ready.
- A server that fails, or whose answer `ignore_ranges` empties, loses a point, but only when
  another server answers that query. A query that no server answers says more about the network
  than about the servers, so it changes no score. A server that answers without an address, such
  as NXDOMAIN, keeps its score.
- A silent server is scored when its own time ends, also after the query ended. One that answers after
  all was only slow: it keeps its place, and the server behind it, whose answer was used, gains nothing.
- A server whose detour is not ready is not asked, so the query does not wait for it: WARP still
  connecting or registering, Psiphon without a tunnel, any outbound or endpoint whose status is not
  ready. For a group (selector, urltest, fallback, balancer) the outbound it uses now must be
  ready, through nested groups; a group that has not picked one counts as ready. Its score does
  not change. A lazy outbound that has not started counts as ready. When no
  server has a ready detour, the query fails at once.
- So a dead first server does not open every query, and the group stays on the server that
  answers. When the network changes, the group forgets the scores.
- Each server is waited for at most `member_timeout`, or, when that is unset, the query's time
  left shared among the servers still to ask, at least 2 s each. A server that hangs, as a
  TCP or TLS server behind a port that drops packets does, no longer spends the whole query
  on its own and leaves the servers behind it unasked.
- Behind a DNS tunnel ([Soar](../protocols/soar.md), [DNSTT](../protocols/dnstt.md),
  [MasterDNS](../protocols/masterdns.md)) the servers are asked an even share of the query's time
  apart, at least 2 s, and each goes on to the end of the query, unless `member_timeout` is set. Such a
  tunnel carries some forty bytes in a query. Connections to several servers half a second apart, each
  with a TLS handshake, filled it, and none was answered. Put first the servers the tunnel's own server
  reaches: a Soar server allows only ports 80 and 443 unless told otherwise, so DoH.

- The servers in `last_resort` are asked only after all the others, however often they answered, and
  have no score. It is for a server that may answer wrong, such as the resolver of a network that
  forges answers: better than no answer, never better than the others. What it answers is kept for
  `last_resort_ttl`, whatever its TTL and also with `disable_expire`, so a wrong answer goes by itself, and it is
  forgotten when the network changes. With `disable_expire` or `optimistic`, an answer whose time is over is used while the servers are
  asked again, all of them, in the background, and what they answer takes its place: no connection waits for the silence of the
  others. One not looked up for twelve times that long is asked for first. It is kept in memory only, not in the persistent DNS
  cache (`store_dns`).

In `stable` and `fastest` mode:

- The current server gets half of the time left for the query, so the others still have time
  to answer when it does not.
- A server that fails, or whose answer `ignore_ranges` empties, is skipped for `error_ttl`. When
  every server failed recently, they are all asked.
- When the network changes, the group forgets its failures and its current server.

## Configuration

```json
{
  "dns": {
    "servers": [
      { "type": "udp", "tag": "local", "server": "192.168.1.1" },
      { "type": "https", "tag": "remote", "server": "1.1.1.1", "detour": "proxy" },
      {
        "type": "group",
        "tag": "dns-group",
        "servers": ["local", "remote"],
        "mode": "stable",
        "ignore_ranges": ["10.10.34.0/24"],
        "error_ttl": "1m",
        "win_ttl": "10m"
      }
    ]
  }
}
```

| Field | Type | Default | Meaning |
|---|---|---|---|
| `servers` | list of strings | required | Tags of the DNS servers in the group, in order. A group cannot hold another group or a `fakeip` server. |
| `mode` | string | `parallel` | `parallel`, `sequential`, `stable` or `fastest`. |
| `ignore_ranges` | list of IP prefixes | | A and AAAA records in these ranges are dropped from answers. |
| `error_ttl` | duration | `1m` | `stable` and `fastest`: how long a failed server is skipped. `sequential` orders its servers by score and does not use it. |
| `member_timeout` | duration | | `sequential`: the longest one server is waited for. Unset shares the query's time left among the servers still to ask, at least 2 s each; behind a DNS tunnel it is all the time left. |
| `last_resort` | list of strings | | `sequential`: the servers of the group that are asked only after all the others. |
| `last_resort_ttl` | duration | `5m` | `sequential`: how long the answer of a `last_resort` server is kept in the cache before it is asked for again. |
| `win_ttl` | duration | `10m` | `fastest`: how long the fastest server stays current. |

The deprecated `"type": "multi"` still loads: `"parallel": true` means `"mode": "parallel"`,
and otherwise `"mode": "sequential"`.

The `stable` and `fastest` modes follow sing-box-lx.

## Sources and credits

Parts of this feature come from these projects. Thanks to their authors.

- [reF1nd/sing-box](https://github.com/reF1nd/sing-box): the `group` DNS server was cherry-picked from [this commit](https://github.com/reF1nd/sing-box/commit/cd6ca5485a34a7baa84de0aeef795fe314545e97).
- [Leadaxe/sing-box-lx](https://github.com/Leadaxe/sing-box-lx): the `stable` and `fastest` modes follow it.

Related projects:

- [shtorm-7/sing-box-extended](https://github.com/shtorm-7/sing-box-extended): has a similar DNS fallback with sequential and parallel queries.

## See also

- [Smart resolver pool](smart-dns-pool.md)
- [Fallback](../groups/fallback.md)
