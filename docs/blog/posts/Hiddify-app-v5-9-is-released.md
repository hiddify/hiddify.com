---
draft: false
date: 2026-11-19
slug: hiddify-app-5-9
authors:
  - hiddify
categories:
  - App
tags:
  - Hiddify
  - Release
description: "Hiddify app 5.9: only the fastest proxies of a big subscription run, WARP and Psiphon get through more often, Not secure proxies are marked, and you can report a problem from the app."
cover: /assets/blog/covers/Hiddify-app-v5-9-is-released-en.webp
---

# Hiddify app 5.9 is out

!!! abstract "In 30 seconds"
    Hiddify app **5.9.15** came out on 19 November 2026. It is lighter on battery, connects on harder
    networks, and tells you in plain words what is wrong when something fails. With a big subscription,
    only the fastest proxies run; WARP and Psiphon find a way through more often; and you can send a
    report to the team from the app.

<!-- more -->

## What changes for you

- **Big subscriptions stay light.** With more than 20 proxies, only the 5 fastest run and the others
  sleep, to save battery, data and memory. You can change how many, pick by region, or choose them
  yourself. See [Big subscriptions](/app/Big-subscriptions-in-Hiddify-app/).
- **Connects on harder networks.** Psiphon looks for a way in through CDN servers, WARP searches for up
  to three minutes and remembers what works on each network, and when nothing is found the app offers a
  **deep search**. Subscriptions also download on networks that block them more often.
- **Says what is wrong.** When a subscription can't be downloaded, the app says why and what to try. A
  **Connection check** shows where your traffic gets stuck. See
  [When the Hiddify app doesn't connect](/app/Troubleshooting-in-Hiddify-app/).
- **Not secure proxies are marked.** A proxy that anyone on the way can read gets a red **Not secure**
  label that explains why. Each proxy also shows its type, for example `VLESS · XHTTP · REALITY`.
- **Report a problem from the app.** The report carries the logs, with IPs, domains and keys removed on
  your device. It can first turn on 10 minutes of detailed logging. See
  [Logs and reporting a problem](/app/Logs-and-reporting-a-problem/).
- **Lighter on battery and processor.** Animations stop when no one can see them, and the core uses only
  as much power as it needs.
- **More choice in how servers are used**: three balancer strategies (Round robin, Consistent hash,
  Sticky session) and Lowest ping. See [How the Hiddify app picks a server](/app/Default-proxy-and-Balancer-in-Hiddify-app/).
- **OpenVPN profiles**: the app reads `.ovpn` files and `ovpn://` links.
- **21 new languages.**
- **On computers**: VPN mode by default, a **router mode** on Linux that covers a whole network, Linux
  arm64 and RPM packages, and a core that recovers by itself if it crashes.
- **A beta channel**: get new versions before everyone else, if you want. Every update is checked before
  it is installed.

Only the fastest proxies of a big subscription run, and a problem report starts with detailed logging:

<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:16px">
<img width=260 alt="A big subscription: 5 of 210 proxies running" src="/assets/app/Big-subscriptions-in-Hiddify-app/en-card.webp">
<img width=200 alt="Report a problem: catch the problem in the act" src="/assets/app/Logs-and-reporting-a-problem/en-report-trace.webp">
</div>

## Should I update?

Yes. Update from Google Play or the App Store, or download the new version from
[How to install the Hiddify app](/app/How-to-install-Hiddify-app/). Your profiles and settings stay as they are.

<div class="hi-cta-wrap"><a class="hi-cta" href="/app/How-to-install-Hiddify-app/">Download the Hiddify app</a></div>

??? note "For experts: more changes in 5.9"
    - Keep top: a kept proxy that stops answering is replaced, and sleeping proxies are tested again every
      hour; client endpoints, WARP included, take part too.
    - Psiphon as the first hop scans CDN edges with Chrome's TLS handshake; subscriptions are downloaded
      with Chrome's TLS handshake too.
    - The desktop core runs in a process of its own; when the engine crashes, the app stays open and
      recovers.
    - A newer core: xray-core v26.11.9, a Chrome 155 fingerprint, ECH with every fingerprint, fake IPs
      that survive a restart of the core, many fixes for XHTTP, WARP, Psiphon, AmneziaWG and WireGuard.
    - Android gives the core a quarter of the device's memory; the Quick toggle and always-on VPN start
      the core properly.
    - Updates are checked against their SHA-256; one `install.sh` for macOS and Linux.
    - Full notes: [hiddify-app v5.9.15](https://github.com/hiddify/hiddify-app/releases/tag/v5.9.15) ·
      changes [5.5.5 → 5.9.15](https://github.com/hiddify/hiddify-app/compare/v5.5.5...v5.9.15).

## Related articles

- [Big subscriptions: only the fastest proxies stay awake](/app/Big-subscriptions-in-Hiddify-app/)
- [When the Hiddify app doesn't connect](/app/Troubleshooting-in-Hiddify-app/)
- [How the Hiddify app picks a server](/app/Default-proxy-and-Balancer-in-Hiddify-app/)
- [Logs and reporting a problem](/app/Logs-and-reporting-a-problem/)
