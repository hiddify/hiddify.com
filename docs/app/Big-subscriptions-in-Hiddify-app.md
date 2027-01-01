---
title: "Big subscriptions: only the fastest proxies stay awake"
description: "A subscription with dozens or hundreds of proxies: the Hiddify app keeps only the fastest few running and lets the others sleep, to save battery, data and memory. How to change how many, pick by region, or choose them yourself."
---

<div dir="ltr" markdown="1">

# Big subscriptions: only the fastest proxies stay awake

Some subscriptions, especially free and public ones, have dozens or even hundreds of proxies. Running them all at once costs battery, data and memory, and most of them are slow or don't work anyway. So the Hiddify app keeps only **the 5 fastest** proxies of a profile awake and lets the others sleep.

<div class="hi-grid c3">
<div class="hi-opt"><span class="hi-ic "><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12 16a3 3 0 0 1-3-3c0-1.12.61-2.1 1.5-2.61l9.71-5.62-5.53 9.58c-.5.98-1.51 1.65-2.68 1.65m0-13c1.81 0 3.5.5 4.97 1.32l-2.1 1.21C14 5.19 13 5 12 5a8 8 0 0 0-8 8c0 2.21.89 4.21 2.34 5.65h.01c.39.39.39 1.02 0 1.41-.39.39-1.03.39-1.42.01A9.969 9.969 0 0 1 2 13 10 10 0 0 1 12 3m10 10c0 2.76-1.12 5.26-2.93 7.07-.39.38-1.02.38-1.41-.01a.996.996 0 0 1 0-1.41A7.95 7.95 0 0 0 20 13c0-1-.19-2-.54-2.9L20.67 8C21.5 9.5 22 11.18 22 13Z"/></svg></span><div class="tx"><b>Tested once</b><span>Right after you connect, the app tests the proxies and finds the fastest ones.</span></div></div>
<div class="hi-opt"><span class="hi-ic green"><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2m0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8m4.59-12.42L10 14.17l-2.59-2.58L6 13l4 4 8-8-1.41-1.42Z"/></svg></span><div class="tx"><b>The fastest stay awake</b><span>Only they are loaded and used: 5 by default.</span></div></div>
<div class="hi-opt"><span class="hi-ic amber"><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12 20a7 7 0 0 1-7-7 7 7 0 0 1 7-7 7 7 0 0 1 7 7 7 7 0 0 1-7 7m7.03-12.61 1.42-1.42c-.45-.51-.9-.97-1.41-1.41L17.62 6c-1.55-1.26-3.5-2-5.62-2a9 9 0 0 0-9 9 9 9 0 0 0 9 9c5 0 9-4.03 9-9 0-2.12-.74-4.07-1.97-5.61M11 14h2V8h-2m4-7H9v2h6V1Z"/></svg></span><div class="tx"><b>The others sleep</b><span>They stay in the profile, but they are not loaded until you wake them.</span></div></div>
</div>

You don't have to do anything: this works by itself. This page shows how to see it and change it.

## Where to see it

On the Home page, tap the card of the active proxy at the bottom to open **Proxies**. In a profile with more than 50 proxies (more than 20 before version 6.2), and in any profile where you changed the number, there is a card like this under the running proxies:

<img width=320 alt="The card of a big subscription: 5 of 210 running" src="/assets/app/Big-subscriptions-in-Hiddify-app/en-card.webp" style="display:block;margin:0 auto">

- **5 / 210 running**: how many proxies are awake, out of all of them. While the first test is running, it says **left to test…** instead.
- **working** and **not working**: how many proxies answered the test.
- The chips **Top 5** and **Region** show and change your choice.
- **205 proxies are taking a nap**: the sleeping ones. **Test again** tests every proxy again, for example after your network changed.

Under the card, **Show the sleeping proxies** lists them, dimmed, with a moon. **Tap** a sleeping proxy to wake it: it is loaded and tested. **Long press** it to **pin** it, so it always stays awake.

## Change how many stay awake

