---
title: How the Hiddify app picks a server (Auto select, Default proxy and Balancer)
description: "When a profile has several servers: in version 6 the goals of Auto select (Fastest, Most stable, Spread, First working, Gaming, Streaming), and in version 5 the default proxy and the balancer strategies, with simple examples."
---

<div dir="ltr" markdown="1">

# How the Hiddify app picks a server

Many profiles have more than one server. Until you pick a server yourself on the proxies page, the app decides which server your traffic goes through. How it decides differs between version 6 and version 5 of the app; choose your version with the buttons below (**Settings → About** shows which version you have).

<div class="hx-vtabs" data-vtabs role="tablist"><button type="button" data-ver="6">Version 6</button><button type="button" data-ver="5">Version 5</button></div>
<p class="hx-vold">Have version 4 or older? <a href="/app/How-to-install-Hiddify-app/">Update the app</a>: it is free, and your profiles and settings stay.</p>

<div class="hx-ver" data-ver="6" markdown="1">

## Auto select by goal { #auto-select }

In version 6, instead of a "default proxy" and a "balancer strategy", you only choose your **goal**, and the app picks the server for it: **Settings → Auto select**. You can also change it from the small button next to the server's name on the server card of the home page.

<div class="hi-grid c2">
<div class="hi-opt pick"><span class="hi-ic "><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M11 15H6l7-14v8h5l-7 14v-8Z"/></svg></span><div class="tx"><b>Fastest · default</b><span>The server with the lowest ping; it moves only to one that is <b>clearly</b> faster.</span></div></div>
<div class="hi-opt"><span class="hi-ic green"><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12 2a3 3 0 0 0-3 3 3 3 0 0 0 2 2.83V9H8v2h3v8.92c-.74-.13-1.5-.34-2.21-.65-.74-.32-1.39-.71-1.97-1.18-.58-.47-1.04-.98-1.38-1.54L7 15l-4-3v3c0 .97.27 1.88.82 2.72A8.23 8.23 0 0 0 6 19.95c.87.64 1.84 1.14 2.88 1.5 1.05.36 2.09.55 3.12.55 1.03 0 2.07-.2 3.12-.56 1.04-.36 2.01-.86 2.88-1.49.92-.64 1.63-1.38 2.18-2.23.55-.84.82-1.75.82-2.72v-3l-4 3 1.56 1.55c-.34.56-.8 1.07-1.38 1.54-.58.47-1.23.86-1.97 1.18-.71.31-1.47.52-2.21.65V11h3V9h-3V7.83A3 3 0 0 0 15 5a3 3 0 0 0-3-3m0 2a1 1 0 0 1 1 1 1 1 0 0 1-1 1 1 1 0 0 1-1-1 1 1 0 0 1 1-1Z"/></svg></span><div class="tx"><b>Most stable</b><span>Starts on a fast server and stays on <b>that one</b> until it stops working.</span></div></div>
<div class="hi-opt"><span class="hi-ic amber"><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="m14 4 2.29 2.29-2.88 2.88 1.42 1.42 2.88-2.88L20 10V4M10 4H4v6l2.29-2.29 4.71 4.7V20h2v-8.41l-5.29-5.3"/></svg></span><div class="tx"><b>Spread</b><span>Spreads apps and sites over <b>three</b> good servers; each site keeps its own.</span></div></div>
<div class="hi-opt"><span class="hi-ic "><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M10 7v2h2v8h2V7h-4m2-5a10 10 0 0 1 10 10 10 10 0 0 1-10 10A10 10 0 0 1 2 12 10 10 0 0 1 12 2Z"/></svg></span><div class="tx"><b>First working</b><span>The <b>first</b> server of the profile that works, in the profile's order.</span></div></div>
<div class="hi-opt"><span class="hi-ic pink"><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M7 6h10a6 6 0 0 1 6 6 6 6 0 0 1-6 6c-1.78 0-3.37-.77-4.47-2h-1.06c-1.1 1.23-2.69 2-4.47 2a6 6 0 0 1-6-6 6 6 0 0 1 6-6M6 9v2H4v2h2v2h2v-2h2v-2H8V9H6m9.5 3a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3m3-3a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Z"/></svg></span><div class="tx"><b>Gaming</b><span>Low and <b>steady</b> ping: jitter is measured too, every minute.</span></div></div>
<div class="hi-opt"><span class="hi-ic green"><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M21 3H3c-1.11 0-2 .89-2 2v12a2 2 0 0 0 2 2h5v2h8v-2h5a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2m0 14H3V5h18m-5 6-7 4V7"/></svg></span><div class="tx"><b>Streaming</b><span>Fast and steady, and it <b>rarely</b> changes server.</span></div></div>
</div>

