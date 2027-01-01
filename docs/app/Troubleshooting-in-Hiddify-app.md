---
title: "When the Hiddify app doesn't connect: messages and what to do"
description: "What the Hiddify app's checks and messages mean, and what to do: Connection check, a proxy that doesn't respond, WARP or Psiphon finding no way through, a subscription that won't download, insecure proxies, and saved data that can't be opened."
---

<div dir="ltr" markdown="1">

# When the Hiddify app doesn't connect

The Hiddify app checks your connection by itself and tells you in plain words what is wrong. This page explains each message and what to do about it.

## Start here: four quick checks

<div class="hi-grid c2">
<div class="hi-opt"><span class="hi-ic green"><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M16.36 14c.08-.66.14-1.32.14-2 0-.68-.06-1.34-.14-2h3.38c.16.64.26 1.31.26 2s-.1 1.36-.26 2m-5.15 5.56c.6-1.11 1.06-2.31 1.38-3.56h2.95a8.03 8.03 0 0 1-4.33 3.56M14.34 14H9.66c-.1-.66-.16-1.32-.16-2 0-.68.06-1.35.16-2h4.68c.09.65.16 1.32.16 2 0 .68-.07 1.34-.16 2M12 19.96c-.83-1.2-1.5-2.53-1.91-3.96h3.82c-.41 1.43-1.08 2.76-1.91 3.96M8 8H5.08A7.923 7.923 0 0 1 9.4 4.44C8.8 5.55 8.35 6.75 8 8m-2.92 8H8c.35 1.25.8 2.45 1.4 3.56A8.008 8.008 0 0 1 5.08 16m-.82-2C4.1 13.36 4 12.69 4 12s.1-1.36.26-2h3.38c-.08.66-.14 1.32-.14 2 0 .68.06 1.34.14 2M12 4.03c.83 1.2 1.5 2.54 1.91 3.97h-3.82c.41-1.43 1.08-2.77 1.91-3.97M18.92 8h-2.95a15.65 15.65 0 0 0-1.38-3.56c1.84.63 3.37 1.9 4.33 3.56M12 2C6.47 2 2 6.5 2 12a10 10 0 0 0 10 10 10 10 0 0 0 10-10A10 10 0 0 0 12 2Z"/></svg></span><div class="tx"><b>1. Is the internet on?</b><span>Turn the VPN off and open a site. If nothing opens, the problem is your Wi-Fi or mobile data, not the app.</span></div></div>
<div class="hi-opt"><span class="hi-ic "><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12 18a6 6 0 0 1-6-6c0-1 .25-1.97.7-2.8L5.24 7.74A7.93 7.93 0 0 0 4 12a8 8 0 0 0 8 8v3l4-4-4-4m0-11V1L8 5l4 4V6a6 6 0 0 1 6 6c0 1-.25 1.97-.7 2.8l1.46 1.46A7.93 7.93 0 0 0 20 12a8 8 0 0 0-8-8Z"/></svg></span><div class="tx"><b>2. Update the profile</b><span>Tap the update button next to the profile name: your provider may have changed the servers.</span></div></div>
<div class="hi-opt"><span class="hi-ic amber"><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12 16a3 3 0 0 1-3-3c0-1.12.61-2.1 1.5-2.61l9.71-5.62-5.53 9.58c-.5.98-1.51 1.65-2.68 1.65m0-13c1.81 0 3.5.5 4.97 1.32l-2.1 1.21C14 5.19 13 5 12 5a8 8 0 0 0-8 8c0 2.21.89 4.21 2.34 5.65h.01c.39.39.39 1.02 0 1.41-.39.39-1.03.39-1.42.01A9.969 9.969 0 0 1 2 13 10 10 0 0 1 12 3m10 10c0 2.76-1.12 5.26-2.93 7.07-.39.38-1.02.38-1.41-.01a.996.996 0 0 1 0-1.41A7.95 7.95 0 0 0 20 13c0-1-.19-2-.54-2.9L20.67 8C21.5 9.5 22 11.18 22 13Z"/></svg></span><div class="tx"><b>3. Try another server</b><span>Open the proxies page and pick another one, or let the app choose the fastest (see below).</span></div></div>
<div class="hi-opt"><span class="hi-ic pink"><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M21 11c0 5.55-3.84 10.74-9 12-5.16-1.26-9-6.45-9-12V5l9-4 9 4v6m-9 10c3.75-1 7-5.46 7-9.78V6.3l-7-3.12L5 6.3v4.92C5 15.54 8.25 20 12 21m2.8-10V9.5C14.8 8.1 13.4 7 12 7S9.2 8.1 9.2 9.5V11c-.6 0-1.2.6-1.2 1.2v3.5c0 .7.6 1.3 1.2 1.3h5.5c.7 0 1.3-.6 1.3-1.2v-3.5c0-.7-.6-1.3-1.2-1.3m-1.3 0h-3V9.5c0-.8.7-1.3 1.5-1.3s1.5.5 1.5 1.3V11Z"/></svg></span><div class="tx"><b>4. Your own server is filtered?</b><span>Turn on <a href="../Chain-Extra-security-and-Proxy-unblocker/">Proxy unblocker</a> in Quick settings.</span></div></div>
</div>