Tap **Change** on the card. The **A big subscription** window opens (from version 6.3 [another one](#filter-window)):

<img width=320 alt="The A big subscription window" src="/assets/app/Big-subscriptions-in-Hiddify-app/en-dialog.webp" style="display:block;margin:0 auto">

1. **Quick test** (on by default) makes the test finish sooner:
    - the fastest proxies from last time are tested first,
    - testing stops once the rest were slower before,
    - new proxies, and ones not tested for a day, are always tested.
2. **Keep the 5 fastest** keeps your choice. Tap the arrow on its right to change it:

<img width=320 alt="How many to keep running" src="/assets/app/Big-subscriptions-in-Hiddify-app/en-howmany.webp" style="display:block;margin:0 auto">

<div class="hi-grid c2">
<div class="hi-opt"><span class="hi-ic "><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M10 7v2h2v8h2V7h-4m2-5a10 10 0 0 1 10 10 10 10 0 0 1-10 10A10 10 0 0 1 2 12 10 10 0 0 1 12 2Z"/></svg></span><div class="tx"><b>3, 5, 10, 20, 50, 100</b><span>How many of the fastest stay awake. More proxies give more choice, fewer save more battery.</span></div></div>
<div class="hi-opt"><span class="hi-ic green"><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2m0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8m4.59-12.42L10 14.17l-2.59-2.58L6 13l4 4 8-8-1.41-1.42Z"/></svg></span><div class="tx"><b>Working</b><span>Every proxy that answered the test stays awake, the others sleep. From version 6.3 you can set a limit, for example up to 8: the test stops when 8 have answered.</span></div></div>
<div class="hi-opt"><span class="hi-ic amber"><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M16.36 14c.08-.66.14-1.32.14-2 0-.68-.06-1.34-.14-2h3.38c.16.64.26 1.31.26 2s-.1 1.36-.26 2m-5.15 5.56c.6-1.11 1.06-2.31 1.38-3.56h2.95a8.03 8.03 0 0 1-4.33 3.56M14.34 14H9.66c-.1-.66-.16-1.32-.16-2 0-.68.06-1.35.16-2h4.68c.09.65.16 1.32.16 2 0 .68-.07 1.34-.16 2M12 19.96c-.83-1.2-1.5-2.53-1.91-3.96h3.82c-.41 1.43-1.08 2.76-1.91 3.96M8 8H5.08A7.923 7.923 0 0 1 9.4 4.44C8.8 5.55 8.35 6.75 8 8m-2.92 8H8c.35 1.25.8 2.45 1.4 3.56A8.008 8.008 0 0 1 5.08 16m-.82-2C4.1 13.36 4 12.69 4 12s.1-1.36.26-2h3.38c-.08.66-.14 1.32-.14 2 0 .68.06 1.34.14 2M12 4.03c.83 1.2 1.5 2.54 1.91 3.97h-3.82c.41-1.43 1.08-2.77 1.91-3.97M18.92 8h-2.95a15.65 15.65 0 0 0-1.38-3.56c1.84.63 3.37 1.9 4.33 3.56M12 2C6.47 2 2 6.5 2 12a10 10 0 0 0 10 10 10 10 0 0 0 10-10A10 10 0 0 0 12 2Z"/></svg></span><div class="tx"><b>Region</b><span>Only the proxies of the countries you pick. If proxies of other regions are faster, the card says so and offers <b>Show all regions</b>.</span></div></div>
<div class="hi-opt"><span class="hi-ic pink"><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M16 20h4v-4h-4m0-2h4v-4h-4m-6-2h4V4h-4m6 4h4V4h-4m-6 10h4v-4h-4m-6 4h4v-4H4m0 10h4v-4H4m6 4h4v-4h-4M4 8h4V4H4v4Z"/></svg></span><div class="tx"><b>All</b><span>Every proxy runs, as with a small profile.</span></div></div>
</div>

You can undo your choice at any time from the same card.

## In newer versions: one window for all of it { #filter-window }

*From version 6.3.* The number, the region and every other filter are in one window, **Filter proxies**, instead of the one above. **Change** on the card opens it too, and so does the filter button at the top of the Proxies page. From the profile's **⋮** menu it also opens for a profile that is not active. Nothing changes until you tap **OK**.

<img width=260 alt="The Filter proxies window" src="/assets/app/Big-subscriptions-in-Hiddify-app/en-filter-64.webp" style="display:block;margin:0 auto">

- **Highest ping:** slower proxies rest, and others take their place.
- **Protocol** and **Region:** only what you tick, or everything except it. **Security** (REALITY or TLS) and **Port** work the same way.
- **Exit in the server's country:** leaves out proxies whose traffic comes out in another country than their server's.
- **Hide:** insecure, duplicate and invalid proxies.
- **More options:** by name, **Quick test**, and **Stop at the first working**, which ends the test as soon as enough proxies answer. It saves data on a big subscription where few proxies work.

## Choose the proxies yourself

In the same window, tap **Choose the proxies yourself**. A list of all the proxies opens:

- **Search** finds a proxy by its name.
- **Sort** by **Profile order**, **Ping**, **Download** or **Upload** speed.
- Filter by **Protocol** or **Region**.
- **5 fastest** ticks the fastest ones in one tap; **Select all** and **Clear** do what they say.
- Tap **Use these 5** (with your number) to save.

Only the proxies you chose run, every time you connect. Proxies that sleep show **Asleep** and have no ping: tap **Wake all to test** to test them. When you are not connected, the list can't test anything and says **Not connected**.

## Good to know

- The choice is saved **per profile**: each subscription keeps its own.
- The owner of a subscription can set the number for you with the `keep-top` header (see [URL scheme of the Hiddify app](URL-Scheme.md)); your own choice always wins.
- Pinned proxies stay awake whatever you choose.
- For the technical side (the core's lazy outbounds and `keep_top`), see [lazy outbounds and keep top](/core/features/groups/keep-top/).

## Related articles

- [How the Hiddify app picks a server](Default-proxy-and-Balancer-in-Hiddify-app.md)
- [Free profiles in the Hiddify app](Free-profiles-in-Hiddify-app.md)
- [How to use the Hiddify app](How-to-use-Hiddify-app.md)

</div>
