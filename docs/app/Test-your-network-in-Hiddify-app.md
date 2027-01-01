---
title: Test your network with the Hiddify app
description: See what your internet blocks and which kind of proxy can get through, with Network check and Analyse filternet in the Hiddify app, and keep a report of the filtering.
checked: "6.4.0"
---

<div dir="ltr" markdown="1">

# Test your network: what is blocked, and what gets through?

!!! note "For Hiddify app 6.1 and later"
    The pictures are from version 6.1.1 on a computer; the same pages are on phones.

When nothing connects, it helps to know what your internet lets through. The Hiddify app has two tools for this:

| | Network check | Analyse filternet |
|---|---|---|
| How long | A few seconds | One or two minutes |
| What you get | A short answer: which kind of proxy to try | A full report you can keep or send |
| Data used | Very little | More: it downloads files to test the speed |
| Use it when | You don't know which server or protocol to choose | You want to know if the problem is filtering or a weak internet, or you want to complain |

!!! warning "Disconnect first"
    Both tools must run **without the VPN**. If you are connected, they test the VPN and not your own internet.

## Network check { #network-check }

1. Disconnect.
2. Open **Settings** › **Kill switch** › **Check for leaks**, then tap **Check the network**.
3. Tap **Check** and wait a few seconds.

<img width=460 alt="Network check: the network looks open and all six tests work" src="/assets/app/Test-your-network-in-Hiddify-app/en-network-check.webp" style="display:block;margin:0 auto">

The box at the top says what to do:

| Result | What to do |
|---|---|
| **The network looks open** | Any protocol should work. If yours doesn't, the problem is probably the server |
| **Open, but UDP looks blocked** | Use servers over TLS. Hysteria2, TUIC and WireGuard may not work |
| **Use proxies over TLS** | Try servers with REALITY, servers behind a CDN, or turn on [TLS fragment](DNS-and-TLS-tricks-in-Hiddify-app.md) |
| **Try protocols over UDP** | Try Hysteria2, TUIC, WireGuard or WARP |
| **Try proxies without TLS** | Only simple connections get out: VLESS or VMess over WebSocket or HTTP on port 80 may work |
| **Use a DNS tunnel** | Only DNS gets out: see [DNS tunnels](DNS-tunnels-in-Hiddify-app.md). They are slow, but may be the only way |
| **Sign in to the network** | The Wi-Fi wants you to sign in. Open a browser, sign in, and check again |
| **Nothing gets out** | Check that your device is online |

Below it are the six tests: **Plain HTTP**, **Your DNS**, **Public DNS over UDP**, **TLS**, **QUIC** and **IPv6**. Green means it works, and **Partly** means only some sites answered. Tap one to see the details.

If only **IPv6** is blocked, don't worry: many networks don't have it at all.

## Analyse filternet { #filternet }

1. Disconnect.
2. Open **Settings** › **Advanced** › **Analyse filternet**.
3. Tap **Analyse**. You can stop it at any time.
4. When it says **The report is ready**, tap **Open the report** or **Save**.

<img width=460 alt="Analyse filternet: the report is ready, with Open the report and Save" src="/assets/app/Test-your-network-in-Hiddify-app/en-filternet.webp" style="display:block;margin:0 auto">

The report looks at:

- fake DNS answers and DNS over HTTPS;
- TLS, QUIC and sites that are blocked by name;
- large cloud services;
- the speed to servers **inside** your country compared with servers **abroad**.

The last one is the most useful. If sites inside your country are fast and sites abroad are slow, the problem is filtering or the international link, not your antenna or modem. If both are slow, look at your own internet first.

!!! tip "Your privacy"
    Your IP address is hidden in the report, and the app sends it nowhere. It stays on your device until you share it yourself. Still, read it once before you publish it: it can show your internet provider.

This tool is made with [FilterNet](https://github.com/v7lthronyx1/filternet), an open-source project by Aiden Azad.

## Choose a server with the result { #choose }

- Look at the protocol under each server's name on the **Proxies** page, and choose one that fits the result.
- If your profile has none, ask your provider for another kind of server, and send them the result.
- Filtering changes with the hour and the operator. Test mobile data and Wi-Fi separately.
- After connecting, use the [leak test](Leak-test-in-Hiddify-app.md) to see what sites learn about you.

## Related articles

- [Troubleshooting](Troubleshooting-in-Hiddify-app.md)
- [Leak test and service check](Leak-test-in-Hiddify-app.md)
- [DNS tunnels and resolvers](DNS-tunnels-in-Hiddify-app.md)
- [Chain: Extra security and Proxy unblocker](Chain-Extra-security-and-Proxy-unblocker.md)

</div>