## The selected proxy doesn't respond

When the server you chose stops answering while others work, the speed button on the proxy card at the bottom of the Home page turns into an offer to **switch to the fastest** server. Tap it, and the app moves to the fastest one that answers.

The app keeps testing your servers in the background. If you would rather never pick by hand, choose the goal **Fastest** in **Settings → Auto select** (in version 5: **Default proxy** on **Lowest ping**): see [How the Hiddify app picks a server](Default-proxy-and-Balancer-in-Hiddify-app.md).

## Connection check (with the chain on)

When [Extra security or Proxy unblocker](Chain-Extra-security-and-Proxy-unblocker.md) is on, a small badge with its name appears on the connect button. Tap it to open **Connection check**: it shows, step by step, where your traffic gets stuck.

<div class="hi-ex"><div class="hd">Example: Connection check</div>
<div class="hi-row"><span class="hi-tag">Fastest server</span><span class="to"></span><span class="hi-sv d">Connected</span></div>
<div class="hi-row"><span class="hi-tag">Selected proxy</span><span class="to"></span><span class="hi-sv down">Not responding</span><span class="why">tap <b>Switch to fastest</b></span></div>
<div class="hi-row"><span class="hi-tag">WARP</span><span class="to"></span><span class="why">Waits for the selected proxy to respond</span></div>
</div>

What the chain step can say:

- **Connected**: it works.
- **Connecting…**: still on its way, wait a little.
- **Couldn't connect** or **Connected, but it doesn't answer**: tap **Change** to switch it to the other provider (WARP or Psiphon), or **Turn off** to go on without it.
- **Waits for the selected proxy to respond**: the chain step is fine; the problem is the proxy before it.

When everything works, the top line says **Your traffic gets through**. **Test again** repeats the check.

## WARP or Psiphon finds no way through

On a heavily filtered network, WARP and Psiphon first search for a way through (a WARP address that works, a Psiphon route). If that search finds nothing in a few minutes, the app asks **Keep searching?**

- **Deep search** keeps looking with no time limit. It can take hours and uses a lot of battery and processor, so keep the phone charging.
- **Not now** stops; the app asks again on the next connection.

For Psiphon you can also pick the country it exits from: on the proxy card at the bottom of the Home page, tap the Psiphon line (or long-press Psiphon on the proxies page), then **Change country**.

## The subscription won't download

When a profile can't be updated, the app shows why, in a window with three parts:

1. A title and a short reason, for example **Subscription not found**.
2. **Where it stopped**: on **Your device**, on the **Internet** (usually a filter) or at the **VPN provider**.
3. **What you can try**: the steps that fit this problem. **Copy details** copies the technical details for your provider.

The most common messages:

