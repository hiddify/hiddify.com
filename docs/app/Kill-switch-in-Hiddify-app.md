---
title: "The kill switch in the Hiddify app: no traffic leaves outside the VPN"
description: "With the Hiddify app's kill switch, if the VPN drops, can't connect or Hiddify crashes, no traffic goes out directly. How to turn it on, what changes, the options, how it works on Android, iPhone, Mac, Windows and Linux, and what to do if the internet stays off."
checked: "6.4.0"
---

<div dir="ltr" markdown="1">

# Kill switch: no traffic leaves outside the VPN

!!! info "From version 6"
    The kill switch came in **version 6** of the Hiddify app. The pictures are from version 6.2. Have version 5 or older? [Update the app](/app/How-to-install-Hiddify-app/): it is free, and your profiles and settings stay.

While the VPN is connected, your traffic goes through the tunnel. But at a few moments it does not: while the app is still connecting, when the connection drops, or when the app crashes. At those moments apps may go to the internet **directly**, without the VPN, and your real address can be seen.

The **kill switch** works like a fuse: when there is no VPN, the way to the internet is closed. Traffic goes through the VPN, or it does not go at all.

<div class="hi-grid c3">
<div class="hi-opt"><span class="hi-ic green"><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M10 17l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9m-6-8L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4Z"/></svg></span><div class="tx"><b>While connecting</b><span>Nothing goes out until the VPN is fully connected.</span></div></div>
<div class="hi-opt"><span class="hi-ic amber"><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M2.28 3 1 4.27l2.5 2.5C2.56 7.94 2 9.39 2 11a9 9 0 0 0 9 9c1.61 0 3.06-.56 4.23-1.5L19.73 23 21 21.72 2.28 3M11 18a7 7 0 0 1-7-7c0-1.05.24-2.05.65-2.95l9.3 9.3c-.9.41-1.9.65-2.95.65m1-14.95V5a7 7 0 0 1 6.95 6H21a9 9 0 0 0-9-7.95M12 9V7a4 4 0 0 1 4 4h-2a2 2 0 0 0-2-2Z"/></svg></span><div class="tx"><b>When the connection drops</b><span>The internet stays closed until it connects again.</span></div></div>
<div class="hi-opt"><span class="hi-ic pink"><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M13 14h-2V9h2m0 9h-2v-2h2M1 21h22L12 2 1 21Z"/></svg></span><div class="tx"><b>If the app crashes</b><span>Even after a crash, traffic does not go out directly.</span></div></div>
</div>

## Turn it on { #turn-on }

1. Open **Settings → Kill switch**.
2. Turn on the switch at the top of the page.
3. The **Turn on the kill switch?** window explains what changes. If you agree, press **Turn on**.

<div class="hi-grid c2">
<figure><img alt="The Kill switch page in the Hiddify app" src="/assets/app/Kill-switch-in-Hiddify-app/en-page-62.webp" loading="lazy" style="border-radius:14px"><figcaption>The Kill switch page</figcaption></figure>
<figure><img alt="The warning before the kill switch is turned on" src="/assets/app/Kill-switch-in-Hiddify-app/en-warning-62.webp" loading="lazy" style="border-radius:14px"><figcaption>Before it turns on, the app shows this warning</figcaption></figure>
</div>

!!! warning "Know this first"
    If the VPN drops or can't connect, **you have no internet until it connects again or you turn the kill switch off.** That is exactly the kill switch's job, so first make sure your profile connects well.

## What changes while it is on { #what-changes }

