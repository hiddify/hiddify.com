---
title: All settings of the Hiddify app
description: What every settings page of the Hiddify app is for, what each option in General does and on which devices it is, and links to the full guide of the others.
checked: "6.4.0"
---

<div dir="ltr" markdown="1">

# All settings of the Hiddify app

!!! note "Checked with Hiddify app {{ checked }}"
    The pictures are from a computer. Older versions have fewer options, and some options are only on one kind of device.

You don't need to change anything to use the app: the defaults suit most people. This page tells you what each option is for when you need one.

!!! tip "Changed something and it stopped working?"
    Open **Settings** › **⋮** › **Reset options**. All settings go back to their defaults, and your profiles stay.

## The settings pages { #pages }

<img width=460 alt="The settings page of the Hiddify app" src="/assets/app/Settings-of-Hiddify-app/en-settings.webp" style="display:block;margin:0 auto">

| Page | What it is for | Guide |
|---|---|---|
| **General** | Language, look, starting and small options | [Below](#general) |
| **Device info** | The ID and the app name that are sent to your provider | [Below](#device-info) |
| **Chain** | A second tunnel through WARP, Psiphon or another profile | [Chain](Chain-Extra-security-and-Proxy-unblocker.md) |
| **Kill switch** | Blocks the internet if the VPN drops | [Kill switch](Kill-switch-in-Hiddify-app.md) |
| **Auto select** | How the app picks a server | [How the app picks a server](Default-proxy-and-Balancer-in-Hiddify-app.md) |
| **Routing** | Which sites and apps go through the proxy | [Routing](Routing-in-Hiddify-app.md) |
| **DNS** | How site names are looked up | [DNS and TLS tricks](DNS-and-TLS-tricks-in-Hiddify-app.md) |
| **Inbound** | VPN or proxy mode, and sharing with other devices | [Share your connection](Share-your-connection.md) |
| **TLS tricks** | Ways to get past the filter | [DNS and TLS tricks](DNS-and-TLS-tricks-in-Hiddify-app.md) |
| **Advanced** | A report on your internet's filtering | [Test your network](Test-your-network-in-Hiddify-app.md) |

On phones, **Logs** and **About** are at the end of this list. On computers they are in the side menu.

## General { #general }

<img width=460 alt="The General page" src="/assets/app/Settings-of-Hiddify-app/en-general.webp" style="display:block;margin:0 auto">

### Look and start

| Option | Devices | What it does |
|---|---|---|
| **Language** | All | The language of the app |
| **Theme mode** | All | Light, dark, fully black, or the same as the system |
| **Turn on analytics** | All | Sends anonymous error reports to the developers. Off by default |
| **When closing the window** | Computer | Ask each time, hide the app, or exit |
| **Start at login** | Computer | Opens the app when you sign in, and connects again if it was connected when you quit |
| **Start minimized** | Computer | Starts without showing the window |
| **Keep in the taskbar** / **Keep in the Dock** | Computer | The icon stays while the window is hidden |
| **Show mode on the tray icon** | Computer | From version 6.3: a small letter shows VPN, proxy, system proxy or router while connected. Off by default: [guide](Hiddify-app-on-desktop.md#tray-icon) |
| **Keyboard shortcuts** | Computer | Shortcuts that work in every program: [guide](Hiddify-app-on-desktop.md#shortcuts) |
| **Display speed in notification** | Android | Shows the speed in the notification |
| **Haptic feedback** | Android | A light vibration when you tap |
| **Control from other apps** | Android | From version 6.2: apps such as Tasker can connect and disconnect the VPN. On by default: [guide](Home-widget-and-shortcuts-in-Hiddify-app.md#other-apps) |

### Connection

| Option | Devices | When to change it |
|---|---|---|
| **Turn off battery optimization** | Android | Turn it on if the VPN stops when the screen is off |
| **Always-on VPN** | iPhone, iPad | The system connects again by itself. On Android it is on the [Kill switch](Kill-switch-in-Hiddify-app.md) page |
| **Memory limit** | All except iPhone and iPad | On by default on Android. On a computer, turn it on if the app closes by itself or runs out of memory |
| **Connection test URL** | All | The address used to test servers. Change it only if all servers show an error although they work |
| **Speed test** | All | What the speed test on the Proxies page measures, how much it downloads or uploads, and for how many servers. From version 6.3 also how many at once: one at a time is the most accurate |
| **Trusted root certificates** | All | Leave it on Chrome's list. If your company or school uses its own certificate, choose **This device's list** |
| **Use the system's TLS when available** | Windows, Mac, iPhone | Leave it as it is unless you are asked to change it |
| **Clash API port** | All | For tools that control the app. Change it only if another program uses the same port |

## Device info { #device-info }

- **Subscription user agent:** the app name sent to your provider's server. Some servers choose the format of the configs by it. Change it only if your provider says so.
- **Send device ID (HWID)** and the options under it: for subscriptions with a limited number of devices. See [your device ID](Lock-and-disguise-configs-in-Hiddify-app.md#device-id).
- **Config encryption public key:** for providers who encrypt configs for the app.

## Reset VPN profile (iPhone and Mac) { #reset-vpn-profile }

If the VPN gets stuck on *Connecting* on an iPhone or Mac, tap **Reset VPN profile** in the settings list. It is there only when the system has a VPN entry of Hiddify. The VPN entry in the system is removed, and the app asks for permission again at the next connection. Your own profiles are not deleted.

## Save, move and reset { #backup }

The **⋮** menu at the top of the settings page exports all settings to a file, imports them on another device, or resets them: see [Import, export and reset settings](Import-export-settings-and-edit-profile.md).

## Related articles

- [How to use the Hiddify app](How-to-use-Hiddify-app.md)
- [Home widget and shortcuts](Home-widget-and-shortcuts-in-Hiddify-app.md)
- [The Hiddify app on a computer](Hiddify-app-on-desktop.md)
- [Troubleshooting](Troubleshooting-in-Hiddify-app.md)
- [Import, export and reset settings](Import-export-settings-and-edit-profile.md)

</div>