<img alt="The Auto select page in Hiddify app version 6" src="/assets/app/Default-proxy-and-Balancer-in-Hiddify-app/en-auto-select.webp" width="460" style="display:block;margin:0 auto;border-radius:14px">

!!! tip "What is jitter?"
    A server's ping is not always the same: 80 ms once, 140 ms the next time. This swinging is **jitter**. For games and video calls, a steady server is better than a slightly faster one that swings a lot. With the **Gaming** and **Streaming** goals the app measures jitter too; each test sends a few more requests.

### What each goal does { #goals }

In the examples the profile has three servers. The number next to each server is its ping.

#### Fastest { #fastest }

The "lowest ping" of version 5, and now the default: all traffic goes through the fastest server, and it moves only when another server is clearly faster (by more than 30 ms **and** more than 20%). After a move it stays at least 30 seconds on the new server, and if the server stops working it moves to the next one at once.

#### Most stable { #most-stable }

<div class="hi-ex"><div class="hd">Example</div>
<div class="hi-row"><span class="n">1</span><span class="why">Start:</span><span class="hi-sv">A <small>85 ms</small></span><span class="why">the fastest at the start</span></div>
<div class="hi-row"><span class="n">2</span><span class="why">B gets faster:</span><span class="hi-sv b">B <small>40 ms</small></span><span class="to"></span><span class="hi-sv">A</span><span class="why">stays: A still works</span></div>
<div class="hi-row"><span class="n">3</span><span class="why">A stops working:</span><span class="hi-sv down">A</span><span class="to"></span><span class="hi-sv b">B</span><span class="why">only now it moves</span></div>
</div>

For people who don't want their server to change, for example on sites that log you out when your address changes.

#### Spread { #spread }

<div class="hi-ex"><div class="hd">Example</div>
<div class="hi-row"><span class="n">1</span><span class="hi-tag">a.com</span><span class="to"></span><span class="hi-sv">A</span><span class="why">each site in one of three fixed places</span></div>
<div class="hi-row"><span class="n" style="visibility:hidden">1</span><span class="hi-tag">b.com</span><span class="to"></span><span class="hi-sv b">B</span></div>
<div class="hi-row"><span class="n" style="visibility:hidden">1</span><span class="hi-tag">c.com</span><span class="to"></span><span class="hi-sv c">C</span></div>
<div class="hi-row"><span class="n">2</span><span class="hi-tag">a.com</span><span class="to"></span><span class="hi-sv">A</span><span class="why">again and again, the same server</span></div>
<div class="hi-row"><span class="n">3</span><span class="why">B stops working:</span><span class="hi-tag">b.com</span><span class="to"></span><span class="hi-sv">D</span><span class="why">the profile's fourth server (D) takes B's place; a.com and c.com don't move</span></div>
</div>

- The app keeps three good servers of the profile, and each **app and site** always goes to the same one, so sites log you out less often.
- Another server takes one of the three places only when that one stops working, or when the outside server is faster by at least 30 ms and half of its ping.
- With fewer than three servers in the profile, it works with those.

#### First working { #first-working }

The first server of the profile that works is chosen (if the profile marks one server as the default, that one first), and it does not change while it works. If it stops working, the next one in the list. For a provider who has put the servers in order of preference.

#### Gaming { #gaming }

