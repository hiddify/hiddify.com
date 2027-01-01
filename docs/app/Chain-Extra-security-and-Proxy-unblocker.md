---
title: Chain, Extra security and Proxy unblocker in the Hiddify app
description: "Put WARP or Psiphon in front of or behind your own config in the Hiddify app: to connect a config that is blocked, or for extra security."
checked: "6.4.0"
---

<div dir="ltr" markdown="1">

# Chain: Extra security and Proxy unblocker (WARP and Psiphon)

The Hiddify app can put a second free tunnel, **WARP** or **Psiphon**, in front of or behind your own profile. This is called the **chain**. It has two optional layers, and **only one of them can be on at a time**: turning one on turns the other off.

- **Extra security**: your traffic leaves through WARP or Psiphon *after* your proxy. Use it when you don't trust the proxy, for example a public or free config: the proxy's owner can't see your traffic, and sites see the IP of WARP or Psiphon, not of the proxy.
- **Proxy unblocker**: your proxy is reached *through* WARP or Psiphon. Use it when your own (personal) proxy is filtered: the unblocker gets the connection past the filter.

!!! note "Checked with Hiddify app {{ checked }}"
    The screenshots come from Android; the options are the same on every platform. For the free WARP profile itself, see [How to use WARP in the Hiddify app](How-to-use-WARP-on-Hiddify-App.md).

## The quick way: Quick settings

On the Home page, tap **Quick settings** at the bottom.

<img width=260 alt="Quick settings" src="/assets/app/Chain-Extra-security-and-Proxy-unblocker/en-quick-64.webp" style="display:block;margin:0 auto">

1. **Extra security** ("When you don't trust the proxy"). Once it is on, the line under it says who sets your IP, for example **Your IP is set by WARP**.
2. **Proxy unblocker** ("Gets the proxy past filtering").

