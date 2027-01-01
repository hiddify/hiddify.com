---
draft: false
date: 2026-12-31
slug: hiddify-app-6
authors:
  - hiddify
categories:
  - App
tags:
  - Hiddify
  - Release
description: "Hiddify app 6: a kill switch, a leak test, configs that look like ordinary text, home screen widgets, and server selection by your goal."
cover: /assets/blog/covers/Hiddify-app-v6-is-released-en.webp
---

# Hiddify app 6 is out

!!! abstract "In 30 seconds"
    Hiddify app **6.4.0**, the first stable version of Hiddify 6, came out on 31 December 2026. It keeps your
    real address safe if the VPN drops, shows you what sites can see about you, and can send a config
    that looks like ordinary text. You can connect from the home screen of your phone, and the app picks a
    server for what you do: gaming, streaming, or simply the fastest.

<!-- more -->

## What changes for you

**Safer**

- **Kill switch.** If the VPN drops, the internet is blocked too, so your real address doesn't get out. See
  [Kill switch](/app/Kill-switch-in-Hiddify-app/).
- **Leak test.** In a few seconds you see whether DNS, WebRTC or IPv6 goes around the VPN, with a fix for each.
  The same page shows which services, such as ChatGPT or Netflix, work with your server. See
  [Leak test](/app/Leak-test-in-Hiddify-app/).
- **Configs that look like ordinary text.** Send a config as plain sentences in Persian or English. You can put a
  password on it, let it open on one device only, or hide the server's address from the person who gets it. See
  [Lock and disguise configs](/app/Lock-and-disguise-configs-in-Hiddify-app/).

**A better connection**

- **Auto select by goal.** Choose Fastest, Most stable, Gaming, Streaming or Highest speed, and the app picks the
  server for it. See [How the app picks a server](/app/Default-proxy-and-Balancer-in-Hiddify-app/).
- **Combine your internet connections.** Wi-Fi, mobile data and cable at the same time, for faster downloads. See
  [Combine internet connections](/app/Routing-in-Hiddify-app/#combine-connections).
- **Filter your servers** by country, protocol, ping or name, and leave out insecure ones. See
  [Big subscriptions](/app/Big-subscriptions-in-Hiddify-app/#filter-window).
- **More ways past the filter.** SNI spoof, new Psiphon and WARP profiles, and extra security or the unblocker set
  for each profile on its own. See [Chain](/app/Chain-Extra-security-and-Proxy-unblocker/).
- **Company and university VPNs.** OpenConnect (AnyConnect, GlobalProtect, Fortinet and others), next to OpenVPN. See
  [OpenVPN and OpenConnect](/app/OpenVPN-and-OpenConnect-in-Hiddify-app/).

**Easier to use**

- **Widgets** for Android and iPhone: connect and disconnect without opening the app. See
  [Home widget and shortcuts](/app/Home-widget-and-shortcuts-in-Hiddify-app/).
- **Edit a profile in the app.** Add, fix or remove servers with simple forms, or build a profile of your own. See
  [Edit a profile](/app/Edit-a-profile-in-Hiddify-app/).
- **Where does a site go?** Live connections, and a test that shows which rule decides. See
  [Test a route](/app/Routing-in-Hiddify-app/#test-route).
- **On computers:** keyboard shortcuts, a richer tray menu, control from the terminal, and QR codes read from the
  screen. See [The app on a computer](/app/Hiddify-app-on-desktop/).

The widget on the home screen, and the leak test:

<div style="display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:16px">
<img width=280 alt="The Hiddify widget" src="/assets/app/Home-widget-and-shortcuts-in-Hiddify-app/en-large-dark.webp">
<img width=320 alt="The result of the leak test" src="/assets/app/Leak-test-in-Hiddify-app/en-result.webp">
</div>

## Should I update?

Yes. Update from the store you installed the app from, or download the new version from
[How to install the Hiddify app](/app/How-to-install-Hiddify-app/). Your profiles and settings stay as they are.
On a Mac, version 6 needs macOS 13 (Ventura) or later.

<div class="hi-cta-wrap"><a class="hi-cta" href="/app/How-to-install-Hiddify-app/">Download the Hiddify app</a></div>

??? note "For experts: more changes in 6"
    - A routing rule can use only some of your servers, have a DNS server of its own, and be blocked when none of its
      servers is there; **Other traffic** can go to the proxy, direct, or be blocked.
    - **Use only your remote DNS**, without the app's fallback servers.
    - SSTP and IKEv2 clients, ShadowQUIC and Juicity; the SNI spoof also works on iPhone.
    - Trusted root certificates: Chrome's list by default.
    - The WARP scan can keep to, or leave out, Cloudflare data centers.
    - Less memory on iPhone, faster uploads, and many fixes for reconnecting after sleep or a change of network.
    - A newer core: [Hiddify Core 6.4.0](https://github.com/hiddify/hiddify-core/releases/tag/v6.4.0) with xray-core 26.12.31.
    - Every change: [HISTORY](https://github.com/hiddify/hiddify-app/blob/main/HISTORY.md) ·
      changes [5.9.15 → 6.4.0](https://github.com/hiddify/hiddify-app/compare/v5.9.15...v6.4.0).

## Related articles

- [Kill switch in the Hiddify app](/app/Kill-switch-in-Hiddify-app/)
- [Lock and disguise configs](/app/Lock-and-disguise-configs-in-Hiddify-app/)
- [All settings of the Hiddify app](/app/Settings-of-Hiddify-app/)
- [How to use the Hiddify app](/app/How-to-use-Hiddify-app/)
