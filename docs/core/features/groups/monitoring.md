# Monitoring

[All Hiddify features](../index.md){ .hi-back }

Monitoring tests every outbound and endpoint in the background: it measures the delay through
each one and finds the IP address and country it exits from. Groups such as the
[balancer](balancer.md) choose members from these results, and the app shows them. It is
always on. Its settings are the `monitoring` field of the `experimental` block.

## Why use it

- Groups that use it share one test schedule for the whole config.
- You see the exit IP address, country and provider of each server, not only its delay.
- Tests run only while you use the connection, so an idle device does not keep testing.
- Results are saved, so groups can make a choice right after start, before new tests finish.

## How it gets past filtering

It does not. It finds out which outbounds work, so groups can avoid the blocked ones.

## How it works

### What is tested

- Every outbound and endpoint is tested, except groups. A test opens the URL test address
  through the outbound and measures the delay, as the URL test group does. A test that fails or
  takes longer than `url_test_timeout` marks the outbound as failed.
- A group's result is the result of its selected member. When it has none, it is the best
  result among its members.
- After a successful test, monitoring asks an IP information service, through the same outbound,
  for the exit IP address, country, region, city and network. It does this when the outbound
  has no IP information yet, or only information loaded from the cache. The lookup runs apart
  from the test: the test ends when the URL test answers, and its delay is the URL test's.
- An outbound that dials through a detour is tested, for its delay and its IP, only once the
  outbound the detour leads to (for a group, its selected member) has a result of this run and
  is not being tested again. Before that, its test would fail or measure a path that is about to
  change.
- An outbound whose server sends every connection to one fixed target ([DNSTT](../protocols/dnstt.md),
  [MasterDNS](../protocols/masterdns.md) in `tcp` mode, ShadowTLS) and that no group lists serves only as
  the detour of the SOCKS, SSH or Shadowsocks outbound in front of it. It is tested by opening a connection to
  that target, without an IP lookup: the delay is the time that took, and a failure says why the
  tunnel cannot open one. A URL test through it would reach that server, which
  closes the connection at the HTTP request, so it failed with `EOF` however well the tunnel
  worked. The outbound in front is URL tested as usual, and that test measures the whole path.
  One that a group lists is URL tested still.

### When tests run

- Tests start with sing-box. First, the outbound each group's selection leads to (a selector's
  pick, a balancer's current member, through nested groups) is tested ahead of everything else:
  the ping the user looks at shows at once. Then tests run in cycles every `interval`. Each
  cycle tests the outbounds whose result is older than half of `interval` (as a rule every one the last cycle
  tested, but not one tested on request just before) or marked for testing, fastest
  first (by the last result, cached or not), `workers` at a time. The members never tested take
  every other place among the ones that answered (10 ms, new, 12 ms, new, ...), and the ones
  that failed, in this run or the last one, come last; of those, the ones that worked before come first, by their last ping
  that answered. So the first cycle tests last run's fastest member first, and a group on that member confirms it before the others arrive,
  and a large subscription's new members are not left until after a cycle of timeouts.
- While no outbound works, a test that has been silent for 1.5 s keeps running to its deadline but no
  longer holds its worker: the next one starts beside it, up to three times `workers` tests at once.
  So servers that answer nothing, at the front of a long list, do not delay the first that works.
- When no connection has gone through sing-box for `idle_timeout`, testing stops. The next
  connection starts it again.
- An outbound that is not ready yet, for example Psiphon still connecting, or whose detour has no
  result yet, is skipped and tried again 3 seconds later. After 10 tries it is tested anyway.
- When an outbound works after failing, the outbounds already tested through it are tested
  again.
- Connections that fail through a balancer member have it tested, each test at least `retest_gap` (30 s) after the
  end of its last one: they fail many at a time, and each asked for a ping. One asked for sooner waits its
  turn, one for all of them, and is dropped when a connection is answered through the outbound, or it is tested
  or the network changes meanwhile. The outbound keeps its result until then.
- Some events test at once: a selector that
  switches to another outbound (the new selection is tested, and so are the outbounds that
  depend on the selector), or an outbound that finished connecting, such as Psiphon, WARP or DNSTT.
  Such a test runs right away, beside the cycle's tests, not behind them: it does not wait for
  one of the `workers`, which a cycle of timeouts can hold for seconds. Its result reaches the
  groups' subscribers at once, past `debounce_window`.