- **Always VPN mode:** the app runs in VPN mode with strict routing, and while the kill switch is on you can't choose the proxy modes.
- **Sites of your region also go through the proxy,** not directly. They may be slower, and sites that open only from inside your country (some banks, for example) may not open. If you need them, turn on [Custom routing](#custom-routing).
- **Hold to disconnect:** to disconnect, **hold** the connect button (about a second and a half). A short tap only shows a hint. The same goes for the system tray, the Android tile, the notification and the [widget](Home-widget-and-shortcuts-in-Hiddify-app.md#kill-switch), so a stray tap does not drop the VPN.

## Options { #options }

<div class="hi-grid c2">
<div class="hi-opt"><span class="hi-ic pink"><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M17.66 11.2c-.23-.3-.51-.56-.77-.82-.67-.6-1.43-1.03-2.07-1.66C13.33 7.26 13 4.85 13.95 3c-.95.23-1.78.75-2.49 1.32-2.59 2.08-3.61 5.75-2.39 8.9.04.1.08.2.08.33 0 .22-.15.42-.35.5-.23.1-.47.04-.66-.12a.58.58 0 0 1-.14-.17c-1.13-1.43-1.31-3.48-.55-5.12C5.78 10 4.87 12.3 5 14.47c.06.5.12 1 .29 1.5.14.6.41 1.2.71 1.73 1.08 1.73 2.95 2.97 4.96 3.22 2.14.27 4.43-.12 6.07-1.6 1.83-1.66 2.47-4.32 1.53-6.6l-.13-.26c-.21-.46-.77-1.26-.77-1.26m-3.16 6.3c-.28.24-.74.5-1.1.6-1.12.4-2.24-.16-2.9-.82 1.19-.28 1.9-1.16 2.11-2.05.17-.8-.15-1.46-.28-2.23-.12-.74-.1-1.37.17-2.06.19.38.39.76.63 1.06.77 1 1.98 1.44 2.24 2.8.04.14.06.28.06.43.03.82-.33 1.72-.93 2.27Z"/></svg></span><div class="tx"><b>Firewall block</b><span>Windows, Linux and Mac: a system firewall rule blocks anything outside the tunnel, even if the core stops. Under it are the firewall status and a <b>Check</b> button.</span></div></div>
<div class="hi-opt"><span class="hi-ic green"><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M10 2c-1.1 0-2 .9-2 2v2c0 1.1.9 2 2 2h1v2H2v2h4v2H5c-1.1 0-2 .9-2 2v2c0 1.1.9 2 2 2h4c1.1 0 2-.9 2-2v-2c0-1.1-.9-2-2-2H8v-2h8v2h-1c-1.1 0-2 .9-2 2v2c0 1.1.9 2 2 2h4c1.1 0 2-.9 2-2v-2c0-1.1-.9-2-2-2h-1v-2h4v-2h-9V8h1c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2h-4Z"/></svg></span><div class="tx"><b>Allow local network <small>· on by default</small></b><span>The printer, NAS and home router work while the internet is closed.</span></div></div>
<div class="hi-opt"><span class="hi-ic "><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M14 4l2.29 2.29-2.88 2.88 1.42 1.42 2.88-2.88L20 10V4h-6m-4 0H4v6l2.29-2.29 4.71 4.7V20h2v-8.41l-5.29-5.3L10 4Z"/></svg></span><div class="tx"><b>Custom routing <small>· from version 6.1 · off by default</small></b><span>Sites of your region open directly, as before. Read more <a href="#custom-routing">below</a>.</span></div></div>
<div class="hi-opt"><span class="hi-ic "><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M10 9a2 2 0 0 1 2-2 2 2 0 0 1 2 2v4.47l1.21.13 4.94 2.19c.53.24.85.77.85 1.35v4.36c-.03.82-.68 1.47-1.5 1.5H13c-.38 0-.74-.15-1-.43l-4.9-4.2.74-.77c.19-.21.46-.32.74-.32h.22L10 19V9m2-4a4 4 0 0 0-4 4c0 1.5.8 2.77 2 3.46v-1.22C9.39 10.69 9 9.89 9 9a3 3 0 0 1 3-3 3 3 0 0 1 3 3c0 .89-.39 1.69-1 2.24v1.22c1.2-.69 2-1.96 2-3.46a4 4 0 0 0-4-4Z"/></svg></span><div class="tx"><b>Hold to stop <small>· on by default</small></b><span>Tapping the connect button, the system menu, the notification or the tile does not stop the VPN; you hold it.</span></div></div>
<div class="hi-opt"><span class="hi-ic amber"><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M3 17v2h6v-2H3M3 5v2h10V5H3m10 16v-2h8v-2h-8v-2h-2v6h2M7 9v2H3v2h4v2h2V9H7m14 4v-2H11v2h10m-6-4h2V7h4V5h-4V3h-2v6Z"/></svg></span><div class="tx"><b>Show in quick settings <small>· off by default</small></b><span>Shows the kill switch in the quick settings of the home page too. While it is on, it is always shown there.</span></div></div>
<div class="hi-opt"><span class="hi-ic pink"><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M21 19v1H3v-1l2-2v-6c0-3.1 2.03-5.83 5-6.71V4a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.29c2.97.88 5 3.61 5 6.71v6l2 2m-7 2a2 2 0 0 1-2 2 2 2 0 0 1-2-2h4Z"/></svg></span><div class="tx"><b>Push notifications through the VPN <small>· iPhone and iPad · from version 6.2</small></b><span>Apple notifications go through the proxy too, and stop if the proxy is down. Needs iOS 16.4 or later; reconnect after you turn it on.</span></div></div>
</div>

At the bottom of the same page is **Check for leaks**, which shows what sites can see about you.

## Routing and the kill switch { #custom-routing }

The Hiddify app normally opens the sites of your region directly. The kill switch turns this off, so those sites don't see your IP either. With the **Custom routing** option (from version 6.1), you choose:

<div class="hi-grid c2">
<div class="hi-opt"><span class="hi-ic green"><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12 1 3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4Z"/></svg></span><div class="tx"><b>Off (default)</b><span>Sites of your region go through the proxy too. Better for hiding your IP.</span></div></div>
<div class="hi-opt"><span class="hi-ic amber"><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M14 4l2.29 2.29-2.88 2.88 1.42 1.42 2.88-2.88L20 10V4h-6m-4 0H4v6l2.29-2.29 4.71 4.7V20h2v-8.41l-5.29-5.3L10 4Z"/></svg></span><div class="tx"><b>On</b><span>Sites of your region open directly: faster, and right for sites that open only from inside your country.</span></div></div>
</div>

To turn it on, go to **Settings → Kill switch → Options** and switch on **Custom routing**. The app shows this warning first:

<img width=460 alt="The app's warning before Custom routing is turned on" src="/assets/app/Kill-switch-in-Hiddify-app/en-custom-routing.webp" style="display:block;margin:0 auto">

The rest of the kill switch stays as it is: if the VPN drops, the internet is still blocked.

!!! warning "Check your own rules too"
    The kill switch only stops the sites of your **region** from going directly. If you made a rule of your own in **Settings → Routing** that sends traffic **Direct**, or set **Other traffic** (from version 6.2) to **Direct**, that traffic still goes directly, even with **Custom routing** off, and sites see your own IP. If you don't want this, turn that rule off and set **Other traffic** to **Proxy**. More: [Routing in the Hiddify app](Routing-in-Hiddify-app.md).

## On each system { #platforms }

The kill switch uses each system's own tools:

- **Android:** while the app connects, and if the core stops by itself, the app keeps a closed tunnel that takes all traffic and drops it. The notification says so. Its **Stop** button ends the block, so you get your normal internet back. The Kill switch page has an **Always-on VPN** row that opens Android's VPN settings: if you also turn on "Always-on VPN" and "Block connections without VPN" there, traffic stays blocked even when Hiddify is not running at all.
- **iPhone, iPad and Mac (App Store version):** the kill switch is Apple's own option that keeps every network inside the VPN. No administrator rights and no firewall rule are needed.
- **Windows and Linux (and the Mac version from the website):** Hiddify's VPN service keeps a firewall rule, so administrator rights are needed once. The rule is removed when you turn the kill switch off, or when you uninstall Hiddify.

## If the internet stays off { #stuck }

1. First open the app and connect again. If it does not connect, open **Settings → Kill switch** and turn the switch off.
2. On Windows and Linux, if the internet still does not come back after turning it off, the app shows a **The firewall is still on** window. You can run this command yourself (Windows: in Command Prompt as administrator; Linux: with `sudo`):

    ```
    HiddifyCli admin_bgservice killswitch release
    ```

3. On Android, if you turned on "Block connections without VPN" in the system settings, turn that off too.

## Related articles

- [How to use the Hiddify app](How-to-use-Hiddify-app.md)
- [Routing in the Hiddify app](Routing-in-Hiddify-app.md)
- [Chain, Extra security and Proxy unblocker](Chain-Extra-security-and-Proxy-unblocker.md)
- [DNS settings and TLS tricks](DNS-and-TLS-tricks-in-Hiddify-app.md)
- [When the Hiddify app does not connect](Troubleshooting-in-Hiddify-app.md)

</div>
