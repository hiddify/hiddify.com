---
title: "The leak test and the service check in the Hiddify app"
description: "The Hiddify app's leak test shows what sites can see about you: DNS, WebRTC and IPv6 leaks, with a fix for each problem. Its Services part shows whether ChatGPT, Gemini, Claude, Netflix and other services work with your server."
checked: "6.4.0"
---

<div dir="ltr" markdown="1">

# The leak test and the service check

!!! info "From version 6"
    The leak test and the service check came in **version 6** of the Hiddify app. Have version 5 or older? [Update the app](/app/How-to-install-Hiddify-app/): it is free, and your profiles and settings stay.

Being connected to a VPN means your traffic goes through the server. But sometimes part of it goes around the VPN, and sites see your real address or your network. This is a **leak**. The **Leak test** checks this in a few seconds and gives a fix for each problem.

## Open the test { #open }

Connect, and on the home page tap the **water drop** icon at the top. The test starts by itself. You can also reach it from:

- the connection status window (tap the connection status) → **Check for leaks**
- **Settings → Kill switch** → **Check for leaks**

At the top, a big shield tells the result in one sentence:

<div class="hi-grid c2">
<div class="hi-opt"><span class="hi-ic green"><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M10 17l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9m-6-8L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4Z"/></svg></span><div class="tx"><b>No leaks found</b><span>Everything goes through the proxy.</span></div></div>
<div class="hi-opt"><span class="hi-ic amber"><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M11 9h2V7h-2m1 13c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8m0-18A10 10 0 0 0 2 12a10 10 0 0 0 10 10 10 10 0 0 0 10-10A10 10 0 0 0 12 2m-1 15h2v-6h-2v6Z"/></svg></span><div class="tx"><b>Check one thing</b><span>A server outside the proxy answered; see whether it is your own network.</span></div></div>
<div class="hi-opt"><span class="hi-ic pink"><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M13 14h-2V9h2m0 9h-2v-2h2M1 21h22L12 2 1 21Z"/></svg></span><div class="tx"><b>Your connection leaks</b><span>Sites see your own network; the fix is in the card of that part.</span></div></div>
<div class="hi-opt"><span class="hi-ic "><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M17.65 6.35A7.96 7.96 0 0 0 12 4a8 8 0 0 0-8 8 8 8 0 0 0 8 8c3.73 0 6.84-2.55 7.73-6h-2.08A5.99 5.99 0 0 1 12 18a6 6 0 0 1-6-6 6 6 0 0 1 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35Z"/></svg></span><div class="tx"><b>The test didn’t finish</b><span>One of the test servers did not answer; press <b>Test again</b>.</span></div></div>
</div>

<figure><img alt="The leak test result and the What sites see card" src="/assets/app/Leak-test-in-Hiddify-app/en-result.webp" width="460" loading="lazy" style="display:block;margin:0 auto;border-radius:14px"><figcaption>The result and the What sites see card. The addresses in this picture are hidden with stars.</figcaption></figure>

## The cards: what each one checks { #cards }

- **What sites see:** the path "You → Proxy → Sites", the address sites see through the proxy (network, country, time zone), and in proxy mode or on Android, your own address. Tap an address to show it in full, hold it to copy.
- **IPv4 and IPv6:** whether IPv6 also goes through the proxy or leaves directly. If your network has no IPv6, it says no IPv6 gets out.
- **DNS:** the servers that look up site names for you. If your own network's or your operator's DNS shows up, the sites you open can be seen around the VPN. The same card says whether the DNS server in your settings answers.
- **Routing** (from version 6.1): whether some sites go around the proxy because of your region or your own rules. This is not a leak but your own setting: the result then says **Some sites go around your proxy**. To send them through the proxy too, change the rules in [Routing](Routing-in-Hiddify-app.md).
- **WebRTC:** browsers use WebRTC for voice and video calls, and any site can ask your address through it, even through a proxy.
- **Services:** which services work with this server; see below.
- **What else sites see:** the device's time zone and languages. If the time zone does not match the server's country, sites can tell you use a proxy. From version 6.3 the app can name the time zone that matches your server: turn on **Suggest a matching time zone** on the **Kill switch** page. It never changes the time zone by itself. The "Full check at ipleak.net" button is here too.
- **Cookies and fingerprint:** these depend on the browser, not the proxy. A few browsers that resist tracking (Mullvad Browser, Tor Browser, LibreWolf and Brave) are suggested in a random order, with a warning that browser extensions can read your cookies and pages.
- **Torrent (optional):** "Get a magnet link" makes a test link. Open it in your torrent client to see which address that client announces. Nothing is downloaded.

!!! note "The test can't reach the connection (Android)"
    If you see this message, disconnect, connect again and repeat the test.

## An example: a WebRTC leak in proxy mode { #example }

In this example the app is on a computer in **proxy mode**. In proxy mode only the apps set to use the proxy go through it, and UDP traffic does not go through the proxy at all, so WebRTC shows the device's own network:

<figure><img alt="The WebRTC card with a leak and its fix" src="/assets/app/Leak-test-in-Hiddify-app/en-webrtc.webp" width="460" loading="lazy" style="display:block;margin:0 auto;border-radius:14px"></figure>

