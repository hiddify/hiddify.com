---
title: "Server flags and badges in the Hiddify app"
description: "The flag beside each server in the Hiddify app version 6 is the country of the IP that sites see. The small badge under the flag shows the hosting company, a green check means that step is connected, and a faded flag or a grey square each mean something."
---

<div dir="ltr" markdown="1">

# Server flags and badges

!!! info "From version 6"
    These flags and badges came in **version 6** of the Hiddify app. Have version 5 or older? [Update the app](/app/How-to-install-Hiddify-app/): it is free, and your profiles and settings stay.

In version 6, each server has a flag beside it, and the flag sometimes wears one or two small badges. This page says what each one means.

<figure><img alt="The server card on the home page: flag, green check and company badge" src="/assets/app/Server-flags-in-Hiddify-app/en-card.webp" width="460" loading="lazy" style="display:block;margin:0 auto;border-radius:14px"><figcaption>The server card on the home page. The address in this picture is hidden with stars.</figcaption></figure>

## The flag: the country sites see { #flag }

The flag is the country of the server's **exit IP**: the address sites see through this server. The app asks for it through the tunnel itself, so it is not a guess from the server's name. If a server is named "Germany" but the flag is the Netherlands, sites see you in the Netherlands.

For Iran, the lion and sun flag is shown.

## The small badge under the flag: the hosting company { #provider }

The small round badge in the lower corner of the flag is the logo of the **company** that owns the exit IP. The app knows these eleven companies:

<div class="hi-grid c3">
<div class="hi-opt"><span class="hi-ic amber">●</span><div class="tx"><b>Orange</b><span>Cloudflare (for example WARP servers), Alibaba Cloud</span></div></div>
<div class="hi-opt"><span class="hi-ic ">●</span><div class="tx"><b>Blue</b><span>DigitalOcean, Microsoft Azure, Google Cloud, OVH</span></div></div>
<div class="hi-opt"><span class="hi-ic pink">●</span><div class="tx"><b>Red and dark</b><span>Hetzner, Oracle, Fastly, Amazon (AWS), Starlink</span></div></div>
</div>

If the company is not on this list, the flag has no badge. The badge is just for information: a server on a big cloud company is not bad, but some services are stricter with datacenter IPs. The [service check](/app/Leak-test-in-Hiddify-app/#services) shows which services work with a server.

## The green check: this step is connected { #check }

On the home page's server card, the green check on the flag means the connection through this server is up. When a [chain](/app/Chain-Extra-security-and-Proxy-unblocker/) (Extra security or Unblocker) is on, the card has several steps, and each step has its own flag and mark:

- An empty circle: this step is waiting for the one before it.
- A spinning circle: connecting.
- A green check: connected.
- A red mark: it did not connect.

<figure><img alt="The home page while connected" src="/assets/app/Server-flags-in-Hiddify-app/en-home.webp" width="380" loading="lazy" style="display:block;margin:0 auto;border-radius:14px"></figure>

## The flag's states in the server list { #states }

On the **Proxies** page every server has its own flag, and the way the flag looks says how sure the app is about it:

<figure><img alt="The server list with flags and company badges" src="/assets/app/Server-flags-in-Hiddify-app/en-proxies.webp" width="420" loading="lazy" style="display:block;margin:0 auto;border-radius:14px"><figcaption>The WARP servers wear Cloudflare's orange badge, and Psiphon wears DigitalOcean's blue one.</figcaption></figure>

- **A full-colour flag that pops in with a green ring:** the IP just arrived through the tunnel, in this connection. This flag is confirmed.
- **A faded flag:** the country came from the last connection or from the server's name and is not confirmed in this connection yet. When the server's test finishes, it turns full-colour or changes.
- **A faded flag that shimmers, or a grey square that shimmers:** the server is being tested.
- **A still grey square:** the server did not answer, and its country is unknown.
- **A faded flag with an orange badge:** the server is reconnecting.

On the other side of each row is the response time (ping): coloured bars (three under 300 ms, two under 800, one above), a red ✕ if the test failed, and a **moon** for a server that is "resting" for now and not being tested (a tap wakes it up and tests it).

## A server's details { #details }

On the **Proxies** page, hold a server (on a computer: click and hold), or on the home page tap the flag of the server card. The server's info window opens:

<figure><img alt="The server info window: IP, country and organization" src="/assets/app/Server-flags-in-Hiddify-app/en-info.webp" width="420" loading="lazy" style="display:block;margin:0 auto;border-radius:14px"><figcaption>The IP in this picture is hidden with stars.</figcaption></figure>

- **IP, Country and Organization:** what the flag and the badge sum up. "Organization" is the hosting company's full name, even when there is no badge for it.
- **Speed:** the ping, and an upload and download test with one tap.
- **Pin proxy:** this server is always loaded and tested beside the fastest ones.
- The buttons at the bottom: the service check, editing and sharing this server.

## Related articles

- [How to use the Hiddify app: checking and choosing a server](/app/How-to-use-Hiddify-app/)
- [The leak test and the service check](/app/Leak-test-in-Hiddify-app/)
- [Chain, Extra security and Unblocker](/app/Chain-Extra-security-and-Proxy-unblocker/)
- [How the Hiddify app picks a server](/app/Default-proxy-and-Balancer-in-Hiddify-app/)

</div>
