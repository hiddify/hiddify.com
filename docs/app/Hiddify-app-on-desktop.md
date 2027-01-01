---
title: The Hiddify app on Windows, macOS and Linux
description: "The Hiddify app on a PC or laptop (Windows, macOS and Linux): VPN or system proxy, administrator permission, start with the computer, and keyboard shortcuts."
checked: "6.4.0"
---

<div dir="ltr" markdown="1">

# The Hiddify app on a computer: VPN or system proxy, administrator permission, tray

On Windows, macOS and Linux, the Hiddify app works like on a phone, with a few things of its own: how it sends your traffic (VPN or system proxy), the administrator permission that VPN mode needs once, the tray icon, and starting with your computer.

!!! note "Checked with Hiddify app {{ checked }}"
    To install the app, see [How to install the Hiddify app](How-to-install-Hiddify-app.md). On a computer the menu is a sidebar on the left (**Home**, **Profiles**, **Connections**, **Settings**, **Logs**, **About**) instead of the tabs at the bottom.


<img width=640 alt="The Hiddify app on a computer (Linux)" src="/assets/app/Hiddify-app-on-desktop/en-home.webp" style="display:block;margin:0 auto">

## VPN or system proxy?

Since 5.9 the app starts in **VPN** mode on computers too. The first time you connect in VPN mode, it asks **Send all apps through the VPN?** with these choices (on Linux **Use router mode** can be there too):

- **Use VPN mode** (**All apps**, recommended): Hiddify adds a virtual network to your computer, and every app goes through it on its own: browsers, Telegram, games, updates. Name lookups (DNS) go through Hiddify too, so sites blocked that way open as well. It needs administrator permission **once**, to install Hiddify's background service; after that it connects without asking. (The Linux AppImage asks at each start.) Turn off other VPN apps while you use it.
- **Use system proxy** (**Browsers and most apps**): Hiddify changes your computer's proxy setting. Apps that follow it, such as browsers, go through Hiddify; the rest (Telegram, many games, some update tools) connect directly. No administrator permission is needed, and Hiddify puts the setting back when you disconnect.

<img width=520 alt="Send all apps through the VPN? VPN mode or system proxy" src="/assets/app/Hiddify-app-on-desktop/en-vpn-or-proxy.webp" style="display:block;margin:0 auto">

**What is this?** in that window explains both. If you pick the system proxy, the app says **Switched to system proxy mode. You can change it in Settings.**

When you choose VPN mode, the system asks for permission: on Windows click **Yes**; on macOS enter your Mac password; on Linux enter your password. If you cancel that prompt or type a wrong password, the app shows the same choices again: try once more, or pick **Use system proxy**.

## Change the mode later

- **Settings → Inbound → Service mode**: **VPN**, **Set system proxy**, **Proxy service only** (only apps you point at the local proxy, port 12334), and on Linux **Router (whole network)**, see [Router mode on Linux](Router-mode-on-Linux.md).
- The **Quick settings** on the Home page, or the tray icon menu.

<img width=640 alt="Quick settings: Proxy, System proxy, VPN and Router" src="/assets/app/Hiddify-app-on-desktop/en-quick-settings.webp" style="display:block;margin:0 auto">

Click **Quick settings** at the bottom of the Home page: the buttons at the top switch the mode (Router appears on Linux only).


## Administrator permission for a profile

Some settings of a profile work better with administrator permission. Then the app asks **Administrator permission recommended**: **Run as administrator**, or **Continue without administrator permission** (those settings are turned off for this connection). **Show configurations** lists which settings need it, and **Don't ask again for this profile** remembers your answer.

You can change that answer on the profile's page (profile **⋮ → Edit**): **Administrator permission**: **Ask each time**, **Always use administrator permission** or **Always continue without administrator permission**.

## Tray icon { #tray-icon }

The app puts an icon in the system tray (on Linux, in the top bar). Its menu has:

- **Dashboard** (Linux): opens the window.
- **Connect** / **Disconnect**.
- **Service mode**: switch between the modes.
- **Profile** and **Proxy** (from version 6.1): switch to another profile or server without opening the window.
- **Copy terminal proxy command** (from version 6.1): copies a command that makes programs in a terminal use Hiddify. Paste it in the terminal. In VPN mode you don't need it.
- **Quit**: closes the app and disconnects.

From version 6.3 the **color** of the icon, in the tray and in the taskbar or Dock, shows the state: blue is disconnected, amber is connecting (or no server answers), green is connected and red means the connection failed. With **Settings → General → Show mode on the tray icon**, a small letter also shows the mode: V for VPN, P for proxy, S for system proxy and R for router.

## Start with your computer, and closing the window

In **Settings → General**:

- **Start at login**: the app opens when you sign in to your computer, and connects again if it was connected when you quit.
- **Start minimized**: it starts in the tray, without a window.
- **When closing the window**: **Ask each time**, hide the app to the tray (it stays connected), or exit it. When asked (**Hide or exit the app?**), **Remember this choice** saves your answer.

## Keyboard shortcuts { #shortcuts }

*From version 6.1.* In **Settings → General → Keyboard shortcuts** you can set a shortcut that works in every program:

- **Connect or disconnect**
- **Switch to the next service mode**

Click one and press the keys, for example `Ctrl+Alt+H`. If the app says **Could not register**, another program uses the same keys; choose others. On Linux with Wayland this may not be possible; there, set a shortcut for the command `HiddifyCli app toggle` in your desktop's own keyboard settings.

## Control the app from a terminal { #terminal }

*From version 6.1.* `HiddifyCli`, which is installed with the app, controls the running app. It is useful in scripts. On a Mac, type `/Applications/Hiddify.app/Contents/MacOS/Hiddify` instead of `HiddifyCli`:

| Command | What it does |
|---|---|
| `HiddifyCli app status` | Shows the state |
| `HiddifyCli app connect` / `disconnect` / `toggle` | Connects, disconnects or switches |
| `HiddifyCli app profiles` / `profile NAME` | Lists the profiles / switches to one |
| `HiddifyCli app proxies` / `proxy NAME` | Lists the servers / switches to one |
| `HiddifyCli app mode vpn` | Changes the mode (`vpn`, `system-proxy` or `proxy`) |

## Other settings only on computers

- **Settings → General → Use the system's TLS when available**: connections without a TLS fingerprint use the TLS of Windows or macOS. This option is not shown on Linux.
- **Settings → Inbound** has extra ports: **Direct port**, on Linux and macOS also **Redirect port**, and on Linux also **Transparent proxy port**. These ports are off until you set them, and the Mac App Store version has neither of the last two.
- Routing rules can match **Process names** and **Process paths** (for example `chrome.exe`): see [Choose which apps use the VPN](Per-app-routing-in-Hiddify-app.md#on-a-computer).

## Related articles

- [How to use the Hiddify app](How-to-use-Hiddify-app.md): add a profile, connect, the basic settings

- [Share your connection](Share-your-connection.md)
- [Logs and reporting a problem](Logs-and-reporting-a-problem.md)

</div>
