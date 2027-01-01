# Route probe

[All Hiddify features](index.md){ .hi-back }

The router tells where a connection would go without opening it: which route rule it meets, which
outbound that rule picks, and what each group in the chain selects now. A DNS trace in the context
records the DNS rules that matched and the DNS servers that were asked on the way. There is no
option: it is a Go API for tools that explain a route, such as the app's rule tester.

## Why use it

When a site loads through the wrong proxy, or not at all, the user wants to know why. The answer is
in the rules, but reading a long list of rules, rule sets and groups by hand is slow and error
prone. The probe runs the same rules the router runs for a real connection and says what came out.

## How it gets past filtering

It does not. It only explains what the other options do.

## How it works

`Router.ProbeRoute(ctx, metadata)` calls the same `matchRule` that `routeConnection` and
`routePacketConnection` use, with no connection:

- a `sniff` action has nothing to read and is skipped; the caller puts the domain it expects the
  sniffer to find in `metadata.Domain`;
- a `resolve` action does its DNS lookup, as for a real connection, so IP rules see the addresses;
- a fake IP in the destination is mapped back to its domain, as for a real connection;
- nothing is dialed. The outbound is found as `routeConnection` finds it: the rule's outbound,
  or the final one when no rule matches, then the member each group selects for the network.

A `DNSTrace` (`adapter.ContextWithDNSTrace`) collects, for every query made with that context, the
DNS rules that matched (`logRuleMatch` and the legacy `matchDNS`) and the DNS servers asked
(`Client.Exchange`, `ExchangeAsync`, `Lookup`, a cached answer included). Each is kept once, in the
order it came. The DNS router does nothing else differently when a trace is present.

## Configuration

Nothing to configure. In Go:

```go
prober := box.Router().(adapter.RouteProber)
ctx, trace := adapter.ContextWithDNSTrace(ctx)
probe := prober.ProbeRoute(ctx, adapter.InboundContext{
	Inbound: "tun-in", InboundType: C.TypeTun, Network: N.NetworkTCP,
	Destination: M.ParseSocksaddr("example.com:443"),
})
// probe.Rule, probe.RuleIndex, probe.Outbound, probe.Chain, probe.Err; trace.Rules(), trace.Servers()
```

| Field of `RouteProbe` | Meaning |
|---|---|
| `Metadata` | the metadata after the rules ran: resolved addresses, a domain found for a fake IP, an overridden address |
| `RuleIndex` | the index of the final route rule, -1 when none matched (the final outbound) |
| `Rule` | that rule, nil when none matched |
| `Outbound` | the outbound the route chose; empty for a reject or a DNS hijack |
| `Chain` | the outbound, then what each group in it selects now |
| `Err` | why the connection would fail: a reject, a missing outbound, a group that cannot carry the network |

| `DNSTrace` method | Returns |
|---|---|
| `Rules()` | the DNS rules that matched: index, rule and action as text |
| `Servers()` | the DNS servers asked: tag and type |

## Notes

- A real connection can still go elsewhere: the sniffer may find another domain than the one
  given, or none, and a rule on the protocol (`protocol: quic`, `protocol: bittorrent`) only
  matches what was sniffed.
- A `resolve` action sends a real DNS query, and may fill the DNS cache, as a real connection would.
- Process rules match only when the caller fills `metadata.ProcessInfo`.

## See also

- [App considerations](../app_considerations.md)