Tap the value on the right of either one to choose **Turn off**, **Psiphon**, **WARP** or, from version 6.1, **Profile** ([another profile of yours](#profile-layer)). **Configuration** opens the Chain page with all the options.

The first time you choose WARP or Psiphon, the app shows its terms (**Cloudflare WARP consent** or **Psiphon license agreement**); accept them to continue.

## The Chain page

Open **Settings → Chain** (Extra security & unblocker). It shows the path of your traffic from top to bottom:

<img width=260 alt="The Chain page" src="/assets/app/Chain-Extra-security-and-Proxy-unblocker/en-chain-64.webp" style="display:block;margin:0 auto">

- **App**: your apps' traffic enters the chain here.
- **Extra security** (1): off, Psiphon or WARP.
- **Main profile** (2): your active profile.
- **Unblocker** (3): off, Psiphon or WARP.
- **Filtering**: the traffic leaves for the internet.

The green **Final IP** label shows which layer's IP the sites will see.

<img width=260 alt="Choosing WARP or Psiphon" src="/assets/app/Chain-Extra-security-and-Proxy-unblocker/en-chain-menu-64.webp" style="display:block;margin:0 auto">

!!! tip "Which one should I use?"
    - A public or free config you don't trust → **Extra security**. It may reduce speed.
    - Your own config that is filtered → **Proxy unblocker**. It is only useful for a personal proxy, not for public ones, and makes the proxy a bit slower.
    - The two can't be on together: choose the one that fits your problem.

## WARP options

When a layer is set to WARP, its options appear under it:

<img width=260 alt="WARP options in the chain" src="/assets/app/Chain-Extra-security-and-Proxy-unblocker/en-chain-warp-64.webp" style="display:block;margin:0 auto">

1. **Tunnel**: how WARP connects: **Auto**, **WireGuard**, **AmneziaWG** or **MASQUE**. Leave **Auto** unless WARP does not connect on your network.
2. **License key**: a WARP+ key, if you have one. Free WARP needs none.
3. **MTU**: leave it on **Auto**.

**Auto** tries WireGuard, AmneziaWG and MASQUE at the same time and keeps the fastest one.

On the **Extra security** layer, WARP has only these three options: Tunnel, License key and MTU. The **Proxy unblocker** layer has more, because it has to get past the filter:

- **Endpoint**: where WARP connects. **Assigned by Cloudflare**, **Scan** (the default: the app looks for an address that works on your network) or **Custom**. With **Custom**, two more fields appear: **Address** and **Port**.
- **Scanner** (with **Scan**): its own options, such as max RTT, timeout, how many addresses, ports and ranges. From version 6.3 you can also choose Cloudflare's data centers by airport code: **Only these data centers** (for example `FRA, AMS`) or **Excluded data centers**. It helps when WARP connects but is slow because it lands in a far or throttled data center.
- **WireGuard noise** (for the WireGuard and AmneziaWG tunnels): noise count, mode, size and delay, with modes such as Standard, Random, QUIC, DNS, SIP or STUN. It makes the connection harder to detect. Left empty, the scanner finds noise that gets through.
- **AmneziaWG** (with the AmneziaWG or Auto tunnel): the junk packet options (**Junk packets**, **Min junk size**, **Max junk size**) and the advanced fields.
- **MASQUE** (with the MASQUE or Auto tunnel): HTTP version, server name, IPv6, UDP and keepalive timings, TLS fragment and **Encrypted Client Hello** (ECH).

By default, **Extra security** uses WARP and **Proxy unblocker** uses Psiphon.


If WARP or Psiphon does not connect, try another **Tunnel**, or switch the layer to the other provider.

## Psiphon options { #psiphon }

When a layer is set to Psiphon, you can set:

- **Select server region:** the country of the server, or **Auto**.
- **Protocol** (from version 6.1): how it reaches Psiphon. Leave **Auto** unless it doesn't connect; then try **CDN fronting** or, for the Unblocker only, **Conduit (in-proxy)**, which are harder to block.
- **Keep the same Psiphon exit IP** (from version 6.1): after a reconnect, the app waits longer for the previous server, so your IP stays the same. Useful for sites that sign you out when your IP changes. Reconnecting can be slower.
- **Beast mode** (Unblocker only, from version 6.1): tries every protocol and more servers at once from the start. Turn it on when Psiphon takes very long to connect; it uses more battery and data.
- **Obfuscated server list (OSL) URL:** leave it empty unless someone you trust gave you an address.

## Your own profile as a layer { #profile-layer }

Besides Psiphon and WARP, a layer can be **another profile of yours**. In **Settings → Chain**, choose **Profile** for **Extra security** or **Unblocker**, then **Select profile**.

- As the **Unblocker**: your main server is blocked, but you have another one that works. The connection reaches the main server through it.
- As **Extra security**: you want sites to see the IP of your own server, not that of a public proxy.

From version 6.3 a layer that uses another profile has a filter of its own. While the proxies of that layer are shown on the Proxies page, tap the filter button there to choose how many of them run and which ones.

## A different choice for each profile { #per-profile }

*From version 6.3.* The settings above are for all profiles. If one profile needs something else, for example the unblocker only for your own filtered server:

1. Open **Profiles**, tap **⋮** next to the profile, then **Edit**.
2. Tap **Extra security & unblocker** and choose the app's setting, off, **Extra security** or **Proxy unblocker** for this profile.

    <img width=260 alt="The choice on the profile page" src="/assets/app/Edit-a-profile-in-Hiddify-app/en-own-chain-64.webp" style="display:block;margin:0 auto">

3. To send it through another profile of yours, tap **Select profile**.
4. Tap **Save**.

While that profile is active, Quick settings and the Chain page show and change **its own** setting, and the Chain page says **This profile has its own setting**.

## Related articles

- [How to use the Hiddify app](How-to-use-Hiddify-app.md): add a profile, connect, the basic settings
- [How to install the Hiddify app](How-to-install-Hiddify-app.md)
- [Free profiles in the Hiddify app](Free-profiles-in-Hiddify-app.md)
- [Routing in the Hiddify app](Routing-in-Hiddify-app.md)

</div>