The app picks the server with the lowest "ping + twice its jitter". Servers are tested **every minute** (instead of every 10 minutes), so a change in the network is seen soon.

<div class="hi-ex"><div class="hd">Example</div>
<div class="hi-row"><span class="n">1</span><span class="hi-sv">A <small>50 ms, jitter 40</small></span><span class="hi-sv b">B <small>70 ms, jitter 5</small></span><span class="to"></span><span class="hi-sv b">B</span><span class="why">80 against 130: B is steadier</span></div>
</div>

#### Streaming { #streaming }

The app scores servers by "ping + jitter" and moves only when another server is at least **30%** better, so a video is interrupted less while you watch.

#### Highest speed { #highest-speed }

*From version 6.1.* Low ping doesn't always mean fast downloads. With this goal, after each test the fastest servers really download 512 KB or more, one by one, and the app picks the one with the highest speed. Good for large downloads and high-quality video.

!!! warning "It uses more data"
    Every test downloads something from several servers. Don't use it on a small data plan.

### Check servers with a real transfer { #real-transfer }

*From version 6.1.* Some servers answer the ping but don't carry real traffic. When this switch is on, the fastest servers must also pass a small upload and download, and one that fails is used only when nothing else works. You choose the **Upload size** and **Download size**. It is off by default because it also uses a lot of data.

*From version 6.3* the servers checked this way, and with the **Highest speed** goal, have a small speedometer on the Proxies page: green means it passed, red means it failed. Hold a server to see how long its transfer took, under **Automatic speed check**.

### How often the servers are tested { #test-interval }

On the same page, set **Test servers every** from 1 to 60 minutes. The default is 10 minutes, and 1 minute for **Gaming**. More tests mean a quicker reaction when a server slows down, but a little more battery and data.

!!! note "Good to know"
    - A server you pick **by hand** on the proxies page is kept until you choose a goal in **Auto select** again.
    - If your subscription sets a balancer strategy itself (Round robin, Consistent hash or Sticky session), the **Spread** goal uses it; each is explained under **Version 5** on this page.
    - Your old setting moves over by itself: "balance" becomes **Spread**, "first" becomes **First working**, and the rest **Fastest**.

</div>

<div class="hx-ver" data-ver="5" markdown="1">

<div class="hi-grid c2">
<div class="hi-opt"><span class="hi-ic "><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M13 19h1a1 1 0 0 1 1 1h7v2h-7a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1H2v-2h7a1 1 0 0 1 1-1h1v-2H4a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-7v2M4 3h16a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1m5 4h1V5H9v2m0 8h1v-2H9v2M5 5v2h2V5H5m0 8v2h2v-2H5Z"/></svg></span><div class="tx"><b>Default proxy</b><span>Use <b>one</b> server (the fastest, or the first), or <b>spread</b> the traffic over all of them.</span></div></div>
<div class="hi-opt"><span class="hi-ic green"><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12 3c-1.27 0-2.4.8-2.82 2H3v2h1.95L2 14c-.47 2 1 3 3.5 3s4.06-1 3.5-3L6.05 7h3.12c.33.85.98 1.5 1.83 1.83V20H2v2h20v-2h-9V8.82c.85-.32 1.5-.97 1.82-1.82h3.13L15 14c-.47 2 1 3 3.5 3s4.06-1 3.5-3l-2.95-7H21V5h-6.17C14.4 3.8 13.27 3 12 3m0 2a1 1 0 0 1 1 1 1 1 0 0 1-1 1 1 1 0 0 1-1-1 1 1 0 0 1 1-1m-6.5 5.25L7 14H4l1.5-3.75m13 0L20 14h-3l1.5-3.75Z"/></svg></span><div class="tx"><b>Balancer strategy</b><span>When the traffic is spread: which server each new connection goes to.</span></div></div>
</div>

!!! tip "Two words used on this page"
    - **Ping** is how long a server takes to answer, in milliseconds (ms). Lower is faster: 85 ms is quicker than 420 ms. The app measures it by itself every now and then.
    - A **connection** is one line of traffic between an app and a site. Opening one web page usually opens several connections at once.

