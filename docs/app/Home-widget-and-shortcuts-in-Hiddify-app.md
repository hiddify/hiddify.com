---
title: Home widget and shortcuts of the Hiddify app
description: "Connect or disconnect the VPN without opening the Hiddify app: the home screen widget, the Quick Settings tile, the app icon's shortcuts and Tasker, on Android and iPhone."
checked: "6.4.0"
---

<div dir="ltr" markdown="1">

# Home widget and shortcuts of the Hiddify app

You don't have to open the app every time to connect. The widget sits on your home screen: one tap connects or disconnects, and it shows the server, its ping and how much data is left.

!!! note "Checked with Hiddify app {{ checked }}"
    The widget was rebuilt in version 6.2. The pictures are the app's own previews; the server and subscription in them are examples.

## Widget sizes { #sizes }

<div class="hi-grid c2">
<figure><img alt="The 4×2 Hiddify widget" src="/assets/app/Home-widget-and-shortcuts-in-Hiddify-app/en-medium-light.webp#only-light" width="340" loading="lazy" style="margin:0 auto"><img alt="The 4×2 Hiddify widget" src="/assets/app/Home-widget-and-shortcuts-in-Hiddify-app/en-medium-dark.webp#only-dark" width="340" loading="lazy" style="margin:0 auto"><figcaption>4×2: subscription, server and buttons</figcaption></figure>
<figure><img alt="The 4×4 Hiddify widget" src="/assets/app/Home-widget-and-shortcuts-in-Hiddify-app/en-large-light.webp#only-light" width="300" loading="lazy" style="margin:0 auto"><img alt="The 4×4 Hiddify widget" src="/assets/app/Home-widget-and-shortcuts-in-Hiddify-app/en-large-dark.webp#only-dark" width="300" loading="lazy" style="margin:0 auto"><figcaption>4×4: everything, larger</figcaption></figure>
<figure><img alt="The Hiddify bar widget" src="/assets/app/Home-widget-and-shortcuts-in-Hiddify-app/en-bar-light.webp#only-light" width="340" loading="lazy" style="margin:0 auto"><img alt="The Hiddify bar widget" src="/assets/app/Home-widget-and-shortcuts-in-Hiddify-app/en-bar-dark.webp#only-dark" width="340" loading="lazy" style="margin:0 auto"><figcaption>4×1: a thin bar (Android only)</figcaption></figure>
<figure><img alt="The 2×2 Hiddify widget" src="/assets/app/Home-widget-and-shortcuts-in-Hiddify-app/en-small-light.webp#only-light" width="190" loading="lazy" style="margin:0 auto"><img alt="The 2×2 Hiddify widget" src="/assets/app/Home-widget-and-shortcuts-in-Hiddify-app/en-small-dark.webp#only-dark" width="190" loading="lazy" style="margin:0 auto"><figcaption>2×2: small</figcaption></figure>
</div>

## Add the widget { #add }

=== "Android"

    1. Hold an empty place on your home screen and tap **Widgets**. The name differs a little between phones.
    2. Find **Hiddify**, hold one of the four sizes and place it on the screen.
    3. In **Widget settings**, choose the buttons you want under the widget and tap **Save**.

    You can change the size and buttons later: hold the widget, then drag its corner or open its settings.

=== "iPhone and iPad"

    1. Hold an empty place on the home screen and add a new widget.
    2. Find **Hiddify** and place one of the three sizes.
    3. To choose the buttons of the large widget, hold it and choose to edit the widget.

    The connect button on the widget itself needs iOS 17 or later.

## What each part does { #parts }

| Tap this | What happens |
|---|---|
| **The big Hiddify button** | Connects or disconnects, without opening the app |
| **The subscription's name** | You choose another profile |
| **⟳ beside the subscription** | The subscription is updated |
| **The server's name** | The Proxies page opens, where you can change the server |
| **Anywhere else** | The app opens |

You choose the buttons in the bottom row: **Extra security**, **Unblocker**, **IPv6**, **App-based routing** (Android), **Connection sharing**, **Kill switch** and **Proxy mode**. A button that is on is coloured.

!!! tip "Sometimes the app opens"
    When the app has to ask you something, a tap on the widget opens it: for example the VPN permission the first time, the kill switch's warning, or the first connection after you changed the profile.

## Other ways, without opening the app { #shortcuts }

- **Quick Settings tile (Android):** pull the panel at the top of the screen all the way down, tap edit, and add the **Hiddify** tile.
- **The app icon (Android):** hold the Hiddify icon to see **Connect**, **Disconnect** and **Toggle**. You can put each one on the home screen by itself.
- **Control Center (iPhone, iOS 18 or later):** edit Control Center and add the **Hiddify** switch.

## Connect from other apps (Android) { #other-apps }

Automation apps such as **Tasker**, **MacroDroid** and Samsung's **Modes and Routines** can do the same three things: connect, disconnect and toggle. For example, the VPN can connect by itself when you leave your home Wi-Fi. In that app, look for Hiddify in the list of shortcuts or app actions.

!!! warning "Any app can do this"
    Android does not say which app sent the request. If you don't use this, turn off **Control from other apps** (from version 6.2) in **Settings → General**. These shortcuts then only open the app.

## With the kill switch on { #kill-switch }

If **Hold to stop** is on in the [kill switch](Kill-switch-in-Hiddify-app.md), one tap does not stop the VPN. On Android the app opens, so you can hold the button; on iPhone you tap again within five seconds.

## Related articles

- [Kill switch](Kill-switch-in-Hiddify-app.md)
- [All settings of the app](Settings-of-Hiddify-app.md)
- [The Hiddify app on computers](Hiddify-app-on-desktop.md)
- [How to use the Hiddify app](How-to-use-Hiddify-app.md)

</div>
