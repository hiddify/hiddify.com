---
title: DNS and TLS tricks in the Hiddify app
description: "Change the DNS and turn on fragment and the other TLS tricks in the Hiddify app, for when a site does not open or your connection is blocked."
checked: "6.4.0"
---

<div dir="ltr" markdown="1">

# DNS and TLS tricks settings in the Hiddify app

This page explains **Settings → DNS** and **Settings → TLS tricks**. The defaults work for most people: change these only when a site does not open or your connection is blocked.

!!! note "Checked with Hiddify app {{ checked }}"
    The screenshots come from Android; the options are the same on every platform.

## DNS

DNS turns a site's name (`google.com`) into an IP address. A filter can block or fake these answers, so the app asks a DNS server through the proxy.

<img width=260 alt="The DNS page" src="/assets/app/DNS-and-TLS-tricks-in-Hiddify-app/en-dns-64.webp" style="display:block;margin:0 auto">

1. **Remote DNS**: the DNS server used **through the proxy** for the sites you open. Default: `tcp://8.8.8.8`. You can pick another from the list (for example `tcp://1.1.1.1` or `https://1.1.1.1/dns-query`) or type your own. **Remote DNS domain strategy** chooses IPv4 or IPv6 answers (Auto, Prefer IPv6, Prefer IPv4, IPv4 only, IPv6 only).
2. **Turn on fake DNS**: the app answers DNS with placeholder addresses at once and resolves the real address at the proxy's side. It can make connecting faster; turn it off if an app misbehaves.
3. **Outbound server resolver (direct)**: the DNS server used **without the proxy**: to find the address of your proxy servers themselves, and for the sites a routing rule sends **Direct**. Default: `1.1.1.1` (`https://223.5.5.5/dns-query` when **Region** is China). **Outbound domain strategy** works like the strategy above.

### Only your own DNS { #only-my-dns }

*From version 6.3; off by default.* If your remote DNS doesn't answer, the app uses another server, so sites keep opening. If you chose a DNS for a reason, such as NextDNS for blocking ads, turn on **Use only your remote DNS**: no other server is asked then. But if yours stops answering, sites that go through the proxy won't open.

!!! tip
    If your profile's servers are given by name and the app can't reach them, change **Outbound server resolver** to another server, for example `8.8.8.8`.

## TLS tricks

TLS tricks change the first packet of an encrypted (TLS) connection so the filter can't read the site's name in it. They help with configs that the filter blocks by their SNI, the site name sent at the start of TLS.

!!! note "Which configs do they work on?"
    The tricks are applied to every config that uses **TLS** over TCP, with or without a transport such as **WebSocket**, **gRPC** or **XHTTP**, and to traffic that goes **Direct**. (Before version 6.3, a config on plain TCP was left out.) They don't change **REALITY** configs or configs over QUIC, such as Hysteria2 and TUIC. If the config's own link has a fragment setting, that one is used.

<img width=260 alt="The TLS tricks page" src="/assets/app/DNS-and-TLS-tricks-in-Hiddify-app/en-tls-64.webp" style="display:block;margin:0 auto">

1. **Turn on fragment**: the master switch. The other options can only be changed when it is on.
2. The fragment options:
    - **Fragmentation packets**: which packets are cut: **TLS Hello** (the first one, usually enough) or **1-1** … **1-5**. From version 6.3 there is also **TLS Hello, up to the server name (SNI)**: only the part up to the site's name is cut into pieces and the rest is sent at once, with shorter pauses.
    - **Fragment size**: the size of each piece in bytes, as a range (default `10-30`).
    - **Fragment sleep**: the pause between pieces in milliseconds (default `2-8`).
3. **Turn on mixed SNI case** mixes upper and lower case in the site name (`gOoGlE.cOm`). **Turn on padding** and **Padding size** are in the app, but padding is **not applied** at the moment: switching it on changes nothing.

Tricks can make a connection slower. Turn them on one by one, and turn them off again if they don't help.

How these tricks work, and how to find good values: [How the TLS trick works](/manager/basic-concepts-and-troubleshooting/How-the-TLS-Trick-works-and-its-usage/) and [A good way to find TLS trick values](/manager/basic-concepts-and-troubleshooting/A-good-way-to-find-TLS-trick-values/).

!!! info
    You can also send only some sites direct with the fragment trick: in a routing rule, choose **Direct with fragment**. That rule always cuts the first packet, with the **Fragment size** and **Fragment sleep** values above, even when **Turn on fragment** is off. See [Routing in the Hiddify app](Routing-in-Hiddify-app.md).

### SNI spoof (experimental) { #sni-spoof }

*From version 6.1.* Before the real connection starts, the app sends a fake packet with the name of another, unblocked site. Some filters then think you are opening that site. It works on some networks only.

1. In **SNI spoof (experimental)**, type the name of a site that is open on your network. Empty means off.
2. On a computer, choose in **SNI spoof method** how the fake packet is made. On Linux `fake-ttl` needs no administrator permission; the other methods do, also on Windows and Mac. Android always uses `fake-ttl` and iPhone always `embed`, and neither needs root.
3. If connections fail with `fake-ttl`, lower **SNI spoof TTL** (the default is 8).

It is for proxies with normal TLS, not for REALITY. On iPhone it needs version 6.3 or later. If it doesn't help, clear the name.

## Related articles

- [How to use the Hiddify app](How-to-use-Hiddify-app.md): add a profile, connect, the basic settings
- [How to install the Hiddify app](How-to-install-Hiddify-app.md)
- [DNS tunnels and resolvers (Soar, DNSTT, MasterDNS)](DNS-tunnels-in-Hiddify-app.md)

</div>