<div class="hi-grid c2">
<div class="hi-opt"><span class="hi-ic pink"><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12 2c5.5 0 10 4.5 10 10s-4.5 10-10 10S2 17.5 2 12 6.5 2 12 2m0 2c-1.9 0-3.6.6-4.9 1.7l11.2 11.2c1-1.4 1.7-3.1 1.7-4.9 0-4.4-3.6-8-8-8m4.9 14.3L5.7 7.1C4.6 8.4 4 10.1 4 12c0 4.4 3.6 8 8 8 1.9 0 3.6-.6 4.9-1.7Z"/></svg></span><div class="tx"><b>The VPN provider refused this link</b><span>The subscription may have expired, been turned off or used up its data. Ask your provider.</span></div></div>
<div class="hi-opt"><span class="hi-ic amber"><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M10.59 13.41c.41.39.41 1.03 0 1.42-.39.39-1.03.39-1.42 0a5.003 5.003 0 0 1 0-7.07l3.54-3.54a5.003 5.003 0 0 1 7.07 0 5.003 5.003 0 0 1 0 7.07l-1.49 1.49c.01-.82-.12-1.64-.4-2.42l.47-.48a2.982 2.982 0 0 0 0-4.24 2.982 2.982 0 0 0-4.24 0l-3.53 3.53a2.982 2.982 0 0 0 0 4.24m2.82-4.24c.39-.39 1.03-.39 1.42 0a5.003 5.003 0 0 1 0 7.07l-3.54 3.54a5.003 5.003 0 0 1-7.07 0 5.003 5.003 0 0 1 0-7.07l1.49-1.49c-.01.82.12 1.64.4 2.43l-.47.47a2.982 2.982 0 0 0 0 4.24 2.982 2.982 0 0 0 4.24 0l3.53-3.53a2.982 2.982 0 0 0 0-4.24.973.973 0 0 1 0-1.42Z"/></svg></span><div class="tx"><b>Subscription not found</b><span>Check that you copied the whole link, or ask your provider for a new one.</span></div></div>
<div class="hi-opt"><span class="hi-ic pink"><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12 2 1 21h22M12 6l7.53 13H4.47M11 10v4h2v-4m-2 6v2h2v-2"/></svg></span><div class="tx"><b>Connection cut, possibly filtered</b><span>Your network is probably filtering the server. Try mobile data instead of Wi-Fi, or ask for another link.</span></div></div>
<div class="hi-opt"><span class="hi-ic "><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M16.36 14c.08-.66.14-1.32.14-2 0-.68-.06-1.34-.14-2h3.38c.16.64.26 1.31.26 2s-.1 1.36-.26 2m-5.15 5.56c.6-1.11 1.06-2.31 1.38-3.56h2.95a8.03 8.03 0 0 1-4.33 3.56M14.34 14H9.66c-.1-.66-.16-1.32-.16-2 0-.68.06-1.35.16-2h4.68c.09.65.16 1.32.16 2 0 .68-.07 1.34-.16 2M12 19.96c-.83-1.2-1.5-2.53-1.91-3.96h3.82c-.41 1.43-1.08 2.76-1.91 3.96M8 8H5.08A7.923 7.923 0 0 1 9.4 4.44C8.8 5.55 8.35 6.75 8 8m-2.92 8H8c.35 1.25.8 2.45 1.4 3.56A8.008 8.008 0 0 1 5.08 16m-.82-2C4.1 13.36 4 12.69 4 12s.1-1.36.26-2h3.38c-.08.66-.14 1.32-.14 2 0 .68.06 1.34.14 2M12 4.03c.83 1.2 1.5 2.54 1.91 3.97h-3.82c.41-1.43 1.08-2.77 1.91-3.97M18.92 8h-2.95a15.65 15.65 0 0 0-1.38-3.56c1.84.63 3.37 1.9 4.33 3.56M12 2C6.47 2 2 6.5 2 12a10 10 0 0 0 10 10 10 10 0 0 0 10-10A10 10 0 0 0 12 2Z"/></svg></span><div class="tx"><b>Server address not found</b><span>A typo in the link, or a network that blocks its name. Try another network.</span></div></div>
<div class="hi-opt"><span class="hi-ic amber"><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12 20a7 7 0 0 1-7-7 7 7 0 0 1 7-7 7 7 0 0 1 7 7 7 7 0 0 1-7 7m7.03-12.61 1.42-1.42c-.45-.51-.9-.97-1.41-1.41L17.62 6c-1.55-1.26-3.5-2-5.62-2a9 9 0 0 0-9 9 9 9 0 0 0 9 9c5 0 9-4.03 9-9 0-2.12-.74-4.07-1.97-5.61M11 14h2V8h-2m4-7H9v2h6V1Z"/></svg></span><div class="tx"><b>The server didn't answer</b><span>The server is down or blocked. Try again later or on another network.</span></div></div>
<div class="hi-opt"><span class="hi-ic green"><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M11 10v2H9v2H7v-2H5.8c-.4 1.2-1.5 2-2.8 2-1.7 0-3-1.3-3-3s1.3-3 3-3c1.3 0 2.4.8 2.8 2H11m-8 0c-.6 0-1 .4-1 1s.4 1 1 1 1-.4 1-1-.4-1-1-1m13 4c2.7 0 8 1.3 8 4v2H8v-2c0-2.7 5.3-4 8-4m0-2c-2.2 0-4-1.8-4-4s1.8-4 4-4 4 1.8 4 4-1.8 4-4 4Z"/></svg></span><div class="tx"><b>The server's certificate isn't trusted</b><span>Check that your device's date and time are right, then try another network.</span></div></div>
</div>