The card also gives the fix: the **Use VPN mode** button moves the app to VPN mode, where all traffic, UDP included, goes through the tunnel. The other way is to turn WebRTC off in the browser. Other cards have buttons such as **DNS settings** or **Routing settings** when they find a problem.

!!! tip "On Android in VPN mode"
    From version 6.1 there is nothing to set up. In version 6.0 the first time you see **One step before the test**; press **Open and test**. This turns on **Settings → Inbound → Local proxy → Stay open in VPN mode**, and it stays on; if you don't need it, turn it off there after the test.

## The service check: do ChatGPT, Gemini and others work with this server? { #services }

Many services don't work for some countries or for datacenter addresses. The **Services** card asks each service, through the server you are connected to and the way a browser would, whether it works and in which country it places you:

<div class="hi-grid c3">
<div class="hi-opt"><span class="hi-ic "><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M9.5 4.5 11 9l4.5 1.5L11 12l-1.5 4.5L8 12l-4.5-1.5L8 9l1.5-4.5M17.5 13.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2Z"/></svg></span><div class="tx"><b>AI</b><span>ChatGPT, Claude, Gemini, Grok, Copilot, Antigravity, NotebookLM, Qwen, Meta AI</span></div></div>
<div class="hi-opt"><span class="hi-ic pink"><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M21 3H3c-1.11 0-2 .89-2 2v12a2 2 0 0 0 2 2h5v2h8v-2h5a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2m0 14H3V5h18m-5 6-7 4V7"/></svg></span><div class="tx"><b>Streaming and social</b><span>Netflix, YouTube Premium, Spotify, Prime Video, TikTok, and from version 6.2 Discord (not its voice and video calls)</span></div></div>
<div class="hi-opt"><span class="hi-ic green"><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20m6.93 6h-2.95a15.65 15.65 0 0 0-1.38-3.56A8.03 8.03 0 0 1 18.93 8M12 4.04c.83 1.2 1.48 2.53 1.91 3.96h-3.82c.43-1.43 1.08-2.76 1.91-3.96M4.26 14C4.1 13.36 4 12.69 4 12s.1-1.36.26-2h3.38c-.08.66-.14 1.32-.14 2 0 .68.06 1.34.14 2H4.26m.82 2h2.95c.32 1.25.78 2.45 1.38 3.56A7.99 7.99 0 0 1 5.08 16m2.95-8H5.08a7.99 7.99 0 0 1 4.33-3.56A15.65 15.65 0 0 0 8.03 8M12 19.96c-.83-1.2-1.48-2.53-1.91-3.96h3.82c-.43 1.43-1.08 2.76-1.91 3.96M14.34 14H9.66c-.09-.66-.16-1.32-.16-2 0-.68.07-1.35.16-2h4.68c.09.65.16 1.32.16 2 0 .68-.07 1.34-.16 2m.25 5.56c.6-1.11 1.06-2.31 1.38-3.56h2.95a8.03 8.03 0 0 1-4.33 3.56M16.36 14c.08-.66.14-1.32.14-2 0-.68-.06-1.34-.14-2h3.38c.16.64.26 1.31.26 2s-.1 1.36-.26 2h-3.38Z"/></svg></span><div class="tx"><b>Others</b><span>Google Search, Wikipedia editing, the Steam store, and the address type; from version 6.3 also Telegram, LinkedIn, Perplexity and Amazon Web Services</span></div></div>
</div>

<figure><img alt="The Services card: ChatGPT available, Gemini blocked" src="/assets/app/Leak-test-in-Hiddify-app/en-services.webp" width="460" loading="lazy" style="display:block;margin:0 auto;border-radius:14px"><figcaption>With this server ChatGPT and Claude work, but Gemini does not.</figcaption></figure>

- Next to each service is one of: **Available**, **Partly** (for example Netflix originals only), **Blocked**, **Unknown** or **No answer**, and the country the service places you in.
- At the top, **The address the services see** card gives the address type (residential, datacenter, VPN, proxy, Tor or mobile) and a risk score. A datacenter address looks more suspicious to some services.
- Tap a service to see **how it is checked**: which requests were sent and what the result rests on. If a result is wrong, press **Report a wrong result**.
- A service you want is missing? Press **Request another service**; the request goes through Hiddify's Telegram bot.

**For one server:** on the proxies page, hold a server, or on the home page tap the flag of the server card, to open that server's info window; then press **Services**. This way you see which services work with a server before you choose it.

!!! note "Good to know"
    - These checks use outside sites (ipleak.net, bash.ws, ip.sb and the STUN servers of Google and Cloudflare). **Nothing goes to Hiddify.** If one of these sites can't be reached, its card shows "no answer".
    - The test measures the app and the device. A browser can give away more; that is why the "What else" and "Cookies" cards are advice, not results.
    - The service check uses that server's traffic, and some services may ask for a CAPTCHA.

## Related articles

- [Test your network: what is blocked?](Test-your-network-in-Hiddify-app.md)
- [Kill switch: no traffic leaves outside the VPN](Kill-switch-in-Hiddify-app.md)
- [DNS settings and TLS tricks](DNS-and-TLS-tricks-in-Hiddify-app.md)
- [Routing in the Hiddify app](Routing-in-Hiddify-app.md)
- [How the Hiddify app picks a server](Default-proxy-and-Balancer-in-Hiddify-app.md)

</div>
