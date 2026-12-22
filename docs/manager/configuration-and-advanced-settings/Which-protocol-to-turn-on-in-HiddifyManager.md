---
title: Which protocol should I turn on in HiddifyManager?
description: A simple guide to choosing protocols and transports in HiddifyManager - what works behind a CDN, what needs UDP, which apps support each one, and what to try when connections are blocked.
weight: -44
---

<div dir="ltr" markdown="1">

# Which protocol should I turn on?

!!! info "Written for HiddifyManager v14.5"
    The list of apps comes from the configs that HiddifyManager 14.5 makes for each app.

The **Protocols** page has many switches, and you don't need them all. This page helps you choose.

!!! tip "The short answer"
    1. On a new panel, **leave the defaults**. The app tests all configs and uses the ones that work.
    2. Have at least **two different ways** to connect: for example Reality on the server's IP, and a CDN domain with XHTTP or WebSocket. If one is blocked, the other remains.
    3. Ask your users to install the **Hiddify app**: it supports every protocol of the panel.
    4. If users see too many configs, turn off what nobody uses.

## Protocol and transport { #terms }

- A **protocol** is the language the app and the server speak, such as VLESS or Hysteria 2.
- A **transport** is how that language is carried, such as WebSocket or XHTTP. Only VLESS, VMess and Trojan use one.

## Choose by your situation { #situations }

| Your situation | Turn on | Why |
|---|---|---|
| The server's IP is not blocked | **VLESS** with **Reality** | Looks like a visit to a normal site; needs no domain of your own |
| The server's IP is blocked | **VLESS** with **XHTTP**, **Websocket**, **gRPC** or **HTTPUpgrade**, and a CDN domain | Only these four pass through a CDN, which hides the IP |
| Slow or lossy internet, mobile data | **Hysteria 2**, **TUIC** | Use UDP and stay fast when packets are lost |
| UDP is blocked or slowed down | **VLESS**, **Trojan**, **AnyTLS**, **Naive** | They work over TCP |
| Everything is blocked except DNS | A [DNS tunnel](/manager/domain-worker-cdn-and-tunneling/Domain-types-and-how-to-register-them/#dns-tunnel) | Very slow, but it may be the only way |
| A router or a device with only WireGuard or OpenVPN | **WireGuard**, **OpenVPN** | Many devices have them built in, but they are easy to recognise and block |

What works differs between countries, and even between mobile operators. Try more than one.

## Which app supports what { #apps }

The panel gives each app only what it can use:

| Protocol | Hiddify app | sing-box | Clash Meta | v2rayNG, v2rayN and other Xray apps |
|---|---|---|---|---|
| VLESS, VMess, Trojan | ✅ | ✅ | ✅ | ✅ |
| Shadowsocks | ✅ | ✅ | ✅ | ✅ |
| Hysteria 2, TUIC | ✅ | ✅ | ✅ | Depends on the app |
| AnyTLS | ✅ | ✅ | ✅ | Depends on the app |
| Naive, SSH, WireGuard | ✅ | ✅ | — | Depends on the app |
| Mieru, Snell | ✅ | — | — | Depends on the app |
| **XHTTP** transport | ✅ | — | ✅ | ✅ |

"Depends on the app" means the panel puts the link in the subscription, but each app decides whether it can read it.

## The protocols in one line { #protocols }

**Over TCP**

- **VLESS:** light and fast; the best base for Reality and CDN.
- **Trojan:** similar to VLESS, looks like a normal secure site.
- **VMess:** older. Keep it only for old apps.
- **Shadowsocks 2022:** simple and fast, but it looks like random data, which some networks block.
- **AnyTLS**, **ShadowTLS**, **Naive:** each hides the traffic as normal TLS in its own way.
- **SSH Proxy:** useful where SSH is open.

**Over UDP**

- **Hysteria 2** and **TUIC:** fast on bad networks.
- **WireGuard:** very light, but easy to recognise.

**Over both:** **Mieru**, made to be hard to recognise.

**Transports**

- **XHTTP:** the newest; works directly, behind a CDN and with Reality. It can also [upload and download through two domains](/manager/configuration-and-advanced-settings/How-to-configure-Hiddify-panel-properly/#domain-advanced).
- **Websocket** and **HTTPUpgrade:** work with almost every CDN.
- **gRPC:** works with CDNs that allow it; in Cloudflare you have to turn it on.
- **TCP:** the simplest; no CDN.

## Turn them on or off { #how-to }

1. In the sidebar, under **Settings**, click **Protocols**.
2. Tap a card to switch it. Its **Settings** link opens the port and other options.
3. Save, and then apply the changes when the panel asks. Some switches need a **Reinstall**.
4. Ask users to update their subscription, or wait until their app does it.

## Check the result { #check }

- With **Tools** › [Config Tester](/manager/configuration-and-advanced-settings/How-to-use-the-panel-tools-in-HiddifyManager/) you see which configs work **from the server**.
- It can't see the filtering in your users' country. For that, ask two or three users on different operators which configs connect.
- If a UDP protocol works for nobody, check that its port is open in your data center's firewall.

!!! warning "Don't turn off everything that works in order to tidy up"
    Users who have only an old config lose their connection. Turn protocols off one at a time, and leave a few days in between.

## Related articles

- [Set up Reality](/manager/configuration-and-advanced-settings/How-to-use-Reality-on-Hiddify/)
- [What is a CDN and how does it help us?](/manager/domain-worker-cdn-and-tunneling/What-is-CDN-and-how-does-it-help-us%3F/)
- [WireGuard on HiddifyManager](/manager/configuration-and-advanced-settings/How-to-use-WireGuard-on-HiddifyManager/)
- [All panel settings, one by one](/manager/configuration-and-advanced-settings/Settings-reference/)

</div>