## Default proxy { #default-proxy }

<div class="hi-grid c3">
<div class="hi-opt pick"><span class="hi-ic "><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12 16a3 3 0 0 1-3-3c0-1.12.61-2.1 1.5-2.61l9.71-5.62-5.53 9.58c-.5.98-1.51 1.65-2.68 1.65m0-13c1.81 0 3.5.5 4.97 1.32l-2.1 1.21C14 5.19 13 5 12 5a8 8 0 0 0-8 8c0 2.21.89 4.21 2.34 5.65h.01c.39.39.39 1.02 0 1.41-.39.39-1.03.39-1.42.01A9.969 9.969 0 0 1 2 13 10 10 0 0 1 12 3m10 10c0 2.76-1.12 5.26-2.93 7.07-.39.38-1.02.38-1.41-.01a.996.996 0 0 1 0-1.41A7.95 7.95 0 0 0 20 13c0-1-.19-2-.54-2.9L20.67 8C21.5 9.5 22 11.18 22 13Z"/></svg></span><div class="tx"><b>Lowest ping</b><span>All traffic goes through <b>one</b> server: the fastest. A good choice for most people.</span></div></div>
<div class="hi-opt"><span class="hi-ic green"><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12 3c-1.27 0-2.4.8-2.82 2H3v2h1.95L2 14c-.47 2 1 3 3.5 3s4.06-1 3.5-3L6.05 7h3.12c.33.85.98 1.5 1.83 1.83V20H2v2h20v-2h-9V8.82c.85-.32 1.5-.97 1.82-1.82h3.13L15 14c-.47 2 1 3 3.5 3s4.06-1 3.5-3l-2.95-7H21V5h-6.17C14.4 3.8 13.27 3 12 3m0 2a1 1 0 0 1 1 1 1 1 0 0 1-1 1 1 1 0 0 1-1-1 1 1 0 0 1 1-1m-6.5 5.25L7 14H4l1.5-3.75m13 0L20 14h-3l1.5-3.75Z"/></svg></span><div class="tx"><b>Balance</b> · default<span>Connections are spread over <b>all</b> the servers, following the <a href="#balancer-strategy">Balancer strategy</a>.</span></div></div>
<div class="hi-opt"><span class="hi-ic amber"><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M10 7v2h2v8h2V7h-4m2-5a10 10 0 0 1 10 10 10 10 0 0 1-10 10A10 10 0 0 1 2 12 10 10 0 0 1 12 2Z"/></svg></span><div class="tx"><b>First proxy</b><span>Always the <b>first</b> server of the profile, fast or not. If the profile marks one server as its default, that one is used.</span></div></div>
</div>

A new install starts on **Balance** with **Round robin**. As soon as you pick a server yourself on the proxies page, that server is used and this setting waits in the background.

### Lowest ping: calm, not jumpy

The fastest server can change from minute to minute. If the app moved your traffic at every small change, calls and downloads would keep breaking, so it only moves when it is really worth it.

In this example the profile has three servers, A, B and C:

<div class="hi-ex"><div class="hd">Example</div>
<div class="hi-row"><span class="n">1</span><span class="why">Right after connecting, before the speed test:</span><span class="hi-sv">A</span><span class="why">the first server in the list (it may not answer)</span></div>
<div class="hi-row"><span class="n">2</span><span class="why">The test shows</span><span class="hi-sv">A <small>520 ms</small></span><span class="hi-sv b">B <small>85 ms</small></span><span class="to"></span><span class="hi-sv b">B</span><span class="why">all traffic moves to the fastest</span></div>
<div class="hi-row"><span class="n">3</span><span class="why">Later</span><span class="hi-sv c">C <small>70 ms</small></span><span class="to"></span><span class="hi-sv b">B</span><span class="why">C is only a little faster: no switch</span></div>
<div class="hi-row"><span class="n">4</span><span class="why">B stops working:</span><span class="hi-sv down">B</span><span class="to"></span><span class="hi-sv c">C</span><span class="why">the next one takes over at once</span></div>
</div>