Others are **No internet connection**, **Too many tries** (wait a few minutes), **The VPN provider's server has a problem** (try again later) and **The subscription is too large**.

## Windows: "IP forwarding in Windows blocks the VPN" { #ip-forwarding }

*From version 6.2.* While **Mobile hotspot** or internet sharing is on in Windows, it can happen that no server answers. The app shows a card with this title on the home page. Click **Turn off**, and the app fixes it and tests the servers again.

- This stops the hotspot and internet sharing on that network adapter. Hiddify turns it back on when you disconnect.
- If it can't be turned off, turn off **Mobile hotspot** in Windows Settings yourself and connect again.

## "Your device closed Hiddify" { #closed-by-device }

*From version 6.2.* This means the app did not crash: the phone itself closed it to save battery or memory, and the VPN stopped. To keep it from happening again:

1. In **Settings → General**, turn on **Turn off battery optimization**.
2. If your phone has an "Autostart" setting, allow it for Hiddify.

## A proxy marked "Insecure"

Some proxies send your traffic without real encryption: no TLS, encryption turned off, a weak method, or TLS that accepts any certificate. The app marks them **Insecure** (**Not secure** in version 5); tap the label to see the exact reason.

Sites with HTTPS stay protected, but everything else, including which sites you visit, can be seen and changed by your network. Prefer a proxy with TLS or REALITY, ask your provider for a secure config, or turn on [Extra security](Chain-Extra-security-and-Proxy-unblocker.md).

## "Check this link first"

A subscription can carry a support or website link. If its address is not one the app knows, the app warns before opening it: **This link isn't verified**. If you are not fully sure, don't pay or share sensitive information there. The **Open** button waits a few seconds on purpose.

## "Saved data can't be opened"

Rarely, the app can't read its saved profiles:

- **Saved data is from a newer version**: you installed an older Hiddify over a newer one. Tap **Download latest version** to keep everything, or **Wipe data** to use this version; your subscriptions are added back where possible.
- **Saved data can't be opened**: the saved data is damaged. **Wipe data** starts again: your subscriptions and local profiles are added back where possible, and your settings are kept. **Copy error** copies the details for a report.

## Still stuck?

Send a report from **Settings → About → Report a problem**, ideally with detailed logging on: see [Logs and reporting a problem](Logs-and-reporting-a-problem.md).

## Related articles

- [Test your network: what is blocked?](Test-your-network-in-Hiddify-app.md)
- [Logs and reporting a problem](Logs-and-reporting-a-problem.md)
- [Chain, Extra security and Proxy unblocker](Chain-Extra-security-and-Proxy-unblocker.md)
- [How the Hiddify app picks a server](Default-proxy-and-Balancer-in-Hiddify-app.md)
- [How to use the Hiddify app](How-to-use-Hiddify-app.md)

</div>
