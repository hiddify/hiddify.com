---
title: Share your Hiddify connection (local proxy and network sharing)
description: "Share the VPN connection of your phone or computer with a laptop, TV or game console on the same Wi-Fi, using the Hiddify app."
checked: "6.4.0"
---

<div dir="ltr" markdown="1">

# Share your connection: local proxy and local network sharing

Besides the VPN, the Hiddify app opens a **local proxy** that other apps on the same device can use, and it can **share** the connection with other devices on your home Wi-Fi: a laptop, a TV, a game console. These options are in **Settings → Inbound**.

!!! note "Checked with Hiddify app {{ checked }}"
    Each picture has a **Phone** and a **Computer** tab; the options are the same, computers have a few extra ports.

## Turn sharing on quickly

On the Home page, open **Quick settings** and turn on **Connection sharing**. It is the same switch as **Share on local network** below.

On a computer (the phone looks the same):

<img width=520 alt="Connection sharing in Quick settings" src="/assets/app/Share-your-connection/en-desktop-quick-settings.webp" style="display:block;margin:0 auto">

## The Inbound page

Open **Settings → Inbound**.

=== "Phone"

    <img width=260 alt="The Inbound page" src="/assets/app/Share-your-connection/en-inbound-64.webp" style="display:block;margin:0 auto">

=== "Computer"

    <img width=600 alt="The Inbound page" src="/assets/app/Share-your-connection/en-desktop-inbound.webp" style="display:block;margin:0 auto">


At the top:

- **Service mode**: **VPN** (every app goes through Hiddify) or **Proxy service only** (only apps set to use the proxy). On computers there is also **Set system proxy**, and on Linux **Router (whole network)**. In Quick settings these are shown shorter, for example **Proxy**. See [Hiddify on desktop](Hiddify-app-on-desktop.md).
- **Strict route** and **TUN implementation**: technical VPN options. Leave them as they are.

Under **Local proxy**:

1. **Proxy port (SOCKS5/4, HTTP)**: the local proxy, on port **12334** by default. One port serves SOCKS5, SOCKS4 and HTTP. In VPN mode it is closed (**closed in VPN mode**), because apps already use the VPN.
2. **Keep open in VPN mode**: keeps the local proxy open in VPN mode too, for apps set to use a proxy.
3. **Require password**: apps must send a user name and password. Some apps, such as browsers, can't send a SOCKS password.

When you switch to **Proxy** mode (in **Quick settings**), the app shows how to point an app at the local proxy: **This device** lists the steps, the **Server** (`127.0.0.1`) and **Port**, and whether a password is set (**Set password**). The same window opens from the **Proxy mode · how to use** hint on the Home page.

=== "Phone"

    <img width=260 alt="Using the local proxy on this device" src="/assets/app/Share-your-connection/en-this-device.webp" style="display:block;margin:0 auto">

=== "Computer"

    <img width=360 alt="Using the local proxy on this device" src="/assets/app/Share-your-connection/en-desktop-this-device.webp" style="display:block;margin:0 auto">


Under **Local network sharing**:

4. **Share on local network**: other devices on your network can use the proxy.
5. **Sharing port**: the port for other devices, **12338** by default.

=== "Phone"

    <img width=260 alt="Local network sharing and the proxy secret" src="/assets/app/Share-your-connection/en-sharing.webp" style="display:block;margin:0 auto">

=== "Computer"

    <img width=600 alt="Local network sharing and the proxy secret" src="/assets/app/Share-your-connection/en-desktop-sharing.webp" style="display:block;margin:0 auto">


**Proxy secret** (3) is the password of the proxy. Tap the eye to see it, or **Generate new** for a new one. Without a secret, any app on this device, and any device on the network while you share, can use the proxy.

*From version 6.3,* sharing also works in **VPN** mode on computers, but only if a proxy secret is set.

!!! warning
    Keep a proxy secret while you share on a network you don't control (a café, an office). Anyone on that network could otherwise use your connection.

### Limit who can use it { #limit-sharing }

*From version 6.1.* Under **Local network sharing** you can also set:

- **Allowed devices:** only these IP addresses can use the connection, for example `192.168.1.20`, or a range such as `192.168.1.0/24`. Empty means every device.
- **Share only on these Wi-Fi networks** (Windows and Linux): sharing works only on the networks you name, separated by `;`. On a café's Wi-Fi it then stops by itself. To share over a cable too, turn on **Also share on a wired network**.

### Keep some addresses out of the VPN { #excluded-ranges }

*From version 6.1, in VPN mode.* With **Excluded ranges** on the same page, the addresses you list stay outside Hiddify. Use it if you also have another VPN, a company network or **Tailscale**, which has a ready button. It doesn't work while the [kill switch](Kill-switch-in-Hiddify-app.md) is on.

## Use the shared connection on another device

1. Keep Hiddify connected on the sharing device, and put both devices on the same Wi-Fi.
2. On the sharing device, open the values to enter: switch **Quick settings** to **Proxy** (the window opens by itself the first time), or tap the **Proxy mode · how to use** hint on the Home page. **This device** shows the values for apps on the same device; **Other devices** shows the IP, port, user name (`hiddify` by default) and password for the network, with a QR code (**SOCKS5 · same network only**) and a **Turn on sharing** button if sharing is off. Tap a value to copy it, or use **Copy link** or the **Telegram link**.

    === "Phone"

        <img width=260 alt="The values for other devices" src="/assets/app/Share-your-connection/en-other-devices.webp" style="display:block;margin:0 auto">

    === "Computer"

        <img width=360 alt="The values for other devices" src="/assets/app/Share-your-connection/en-desktop-other-devices.webp" style="display:block;margin:0 auto">


3. On the other device, open the app's or system's proxy settings, choose **SOCKS5** (or HTTP), and enter the IP of the sharing device, the sharing port and, if set, the user name and password.

!!! tip
    Telegram has its own proxy setting: the **Telegram link** fills it in for you.

## Related articles

- [How to use the Hiddify app](How-to-use-Hiddify-app.md): add a profile, connect, the basic settings
- [How to install the Hiddify app](How-to-install-Hiddify-app.md)
- [Router mode on Linux](Router-mode-on-Linux.md): share Hiddify with a whole network from a Linux gateway.
- [Free internet for every device behind an OpenWrt router](How-to-Enable-Free-Internet-Access-for-Clients-Behind-an-OpenWrt-Router-Using-HiddifyCli.md)

</div>