- After a switch, the app stays on the new server for at least 30 seconds.
- It switches only when another server is clearly faster: by more than 30 ms **and** more than 20%. If the server fails, it switches at once.
- Connections that are already open stay on the server they started on.

## Balancer strategy { #balancer-strategy }

When the **Default proxy** is **Balance**, the app does not send everything through one server: it spreads your connections over all the servers of the profile. The **Balancer strategy** decides which server each new connection goes to.

!!! tip "Think of a shop with three checkouts"
    Your servers are the checkouts and your connections are the customers.

    - **Round robin** sends the customers to the checkouts in turn: first, second, third, first again.
    - **Consistent hash** gives each family its own checkout, always the same one, today and tomorrow.
    - **Sticky session** sends each family to a random checkout the first time, and they keep going back to it until they leave the shop.

In the examples below the profile has three servers. The number is the server's ping: lower is faster.

<div class="hi-servers"><span class="hi-sv">A <small>85 ms</small></span><span class="hi-sv b">B <small>120 ms</small></span><span class="hi-sv c">C <small>190 ms</small></span></div>

<figure class="hi-diag">
<picture><source media="(max-width: 700px)" srcset="/assets/app/Routing-in-Hiddify-app/en-diagram-balancer-m-light.webp"><img alt="The three Balancer strategies: Round robin, Consistent hash and Sticky session" src="/assets/app/Routing-in-Hiddify-app/en-diagram-balancer-light.webp#only-light" loading="lazy"></picture>
<picture><source media="(max-width: 700px)" srcset="/assets/app/Routing-in-Hiddify-app/en-diagram-balancer-m-dark.webp"><img alt="The three Balancer strategies: Round robin, Consistent hash and Sticky session" src="/assets/app/Routing-in-Hiddify-app/en-diagram-balancer-dark.webp#only-dark" loading="lazy"></picture>
</figure>

### Round robin: everyone takes a turn

Each new connection goes to the **next server in line**: A, then B, then C, then A again.

<div class="hi-ex"><div class="hd">Example</div>
<div class="hi-row"><span class="n">1</span><span class="hi-tag">a.com</span><span class="to"></span><span class="hi-sv">A</span><span class="why">A's turn</span></div>
<div class="hi-row"><span class="n">2</span><span class="hi-tag">a.com</span><span class="to"></span><span class="hi-sv b">B</span><span class="why">B's turn: the same site, now on another server</span></div>
<div class="hi-row"><span class="n">3</span><span class="hi-tag">b.com</span><span class="to"></span><span class="hi-sv c">C</span><span class="why">C's turn</span></div>
<div class="hi-row"><span class="n">4</span><span class="hi-tag">c.com</span><span class="to"></span><span class="hi-sv">A</span><span class="why">back to A</span></div>
<div class="hi-row"><span class="n">5</span><span class="why">C gets very slow (420 ms):</span><span class="hi-sv off">C</span><span class="why">it is skipped until it is fast again</span></div>
</div>

- The turn moves on with each **connection**, not each click. One page opens several connections, so one page can go through several servers.
- That is why some sites sign you out or show a captcha: they see your address change.
- A server that is **much slower** than the fastest one is skipped, and it rejoins the turns once it is fast enough again. "Much slower" means more than twice the fastest ping, and never less than 200 ms: with A at 85 ms, C at 190 ms still takes its turn, but C at 420 ms is skipped.
- Before the first speed test finishes, every server takes a turn, even one that may not answer.
- Best for: spreading heavy traffic (downloads, many videos) over all your servers.

### Consistent hash: each site has its own server

The **name of the site** decides its server. The same site always goes to the same server, even after you reconnect.

