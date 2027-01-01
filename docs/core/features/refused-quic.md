# Refused QUIC stays refused

[All Hiddify features](index.md){ .hi-back }

A site that a `reject` rule refuses over QUIC stays refused when the browser tries the same
connection again. There is no option: it is always on.

## Why use it

A rule that blocks a site by its domain needs to read the domain from the first packets (`sniff`).
Chrome sends it in two packets. When the connection is refused, Chrome tries again from the same port
and sends only a part of it. The domain can not be read from that, so no rule on the domain matched,
and the blocked site opened a second later.

## How it gets past filtering

It does not. It makes your own rules hold.

## How it works

- When a `reject` rule refuses a QUIC connection, the router remembers its domain by its inbound and its
  source and destination address and port.
- When a new connection with the same values sends only a part of its first message, it gets that domain.
  Your rules then decide as they do for any connection to it, with the rules, the mode and the rule sets of now.
- A connection whose domain can be read is never touched by this: another site at the same address opens.
- The memory ends after 30 seconds without a try and holds at most 1024 connections.
- Only QUIC that was recognized (by `sniff`) and refused by a `reject` rule is remembered.

## Configuration

There is nothing to configure. The rules need a `sniff` action before the rule on the domain:

```json
{
  "route": {
    "rules": [
      { "action": "sniff" },
      { "domain_suffix": ["example.com"], "action": "reject" }
    ]
  }
}
```

## Notes

- When the very first try loses one of its two packets, it is not recognized and passes, as before.

## Sources and credits

- [Leadaxe/sing-box-lx](https://github.com/Leadaxe/sing-box-lx): the idea and the first code, which remembered the refusal itself.
