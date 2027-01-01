# Hysteria2 as a WebRTC call

[All Hiddify features](../index.md){ .hi-back }

The obfuscation `webrtc` makes a Hysteria2 connection look like a video call of a browser. It is the `obfs` type `webrtc` of a
Hysteria2 outbound or inbound, and the [finalmask](../transports/finalmask.md) `webrtc` for any other protocol over UDP.

## Why use it

- For networks that slow down or block QUIC, or UDP that looks random, but let calls through.
- To connect to servers of mihomo and of Aetheria that have it.

## How it gets past filtering

`salamander` turns the packets into random bytes, which a filter can block because they look like nothing known. `webrtc` sends what a
call sends: a STUN request, a DTLS 1.2 handshake and then SRTP packets of a VP8 video and an Opus voice. A server answers only a
STUN request that is signed with the password, so who probes the port gets no answer at all. Packets above 640 bytes go in several, as some
mobile networks drop larger ones of a call.

## How it works

- The first packet makes the connection: STUN, then DTLS with certificates made for this connection. That takes four round trips and about
  150 ms, before the handshake of Hysteria2.
- Each packet then goes in one to three SRTP packets, with 40 to 50 bytes more each. The speed is lower than without it.
- DTLS does not check who the server is. Hysteria2's own TLS inside still does.

## Configuration

```json
{
  "type": "hysteria2",
  "server": "example.com",
  "server_port": 3478,
  "password": "...",
  "obfs": { "type": "webrtc", "password": "obfs-password" },
  "tls": { "enabled": true, "server_name": "example.com", "alpn": ["h3"] }
}
```

The inbound has the same `obfs`. As a mask, for another protocol: `"finalmask": {"udp": [{"type": "webrtc", "settings": {"password": "..."}}]}`.

| Field | Type | Default | Meaning |
|---|---|---|---|
| `obfs.type` | string | — | `webrtc`. |
| `obfs.password` | string | outbound: the `password` of the connection | The same on both sides. Required on an inbound. |

A link has it as `obfs=webrtc&obfs-password=...`, and a Clash config as `obfs: webrtc` and `obfs-password`.

## Notes

- Both sides need it. For a server of Aetheria leave `obfs.password` out: there it is the password of the user.
- A call that stands still sends 50 packets a second, and mihomo's and Aetheria's clients do so too. This one does not: it would cost a phone its battery
  and about 15 MB an hour. A filter that watches for this could tell the difference.
- When the client's address changes, as a NAT may do, the connection is made anew.
- With port hopping (`server_ports`) each new port needs the STUN and DTLS handshake again.
- It cannot be used together with `realm`.
- Tested with mihomo (pull request 3738) and Aetheria (`eb684e1`) in both directions on one machine, and with lost, repeated and late packets. Not
  tested on a filtered network. mihomo's own client before that pull request does not connect to any server.

## Sources and credits

- [nxvr443/webrtc-obfs](https://github.com/nxvr443/webrtc-obfs) and [Aetheria](https://github.com/nxvr443/Aetheria): the format.
- [MetaCubeX/mihomo](https://github.com/MetaCubeX/mihomo): the code of STUN, DTLS and SRTP comes from its `transport/webrtc-obfs`.

## See also

- [finalmask](../transports/finalmask.md)
- [Call tunnel](call.md), which goes through a real call service