<div class="hi-ex"><div class="hd">Example</div>
<div class="hi-row"><span class="n">1</span><span class="hi-tag">a.com</span><span class="to"></span><span class="hi-sv">A</span><span class="why">each site has its own server</span></div>
<div class="hi-row"><span class="n" style="visibility:hidden">1</span><span class="hi-tag">b.com</span><span class="to"></span><span class="hi-sv b">B</span></div>
<div class="hi-row"><span class="n" style="visibility:hidden">1</span><span class="hi-tag">c.com</span><span class="to"></span><span class="hi-sv c">C</span></div>
<div class="hi-row"><span class="n">2</span><span class="hi-tag">b.com</span><span class="to"></span><span class="hi-sv b">B</span><span class="why">again and again, every time</span></div>
<div class="hi-row"><span class="n">3</span><span class="why">B goes down:</span><span class="hi-tag">b.com</span><span class="to"></span><span class="hi-sv">A</span><span class="why">for now</span></div>
<div class="hi-row"><span class="n">4</span><span class="why">B is back:</span><span class="hi-tag">b.com</span><span class="to"></span><span class="hi-sv b">B</span><span class="why">it returns to its own server</span></div>
</div>

- A "site" is its main domain: `example.com` also covers `www.example.com` and `mail.example.com`. A connection without a name goes by its IP address.
- The name decides, not the speed, so a site may get a slower server (here `c.com` stays on C).
- A site keeps its server as long as your list of servers stays the same; adding or removing a server can move some sites.
- If its server goes down or becomes much slower than the fastest (as in Round robin), the site uses another one for a while and comes back later.
- Best for: sites you log in to (banks, email, social media), on every device and after every reconnect.

### Sticky session: the first server sticks

The first time you open a site, it gets a **random** server, and it keeps that server until you disconnect.

<div class="hi-ex"><div class="hd">Example</div>
<div class="hi-row"><span class="n">1</span><span class="hi-tag">a.com</span><span class="to"></span><span class="hi-sv b">B</span><span class="why">first visit: picked at random</span></div>
<div class="hi-row"><span class="n">2</span><span class="hi-tag">a.com</span><span class="to"></span><span class="hi-sv b">B</span><span class="why">the site keeps its server</span></div>
<div class="hi-row"><span class="n">3</span><span class="why">B goes down:</span><span class="hi-tag">a.com</span><span class="to"></span><span class="hi-sv c">C</span><span class="why">it moves to another one</span></div>
<div class="hi-row"><span class="n">4</span><span class="why">B is back:</span><span class="hi-tag">a.com</span><span class="to"></span><span class="hi-sv c">C</span><span class="why">it stays where it is now</span></div>
<div class="hi-row"><span class="n">5</span><span class="why">You reconnect: every site gets a new random server.</span></div>
</div>

- A "site" means the same as in Consistent hash.
- Unlike Consistent hash, a site that moved does **not** go back, and a reconnect forgets every pick.
- Each device picks for itself: on another device that shares your connection, the same site may use another server.
- The app remembers up to 1000 sites; past that, the oldest one is forgotten and gets a new pick.
- A server much slower than the fastest (as in Round robin) counts as down.
- Best for: logging in to sites, while still spreading different sites over different servers.

### Which one should I choose?

| | Round robin | Consistent hash | Sticky session |
|---|---|---|---|
| One site, one server? | No | Yes | Yes |
| After a reconnect | — | Same server | New random server |
| When its server is back | — | Returns to it | Stays where it is |
| Good for | Heavy downloads | Logins | Logins, more mixing |

In every strategy, connections that are already open stay on the server they started on (unless it goes down); only new connections follow the strategy. If sites keep signing you out or asking for a captcha, switch from **Round robin** to **Consistent hash** or **Sticky session**.

</div>

## Related articles

- [Big subscriptions: only the fastest proxies stay awake](Big-subscriptions-in-Hiddify-app.md)
- [Routing in the Hiddify app](Routing-in-Hiddify-app.md)
- [Choose which apps use the VPN](Per-app-routing-in-Hiddify-app.md)
- [Chain, Extra security and Proxy unblocker](Chain-Extra-security-and-Proxy-unblocker.md)
- [How to use the Hiddify app](How-to-use-Hiddify-app.md)

</div>
