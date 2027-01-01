# mend: repair what a line loses (draft)

[All Hiddify features](../index.md){ .hi-back }

On a line that loses packets a proxy slows down or stops, as it waits for what was lost to be sent again. With `mend` both ends send a
little more than that: repair packets, from which the other end makes the lost ones anew without asking. It is **off** unless both the outbound
and the inbound have it.

```json
{ "type": "vless", "server": "example.org", "server_port": 443, "mend": { "enabled": true, "password": "a long random secret" } }
```

The inbound gets the same block. That is all, for any proxy:

- **Over UDP** (Hysteria2, TUIC, Juicity, ShadowQUIC, Shadowsocks' UDP, HTTP/3): its packets are mended.
- **Over TCP** (VLESS, VMess, Trojan, Shadowsocks, Reality, WebSocket, gRPC …): its connections travel over UDP of the same port, in one QUIC
  connection that is mended. TCP itself can not be: the system has slowed down before anything else sees the loss. This needs no root, and sends with
  BBR on iOS and macOS too, which have none for TCP. Open the port for UDP as well. The QUIC connection ends when nothing
  has used it for a minute.
- **Where UDP does not get through**, the connections go over TCP as without `mend`: after 0.6 seconds the first time, then at once for two minutes.

For packets alone there is also the finalmask `{"type": "mend", "settings": {"password": "…", "order": 0}}`; `order` keeps the packets in order for up to so
many milliseconds, for a tunnel with TCP inside.

## What it brings, and costs

A line of 100 Mbit/s and 120 ms, the server with BBR, four downloads at once, in Mbit/s, without → with `mend`:

| Lost | none | 2 % | 10 % | 20 % |
|---|---|---|---|---|
| VLESS | 96 → 81 | 93 → 80 | 94 → 76 | 66 → 69 |
| Hysteria2 | 90 → 88 | 92 → 87 | 69 → 77 | 2 → 73 |

With one download: VLESS 5 → 63 and Hysteria2 55 → 70 at 20 %. Where the sender has no BBR for TCP (an upload from an iPhone, a server with Cubic) TCP
alone gets 1 Mbit/s at 2 %. So: not for a good line, nor for one that a provider holds to a rate by dropping what is above (52 → 36), but for a bad one.

## How

`hiddify/mend`: every packet goes out at once, sealed with AES-GCM under the password, with a random looking header. Repairs are random linear
combinations over GF(256) of the last packets (a sliding window of 16 to 128), as many as the receiver says the line loses. What is lost while the queue
of the line is full does not count: the protocol inside has to notice that. `hiddify/mendlink`: the QUIC connection and the fallback to TCP.

A stranger without the password gets no answer. There is no forward secrecy in this layer; the proxy inside has its own encryption.