- A test asked for is one attempt, one ping, with marks `on_demand_timeouts` (2 s, 4 s and
  10 s unless set). The last mark is its deadline; the others only tell the app that there is
  no answer yet: they show the outbound as being tested (delay 0, unless it shows as untested already), never as
  failed. This comes marked
  `Tentative`, which hiddify-core does not count as a failed proxy in its connection state. An
  outbound that worked in this run keeps its result until the test is over. The answer shows at once, however late. A failed attempt ends the test at once, failed for good;
  it is not tried again (a failed attempt used to be tried again at every mark, up to three
  pings per tap).
  A test asked for while a test of the same outbound runs (the cycle's, or an earlier tap) joins
  it and takes its result: one ping at a time per outbound. Two at once pinged the proxy twice,
  and the one that ended last wrote the result, so a late failure replaced a fresh answer. A
  group's new selection is not tested again when it was measured in the last `retest_gap`: under load,
  that second ping read 2549 ms for a 59 ms member and the group moved on.
- With `failure_check`, the connections the router opens tell when an outbound goes down,
  long before its next cycle. When connections to `failures` different sites (hosts) fail through
  an outbound within `window` (they do not open, or the outbound closes them before any answer
  while the app waits), with none answered through it meanwhile, it is tested
  in the background (at once, or `retest_gap` after its last test): the URL test, then the sites that failed. It is marked failed only when
  that test fails; until then it keeps its last result and stays in use. Only an outbound whose last result in
  this run answered is tested so; one that failed, was never tested, or has only a cached result waits for its cycle.
  Nor is one tested so sooner than `min_interval` after its last test. Many failed
  connections to one site count once: a site that is down, or blocked at the exit, does not make
  the proxy look dead. Sites that never answered may be down themselves: when they are needed to
  reach the number, the outbound is not marked but compared with other outbounds. Connections closed or canceled by the app do not
  count. See [failure check](#failure-check).
- The log says why every test runs and what every lowest-delay group decides: lines prefixed
  `MONITORING` (test, result, cycle, the stages of a staged test) and `LOWEST` (the member kept
  or taken, with the fastest one and the reason), at the info level. An outbound that worked in this run keeps its
  result until its test is over, for the app and the groups, so a balancer does not take a slow member for dead,
  move away from it and cut its connections.
- A test's delay is published, and the test ends, as soon as the URL test answers. The IP lookup
  that follows it, which can take three times as long, runs apart from the test, so neither the test's
  worker nor the groups wait for it, and brings the IP information when it is done. At most 4
  lookups run at once, and one per outbound: a test that answers while its lookup runs starts no
  other. A lookup that waits for its turn does not keep a lazy outbound loaded. A failed lookup
  leaves the IP information as it was, and the next working test asks again.
- When the device sleeps, monitoring cancels IP lookups for the exit and the server and skips queued lookups. It ends the transfer check too, which the next cycle after the wake makes again. The next successful test after wake retries any lookup still due.
- When the network changes, every outbound is tested again 2 seconds after the last change. While the device sleeps
  nothing is tested for it: the wake has one retest, however often the network changed.
  A test broken by the network reset runs again.
- When a cycle's test of an outbound that worked fails while a [balancer](balancer.md) has open
  connections through it, it is made a second time, 1 second later, before it counts: the
  balancer closes those connections when the test fails, and one lost ping is no reason to. The
  outbound keeps its result meanwhile. One without open connections is not tested twice.
  So is an outbound that nothing can take the place of: one in no group, as a hop that a whole profile goes through (`detour`), or the hop that the selected
  outbound goes through now.
- When something is answered through a hop whose last test failed, the test of an outbound behind it or a connection,
  the hop is tested again, `retest_gap` after its last test. While it keeps failing, the wait doubles each time, up to 16 times
  `retest_gap`: the test URL may be blocked for the hop alone. When it answers, only what failed since is tested again.
- A test that has not returned after five times `url_test_timeout` plus 4 seconds (an outbound
  whose dial ignores its deadline, as one into a native library may) counts as failed, and its
  worker goes on. Otherwise a few such outbounds would hold every worker, and the cycle, for
  good, and nothing would be tested again.
- A DNS tunnel (`dnstt`, `masterdns`, `soar`) gets three times every limit: `url_test_timeout`,
  the marks of a test asked for, and the time before a test that has not returned counts as
  failed. So does a group that selects one, and an outbound that dials through one. Its requests
  go inside DNS queries through recursive resolvers, and its server looks up the test URL's host,
  so a working one can take longer than a proxy's test may.

### URLs

The tests use the first address in `urls`. If a whole cycle has no successful test, the cycle
runs again with the next address, until one works or the list ends. The address that worked is
used from then on.

### Saved results

Results are saved in the cache file and loaded at the next start. A loaded result is marked as
"from cache" until the outbound is tested again. The balancer adds 20,000 ms to such results,
so a fresh test wins.

The results of outbounds that worked and are no longer in the config are kept too, the newest
`remembered` of them: when the user goes to another profile and back, by a restart or a hot
reload, the first profile's outbounds have their last results again, and the ones that worked are
tested first. They are found by a hash of their tag.

The profile of such a result may be deleted by now, so these are kept without what tells its servers: a hash instead of the tag, no
IP address, and of the IP information only the country. While an encrypted profile runs, its own results are saved this way too.

The IP information is loaded too, so the app can show the last run's exit IP and country before
any test. It stays marked as from the cache (`IpInfoFromCache`) until an IP lookup of this run
succeeds; a failed test does not change it. The exit IP of WARP, Psiphon or a rotating proxy can
change between runs, so the app should show such an IP as not confirmed yet.

A proxy with no IP information of its own, from the cache or this run, takes the country of the
first flag in its name, as cached IP information with only the country: `🇺🇸 128 - Hysteria2/QUIC`
shows as in the US from the start. The IP lookup replaces it, as it replaces any cached
information.

A failed test keeps its error in the result (`Error`), so the app can say why the proxy failed:
a refused handshake, a timeout, a DNS failure. A test that answers clears it. An outbound that is
not ready is not tested, so it has no test error; WARP and MASQUE say why they are not ready
through `adapter.StatusError` instead (a refused registration, a tunnel that does not connect).

Groups that subscribe to monitoring get one update for a burst of results, after
`debounce_window`.

### IP information services

If `ipinfo_url` is set, it is tried first. It must return JSON like ipapi.co's, with fields such
as `ip`, `country_code`, `region`, `city`, `asn` and `org`. If it fails, these services are
tried in turn, starting from a random one. Each request may take `url_test_timeout` and the whole
lookup three times that, so a service that does not answer leaves time for the others:

- ipapi.co
- ip-api.com
- ipinfo.io
- api.ip.sb
- ipwho.is
- api.country.is
- api.my-ip.io
- ipleak.net

When every one of them fails, as they do on a busy network where they rate-limit or time out,
Cloudflare's own `cloudflare.com/cdn-cgi/trace` is asked, along with api.country.is and
api.my-ip.io: it answers the address and the country only, with no rate limit.
The last third of the lookup's time is kept for them. A service that fails is logged at `debug`, a
lookup that found nothing at `info`.

### Where the server is

The exit IP is where the internet sees the outbound. A relay, a tunnel through a CDN or a chain
exits in another place than its server, the address it connects to, and a profile usually names
its proxies after the server's country. So after a working test, monitoring also looks up the
server: it takes the server address from the outbound's options (`server`, or the only peer of a
WireGuard or AmneziaWG endpoint), resolves a domain as the outbound's dialer does, with the
default domain resolver, and asks the services that answer for a given IP (ipwho.is, ip-api.com,
ipinfo.io, ipapi.co, api.ip.sb, api.country.is, freeipapi.com, reallyfreegeoip.org) about it,
through the outbound itself. The answer is `URLTestHistory.ServerIpInfo`, beside `IpInfo`.

- It runs after the test, apart from it: the delay and the exit show as soon as they are known.
- A server is looked up once per run, however many outbounds share it. A server that is its own
  exit takes the exit's information, without a request. A failed lookup is asked again at the
  next working test.
- An answer counts only when it has a country and is about the IP asked: a service that ignores
  the IP in its URL answers for the exit.
- A server on the device or the local network, and an outbound without a single server (a group,
  direct, a WARP endpoint whose scanner picks the address, Psiphon, Tor) have none.
- It is saved with the other results and loaded at start as from the cache
  (`ServerIpInfoFromCache`), until a lookup of this run.

## Configuration

```json
{
  "experimental": {
    "monitoring": {
      "interval": "5m",
      "urls": [
        "https://www.gstatic.com/generate_204",
        "https://cp.cloudflare.com"
      ],
      "url_test_timeout": "5s",
      "on_demand_timeouts": ["2s", "4s", "10s"],
      "idle_timeout": "10m"
    }
  }
}
```

| Field | Type | Default | Meaning |
|---|---|---|---|
| `interval` | duration | `5m` | How often outbounds are tested. |
| `urls` | list of strings | `["https://www.gstatic.com/generate_204"]` | Test addresses, in order of preference. |
| `ipinfo_url` | string | `""` | An IP information service to try first, for example from your subscription. |
| `verify_ipv6` | bool | `false` | After each outbound's URL test, the same URL is fetched once more over the host's IPv6 address through it, once per run, to learn whether the outbound carries IPv6; see [IPv6 by outbound](../dns/ipv6-by-outbound.md). |
| `ipv6_declared` | object, tag to bool | | Outbounds whose IPv6 the link declared (`ipv6=1`, `ipv6=0`); known from the start. |
| `remembered` | int | `1000` | How many results of outbounds that worked and are no longer in the config are saved, the newest. Below 0, none. |
| `measure_jitter` | bool | `false` | After each outbound's URL test answers, one more connection through it carries six HEAD requests to the same URL one after another; the mean difference between consecutive round trips, the first left out for its handshake, is the outbound's jitter (saved with its results), for a [balancer](balancer.md) with `jitter_weight`. When it cannot be measured (the server closes the connection), the last jitter stays. Off by default: a connection and a few requests more per test. |
| `transfer_check` | object | | After each cycle in which an outbound answered, the fastest few working members of every group, and the one its selection leads to, must carry an upload, a download or both, of the sizes set, through an endpoint (a real speed test); see [transfer check](#transfer-check). Off when unset, without endpoints, or with both sizes `0`. |
| `failure_check` | object | | Test an outbound at once, with the sites that failed through it, when its connections to several sites fail, and mark it failed if they still do; see [failure check](#failure-check). Off when unset. |
| `ipv6_probe` | | | Retired, no effect. |
| `workers` | int | `10` | Tests that run at once. |
| `url_test_timeout` | duration | `5s` | Longest time for one test of the cycle, and for one IP information request. |
| `keep_top` | object | | Use only the fastest few of the lazy outbounds; see [lazy outbounds and keep top](keep-top.md). |
| `on_demand_timeouts` | list of durations | `["2s", "4s", "10s"]` | The marks of a test asked for, one attempt: with no answer by one before the last, the outbound shows as being tested (tentative), unless it worked in this run; the last is the deadline. |
| `retest_gap` | duration | `30s` | The least time between the end of an outbound's last test and one that failed connections through it ask for, or its selection by a group. |
| `idle_timeout` | duration | `10m` | Stop testing after this long with no connections. |
| `debounce_window` | duration | `500ms` | How long to collect results before groups get an update. |

The IP information services see a request from the exit IP address of each outbound; a lookup of a
server tells them the server's IP, never the device's.

### Transfer check

A URL test is one small request. A server that answers it but stalls an upload, or a stream past
its first kilobytes (a filter that throttles after a few kilobytes), looked the fastest, and the
groups chose it. With `transfer_check`, after each cycle in which an outbound answered, and before
the groups take its results, the `candidates` fastest working members of every group by delay,
and the one the group's selection leads to, each send `upload_bytes` with `POST <endpoint>/__up`
and receive `download_bytes` with `GET <endpoint>/__down?bytes=<n>`, through themselves, within
`timeout`; a size of `0` skips that direction, and the next endpoint is tried when one fails. An
outbound passes when each request made answers 2xx and the download brings every byte. When
every endpoint answers it with another status (a rate limit on its exit IP, say), the answer still
came back through it, so it is not failed: it stays unchecked.

When at least one candidate passed, the endpoint works and every candidate's result counts: a
[balancer](balancer.md) ranks a member that failed behind every member that did not fail
(unchecked members included), in its own order; a member that answers is still never taken for
dead. When none passed, the endpoint may be what failed: the check tells nothing, those
candidates are unchecked again, and the groups rank as without it. A member that failed is still
a candidate by its delay, so it is checked again at the next cycle. A result is of the last check
only: an outbound that is no candidate any more is unchecked again, so a failure does not rank it
last with nothing checking it again. The check stops at once, and records nothing, when the network
changes, when the outbounds are to be tested again, which does not wait for it, and when it is turned
off. The results are not saved across runs; an outbound replaced by a hot reload is unchecked.

```json
{
  "experimental": {
    "monitoring": {
      "transfer_check": {
        "endpoints": ["https://speed.cloudflare.com"],
        "upload_bytes": 65536,
        "download_bytes": 131072
      }
    }
  }
}
```

| Field | Type | Default | Meaning |
|---|---|---|---|
| `endpoints` | list of strings | | Base URLs of the speed test contract (`POST /__up`, `GET /__down?bytes=n`). None: off. |
| `upload_bytes` | int | `0` | The size of the upload; `0` sends none. |
| `download_bytes` | int | `0` | The size of the download; `0` asks for none. With both `0` the check is off. |
| `candidates` | int | `4` | How many of each group's fastest working members are checked, beside its selection. |
| `timeout` | duration | `10s` | How long one outbound has for its transfers at one endpoint. |
| `concurrency` | int | `0` | How many outbounds are checked at once; `0` is `workers`. `1` checks each alone, so the checks do not share the bandwidth and their times compare. |
| `rest` | number | `0` | After the transfers of an outbound the next one waits this many times as long as they kept the line busy. `0` does not wait. |

The time a candidate that passed took for its transfers is kept with its result
(`URLTestHistory.TransferTime`, in ms, not saved), for a [balancer](balancer.md) with
`transfer_weight`. When the check last told the result is in `URLTestHistory.TransferAt`, renewed by
every check, also one that tells the same.

It costs data: about `upload_bytes + download_bytes` per candidate per cycle, the candidates of
all groups counted once. The endpoint sees a request from the exit IP address of each candidate.

It also takes the line. On a weak one, several downloads after each other take half of it until the last is over, and
a video stops at every check (hiddify-app #3178). With `rest` the line is left to the user's connections after each of them, and what an app has
in store fills up again. A line is busy no longer than the fastest candidate of the check took, as all move the same amount: a
slower one is held up by its server, and one that stalled was over with its last byte. All the waits of a check take one
`interval` at most. The check takes longer that way, so a server that became slow is left later, and on a weak line a cycle
that comes due during the check is left out. It is for `concurrency` `1`: checks that run at once do not wait for each
other. hiddify-core sends `2` for its highest speed goal.

### No proxy works

When the last test of every proxy failed, it is mostly the internet that is gone, and when only the modem lost
its line no network change tells that it is back. The proxies are then not left to their next cycle: up to five of
them are tested after 5, 10, 15, 20 and then every 30 seconds, others each time, the ones that answered fastest
before going first, and one through which a connection is answered is tested too. The first test that answers has every
one that failed tested again at once. Nothing is tested while the device sleeps, has no network or does not use the
proxies.

### Failure check

An outbound is tested every `interval`, minutes apart, but when its server goes down the sites
the user opens through it fail at once. With `failure_check` the router tells the monitoring how
every connection through an outbound went (`adapter.DialObserver`), with the outbound that
carried it (a balancer's or fallback's member, not the group) and the destination's host:

- **answered** when the destination's first byte came back through it;
- **failed** when it could not be opened, or when the outbound closed it before any byte came
  back, after the app had sent something and before the app ended its side, or when no byte came
  back within 6 seconds of the app's first one (an answer that comes later still counts), or when the
  app ended it itself after 4 seconds or more without one: many apps give up after 5. What an app ends
  sooner says nothing.

An open alone tells nothing: VLESS, VMess, Trojan, Shadowsocks and many other proxies open a
connection at once, before their server has seen the request, so a server that takes every
connection and closes it unanswered opens all of them. Five sites that answered before in this
run, through any outbound, and fail now say the outbound is down. When `failures` such hosts fail within `window` of the first, and no connection through the outbound was answered meanwhile, the
outbound is suspect, if its last result in this run answered and is at least `min_interval` old (else see below).
It is tested in the background, at once or `retest_gap` after its last test: until the test ends it keeps its last result, for the app and
the groups, so it stays in use and a balancer does not close its connections. The test is its URL test, and then up to three of the sites that failed,
each with a TLS handshake to its port 443 through the outbound, where any byte back is an answer.
It works if the URL test and one of the sites answer; otherwise it is marked failed with why, and
the groups leave it (a balancer closes its connections) as after any failed test. A ping alone
would not decide it, since a server that closes every connection unanswered passes its URL test
(hiddify-app #2991); a mark without a test closed the working connections of a balancer's member
whenever a few sites failed at once, until its next test an `interval` later.

Sites that never answered may be down, or blocked at their end, themselves; or the outbound was bad
from the start, answers its ping, and no site ever answered through it. When `failures` hosts fail
only with such sites counted, the outbound is compared: if none of the
three sites answers through it, they are tried through up to three other working outbounds (those
that carried a connection first, then the fastest; no group, no `direct`), and only through those the
route rules allow the site (see below). A site that answers there
is not down, so the outbound is marked failed. If none answers there either, its result stands.
Without another working outbound it is not tested. If its URL test fails meanwhile and the test URL
answers through none of the others either, the network is what is down, and nothing is marked. An answer from a test URL's own host clears no
failures: it says no more than the URL test does.

A site whose name could not be looked up through the outbound counts as one that never answered:
through a server that carries nothing no name is resolved, and the apps open no connection that
could fail. It is the outbound the DNS server is reached through (its `detour`; for a group of
servers, the one they share), or the member a group uses now. "No such name" is an answer.

An outbound whose URL test answered less than `min_interval` ago is only compared, `retest_gap` after that test. Failure checks of one outbound are
at least `min_interval` apart.

An outbound that failed for its sites keeps them: its later tests ask for them too, with the same
comparison, so its next ping alone does not bring it back. It works again when one of them answers
through it, when any other connection through it does, or when they answer nowhere.

The comparison keeps to the route rules. A site is opened only through the outbound its connections were
routed to or, when that is a group, through what the group can select, also through nested groups: a site that a rule sends
to one proxy is never opened through another, and one sent to a group never from outside it. When connections to
it were routed to different outbounds (rules by app or port), only what all of them lead to is used. For a name that could not
be looked up, the rules are asked where a TLS connection to it would go; a rule by address cannot
match then, and one by app matches only if the app that asked is known. A name of a site that the rules reject, or send where
the DNS server's outbound is not, does not count against that outbound.

So other outbounds see the name of a failed site only when they could have carried it. `disable_comparison`
hides it from these too: no failed site is opened through another
outbound. The price: sites that never answered, and names that could not be looked up, start no
test, so an outbound that was bad from the start and answers its ping is not found. An outbound that
failed for sites that answered before works again only when one of them, or any other connection,
answers through it, also if the sites themselves went down; the same holds without the option for
sites that the rules allow no other outbound. The test URLs still go through every
outbound.

```json
{
  "experimental": {
    "monitoring": {
      "failure_check": {
        "failures": 5,
        "window": "30s",
        "min_interval": "30s"
      }
    }
  }
}
```

| Field | Type | Default | Meaning |
|---|---|---|---|
| `failures` | int | `5` | How many different hosts must fail through an outbound. |
| `window` | duration | `30s` | How long the failures are counted for, from the first. |
| `min_interval` | duration | `30s` | How long after its last test an outbound may be tested for its failures without a comparison, and the least time between two failure checks of it. |
| `disable_comparison` | boolean | `false` | Do not try the failed sites through other outbounds (see above). A comparison in progress during a reload can still finish. |

What the app ends itself (a browser's losing Happy Eyeballs leg, a page left) does not count,
nor does a connection the app said nothing on (a preconnect the destination dropped). The log
says `MONITORING <tag>: N sites failed through it in Ns, last: <error>: testing it`, and then the test's result; for sites not known to work, `…: testing it against others`.

A hot reload changes `interval`, `idle_timeout`, `measure_jitter`, `transfer_check` and
`failure_check` on the running monitoring, with `keep_top`; the other fields need a restart. The transfer check, turned
on, runs after the next cycle; turned off, its results are forgotten. A new interval starts from the reload: the next
cycle comes one new interval later. Turning `measure_jitter` on tests every outbound again at
once, so a balancer with `jitter_weight` has a jitter to rank by; turning it off keeps the
results. hiddify-app's auto select goals set these three (gaming: every minute, with jitter), so
switching goal no longer restarts the core (hiddify-app #2522).

## See also

- [Balancer](balancer.md)
- [Fallback](fallback.md)
- [Psiphon](../protocols/psiphon.md)
- [DNSTT](../protocols/dnstt.md)
