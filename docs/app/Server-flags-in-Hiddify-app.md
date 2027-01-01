---
title: "Server flags and badges in the Hiddify app"
description: "The flag beside each server in the Hiddify app version 6 is the country of the IP that sites see. The small badge under the flag shows the hosting company, a green check means that step is connected, and a faded flag or a grey square each mean something."
checked: "6.4.0"
---

<div dir="ltr" markdown="1">

# Server flags and badges

!!! info "From version 6"
    These flags and badges came in **version 6** of the Hiddify app. Have version 5 or older? [Update the app](/app/How-to-install-Hiddify-app/): it is free, and your profiles and settings stay.

In version 6, each server has a flag beside it, and the flag sometimes wears one or two small badges. This page says what each one means.

<figure><img alt="The server card on the home page: flag, green check and company badge" src="/assets/app/Server-flags-in-Hiddify-app/en-card.webp" width="460" loading="lazy" style="display:block;margin:0 auto;border-radius:14px"><figcaption>The server card on the home page. The address in this picture is hidden with stars.</figcaption></figure>

## The flag: the country sites see { #flag }

The big flag is the country of the **exit IP**: the address sites see through this server. The app asks for it through the tunnel itself, so it is not a guess from the server's name. If a server is named "Germany" but the flag is the Netherlands, sites see you in the Netherlands.

For Iran, the lion and sun flag is shown.

## The small flag in a bubble: the server's own country { #bubble }

Some servers, such as relays or servers behind a CDN, take your connection in one country while the traffic leaves from another. In the latest update of version 6, when the two countries differ, the big flag is the exit country and a small flag in a **bubble** on its corner is the country of the server you connect to. For example, the flag of country A with country B in the bubble means "connected to a server in B, out in A".

Change this on the **Proxies** page, in the three-dot menu at the top, under **Flag shows**:


- **Exit, server in a bubble** (the default): the exit country's flag, with the server's country in a bubble when it differs.
- **Server and exit, split:** the flag is cut along the diagonal, half the server's country and half the exit's.
- **Server country:** only the country you connect to.
- **Exit country:** only the country sites see.

In the same menu, **Signal style** shows the ping as bars instead of a number, and **Clear used marks** clears the mark on servers you have picked before (the app remembers when each server was last picked and can sort the list by it).

## The small badge under the flag: the hosting company { #provider }

The small round badge in the lower corner of the flag is the logo of the **company** that owns the exit IP. The app knows these eleven companies:

<div class="hx-orgs" style="display:flex;flex-wrap:wrap;gap:.55rem .7rem">
<span class="hx-org" style="display:inline-flex;align-items:center;gap:.5em"><i style="background:#F38020;display:inline-grid;place-items:center;width:28px;height:28px;border-radius:50%;flex:none"><svg viewBox="0 0 24 24" width="17" height="17" fill="#fff" aria-hidden="true" style="width:17px;height:17px;fill:#fff"><path d="M16.5088 16.8447c.1475-.5068.0908-.9707-.1553-1.3154-.2246-.3164-.6045-.499-1.0615-.5205l-8.6592-.1123a.1559.1559 0 0 1-.1333-.0713c-.0283-.042-.0351-.0986-.021-.1553.0278-.084.1123-.1484.2036-.1562l8.7359-.1123c1.0351-.0489 2.1601-.8868 2.5537-1.9136l.499-1.3013c.0215-.0561.0293-.1128.0147-.168-.5625-2.5463-2.835-4.4453-5.5499-4.4453-2.5039 0-4.6284 1.6177-5.3876 3.8614-.4927-.3658-1.1187-.5625-1.794-.499-1.2026.119-2.1665 1.083-2.2861 2.2856-.0283.31-.0069.6128.0635.894C1.5683 13.171 0 14.7754 0 16.752c0 .1748.0142.3515.0352.5273.0141.083.0844.1475.1689.1475h15.9814c.0909 0 .1758-.0645.2032-.1553l.12-.4268zm2.7568-5.5634c-.0771 0-.1611 0-.2383.0112-.0566 0-.1054.0415-.127.0976l-.3378 1.1744c-.1475.5068-.0918.9707.1543 1.3164.2256.3164.6055.498 1.0625.5195l1.8437.1133c.0557 0 .1055.0263.1329.0703.0283.043.0351.1074.0214.1562-.0283.084-.1132.1485-.204.1553l-1.921.1123c-1.041.0488-2.1582.8867-2.5527 1.914l-.1406.3585c-.0283.0713.0215.1416.0986.1416h6.5977c.0771 0 .1474-.0489.169-.126.1122-.4082.1757-.837.1757-1.2803 0-2.6025-2.125-4.727-4.7344-4.727"/></svg></i><span class="ltr">Cloudflare</span></span>
<span class="hx-org" style="display:inline-flex;align-items:center;gap:.5em"><i style="background:#0080FF;display:inline-grid;place-items:center;width:28px;height:28px;border-radius:50%;flex:none"><svg viewBox="0 0 24 24" width="17" height="17" fill="#fff" aria-hidden="true" style="width:17px;height:17px;fill:#fff"><path d="M12.04 0C5.408-.02.005 5.37.005 11.992h4.638c0-4.923 4.882-8.731 10.064-6.855a6.95 6.95 0 014.147 4.148c1.889 5.177-1.924 10.055-6.84 10.064v-4.61H7.391v4.623h4.61V24c7.86 0 13.967-7.588 11.397-15.83-1.115-3.59-3.985-6.446-7.575-7.575A12.8 12.8 0 0012.039 0zM7.39 19.362H3.828v3.564H7.39zm-3.563 0v-2.978H.85v2.978z"/></svg></i><span class="ltr">DigitalOcean</span></span>
<span class="hx-org" style="display:inline-flex;align-items:center;gap:.5em"><i style="background:#0078D4;display:inline-grid;place-items:center;width:28px;height:28px;border-radius:50%;flex:none"><svg viewBox="0 0 24 24" width="17" height="17" fill="#fff" aria-hidden="true" style="width:17px;height:17px;fill:#fff"><path d="M22.379 23.343a1.62 1.62 0 0 0 1.536-2.14v.002L17.35 1.76A1.62 1.62 0 0 0 15.816.657H8.184A1.62 1.62 0 0 0 6.65 1.76L.086 21.204a1.62 1.62 0 0 0 1.536 2.139h4.741a1.62 1.62 0 0 0 1.535-1.103l.977-2.892 4.947 3.675c.28.208.618.32.966.32m-3.084-12.531 3.624 10.739a.54.54 0 0 1-.51.713v-.001h-.03a.54.54 0 0 1-.322-.106l-9.287-6.9h4.853m6.313 7.006c.116-.326.13-.694.007-1.058L9.79 1.76a1.722 1.722 0 0 0-.007-.02h6.034a.54.54 0 0 1 .512.366l6.562 19.445a.54.54 0 0 1-.338.684"/></svg></i><span class="ltr">Microsoft Azure</span></span>
<span class="hx-org" style="display:inline-flex;align-items:center;gap:.5em"><i style="background:#4285F4;display:inline-grid;place-items:center;width:28px;height:28px;border-radius:50%;flex:none"><svg viewBox="0 0 24 24" width="17" height="17" fill="#fff" aria-hidden="true" style="width:17px;height:17px;fill:#fff"><path d="M12.19 2.38a9.344 9.344 0 0 0-9.234 6.893c.053-.02-.055.013 0 0-3.875 2.551-3.922 8.11-.247 10.941l.006-.007-.007.03a6.717 6.717 0 0 0 4.077 1.356h5.173l.03.03h5.192c6.687.053 9.376-8.605 3.835-12.35a9.365 9.365 0 0 0-2.821-4.552l-.043.043.006-.05A9.344 9.344 0 0 0 12.19 2.38zm-.358 4.146c1.244-.04 2.518.368 3.486 1.15a5.186 5.186 0 0 1 1.862 4.078v.518c3.53-.07 3.53 5.262 0 5.193h-5.193l-.008.009v-.04H6.785a2.59 2.59 0 0 1-1.067-.23h.001a2.597 2.597 0 1 1 3.437-3.437l3.013-3.012A6.747 6.747 0 0 0 8.11 8.24c.018-.01.04-.026.054-.023a5.186 5.186 0 0 1 3.67-1.69z"/></svg></i><span class="ltr">Google Cloud</span></span>
<span class="hx-org" style="display:inline-flex;align-items:center;gap:.5em"><i style="background:#232F3E;display:inline-grid;place-items:center;width:28px;height:28px;border-radius:50%;flex:none"><svg viewBox="0 0 24 24" width="17" height="17" fill="#fff" aria-hidden="true" style="width:17px;height:17px;fill:#fff"><path d="M6.763 10.036c0 .296.032.535.088.71.064.176.144.368.256.576.04.063.056.127.056.183 0 .08-.048.16-.152.24l-.503.335a.383.383 0 0 1-.208.072c-.08 0-.16-.04-.239-.112a2.47 2.47 0 0 1-.287-.375 6.18 6.18 0 0 1-.248-.471c-.622.734-1.405 1.101-2.347 1.101-.67 0-1.205-.191-1.596-.574-.391-.384-.59-.894-.59-1.533 0-.678.239-1.23.726-1.644.487-.415 1.133-.623 1.955-.623.272 0 .551.024.846.064.296.04.6.104.918.176v-.583c0-.607-.127-1.03-.375-1.277-.255-.248-.686-.367-1.3-.367-.28 0-.568.031-.863.103-.295.072-.583.16-.862.272a2.287 2.287 0 0 1-.28.104.488.488 0 0 1-.127.023c-.112 0-.168-.08-.168-.247v-.391c0-.128.016-.224.056-.28a.597.597 0 0 1 .224-.167c.279-.144.614-.264 1.005-.36a4.84 4.84 0 0 1 1.246-.151c.95 0 1.644.216 2.091.647.439.43.662 1.085.662 1.963v2.586zm-3.24 1.214c.263 0 .534-.048.822-.144.287-.096.543-.271.758-.51.128-.152.224-.32.272-.512.047-.191.08-.423.08-.694v-.335a6.66 6.66 0 0 0-.735-.136 6.02 6.02 0 0 0-.75-.048c-.535 0-.926.104-1.19.32-.263.215-.39.518-.39.917 0 .375.095.655.295.846.191.2.47.296.838.296zm6.41.862c-.144 0-.24-.024-.304-.08-.064-.048-.12-.16-.168-.311L7.586 5.55a1.398 1.398 0 0 1-.072-.32c0-.128.064-.2.191-.2h.783c.151 0 .255.025.31.08.065.048.113.16.16.312l1.342 5.284 1.245-5.284c.04-.16.088-.264.151-.312a.549.549 0 0 1 .32-.08h.638c.152 0 .256.025.32.08.063.048.12.16.151.312l1.261 5.348 1.381-5.348c.048-.16.104-.264.16-.312a.52.52 0 0 1 .311-.08h.743c.127 0 .2.065.2.2 0 .04-.009.08-.017.128a1.137 1.137 0 0 1-.056.2l-1.923 6.17c-.048.16-.104.263-.168.311a.51.51 0 0 1-.303.08h-.687c-.151 0-.255-.024-.32-.08-.063-.056-.119-.16-.15-.32l-1.238-5.148-1.23 5.14c-.04.16-.087.264-.15.32-.065.056-.177.08-.32.08zm10.256.215c-.415 0-.83-.048-1.229-.143-.399-.096-.71-.2-.918-.32-.128-.071-.215-.151-.247-.223a.563.563 0 0 1-.048-.224v-.407c0-.167.064-.247.183-.247.048 0 .096.008.144.024.048.016.12.048.2.08.271.12.566.215.878.279.319.064.63.096.95.096.502 0 .894-.088 1.165-.264a.86.86 0 0 0 .415-.758.777.777 0 0 0-.215-.559c-.144-.151-.416-.287-.807-.415l-1.157-.36c-.583-.183-1.014-.454-1.277-.813a1.902 1.902 0 0 1-.4-1.158c0-.335.073-.63.216-.886.144-.255.335-.479.575-.654.24-.184.51-.32.83-.415.32-.096.655-.136 1.006-.136.175 0 .359.008.535.032.183.024.35.056.518.088.16.04.312.08.455.127.144.048.256.096.336.144a.69.69 0 0 1 .24.2.43.43 0 0 1 .071.263v.375c0 .168-.064.256-.184.256a.83.83 0 0 1-.303-.096 3.652 3.652 0 0 0-1.532-.311c-.455 0-.815.071-1.062.223-.248.152-.375.383-.375.71 0 .224.08.416.24.567.159.152.454.304.877.44l1.134.358c.574.184.99.44 1.237.767.247.327.367.702.367 1.117 0 .343-.072.655-.207.926-.144.272-.336.511-.583.703-.248.2-.543.343-.886.447-.36.111-.734.167-1.142.167zM21.698 16.207c-2.626 1.94-6.442 2.969-9.722 2.969-4.598 0-8.74-1.7-11.87-4.526-.247-.223-.024-.527.272-.351 3.384 1.963 7.559 3.153 11.877 3.153 2.914 0 6.114-.607 9.06-1.852.439-.2.814.287.383.607zM22.792 14.961c-.336-.43-2.22-.207-3.074-.103-.255.032-.295-.192-.063-.36 1.5-1.053 3.967-.75 4.254-.399.287.36-.08 2.826-1.485 4.007-.215.184-.423.088-.327-.151.32-.79 1.03-2.57.695-2.994z"/></svg></i><span class="ltr">Amazon (AWS)</span></span>
<span class="hx-org" style="display:inline-flex;align-items:center;gap:.5em"><i style="background:#D50C2D;display:inline-grid;place-items:center;width:28px;height:28px;border-radius:50%;flex:none"><svg viewBox="0 0 24 24" width="17" height="17" fill="#fff" aria-hidden="true" style="width:17px;height:17px;fill:#fff"><path d="M0 0v24h24V0H0zm4.602 4.025h2.244c.509 0 .716.215.716.717v5.64h8.883v-5.64c0-.509.215-.717.717-.717h2.229c.5 0 .71.23.724.717v14.516c0 .509-.215.717-.717.717h-2.23c-.51 0-.717-.215-.717-.717v-5.735H7.562v5.735c0 .516-.215.717-.716.717H4.602c-.51 0-.717-.208-.717-.717V4.742c0-.509.207-.717.717-.717z"/></svg></i><span class="ltr">Hetzner</span></span>
<span class="hx-org" style="display:inline-flex;align-items:center;gap:.5em"><i style="background:#123F6D;display:inline-grid;place-items:center;width:28px;height:28px;border-radius:50%;flex:none"><svg viewBox="0 0 24 24" width="17" height="17" fill="#fff" aria-hidden="true" style="width:17px;height:17px;fill:#fff"><path d="M19.881 10.095l2.563-4.45C23.434 7.389 24 9.404 24 11.555c0 2.88-1.017 5.523-2.71 7.594h-6.62l2.04-3.541h-2.696l3.176-5.513h2.691zm-2.32-5.243L9.333 19.14l.003.009H2.709C1.014 17.077 0 14.435 0 11.555c0-2.152.57-4.17 1.561-5.918L5.855 13.1 10.6 4.852h6.961z"/></svg></i><span class="ltr">OVH</span></span>
<span class="hx-org" style="display:inline-flex;align-items:center;gap:.5em"><i style="background:#F80000;display:inline-grid;place-items:center;width:28px;height:28px;border-radius:50%;flex:none"><svg viewBox="0 0 24 24" width="17" height="17" fill="#fff" aria-hidden="true" style="width:17px;height:17px;fill:#fff"><path d="M16.412 4.412h-8.82a7.588 7.588 0 0 0-.008 15.176h8.828a7.588 7.588 0 0 0 0-15.176zm-.193 12.502H7.786a4.915 4.915 0 0 1 0-9.828h8.433a4.914 4.914 0 1 1 0 9.828z"/></svg></i><span class="ltr">Oracle</span></span>
<span class="hx-org" style="display:inline-flex;align-items:center;gap:.5em"><i style="background:#FF6A00;display:inline-grid;place-items:center;width:28px;height:28px;border-radius:50%;flex:none"><svg viewBox="0 0 24 24" width="17" height="17" fill="#fff" aria-hidden="true" style="width:17px;height:17px;fill:#fff"><path d="M3.996 4.517h5.291L8.01 6.324 4.153 7.506a1.668 1.668 0 0 0-1.165 1.601v5.786a1.668 1.668 0 0 0 1.165 1.6l3.857 1.183 1.277 1.807H3.996A3.996 3.996 0 0 1 0 15.487V8.513a3.996 3.996 0 0 1 3.996-3.996m16.008 0h-5.291l1.277 1.807 3.857 1.182c.715.227 1.17.889 1.165 1.601v5.786a1.668 1.668 0 0 1-1.165 1.6l-3.857 1.183-1.277 1.807h5.291A3.996 3.996 0 0 0 24 15.487V8.513a3.996 3.996 0 0 0-3.996-3.996m-4.007 8.345H8.002v-1.804h7.995Z"/></svg></i><span class="ltr">Alibaba Cloud</span></span>
<span class="hx-org" style="display:inline-flex;align-items:center;gap:.5em"><i style="background:#FF282D;display:inline-grid;place-items:center;width:28px;height:28px;border-radius:50%;flex:none"><svg viewBox="0 0 24 24" width="17" height="17" fill="#fff" aria-hidden="true" style="width:17px;height:17px;fill:#fff"><path d="M13.919 3.036V1.3h.632V0H9.377v1.3h.631v1.749a10.572 10.572 0 00-8.575 10.384C1.433 19.275 6.17 24 12 24c5.842 0 10.567-4.737 10.567-10.567 0-5.186-3.729-9.486-8.648-10.397zm-1.628 15.826v-.607h-.619v.607c-2.757-.158-4.955-2.38-5.101-5.137h.607v-.62h-.607a5.436 5.436 0 015.101-5.089v.607h.62v-.607a5.435 5.435 0 015.137 5.114h-.607v.619h.607a5.444 5.444 0 01-5.138 5.113zm2.26-7.712l-.39-.389-1.979 1.725a.912.912 0 00-.316-.06c-.534 0-.971.448-.971.995 0 .547.437.996.971.996.535 0 .972-.45.972-.996a.839.839 0 00-.049-.304Z"/></svg></i><span class="ltr">Fastly</span></span>
<span class="hx-org" style="display:inline-flex;align-items:center;gap:.5em"><i style="background:#000000;display:inline-grid;place-items:center;width:28px;height:28px;border-radius:50%;flex:none"><svg viewBox="0 0 24 24" width="17" height="17" fill="#fff" aria-hidden="true" style="width:17px;height:17px;fill:#fff"><path d="M10.413 7.62c.042 0 .063.02.105.02.062 0 .148-.02.21-.061l.736-.415c.21-.124.273-.372.148-.559l-.946-1.635a.374.374 0 0 0-.253-.187c-.105-.02-.23-.02-.315.042l-.735.414c-.211.125-.274.373-.148.56l.946 1.635c.042.082.147.145.252.186zm3.699 4.06-.735.413c-.21.125-.274.374-.148.56l.946 1.635a.373.373 0 0 0 .253.187c.041 0 .062.02.104.02a.409.409 0 0 0 .211-.062l.735-.414c.21-.125.274-.373.148-.56l-.946-1.635a.375.375 0 0 0-.252-.187.558.558 0 0 0-.316.042ZM11.989 0C6.105 0 1.333 4.7 1.333 10.499c0 .953.127 1.884.379 2.795.147.56.735.87 1.282.725.567-.145.882-.725.736-1.263a8.098 8.098 0 0 1-.316-2.237C3.436 5.86 7.28 2.071 11.99 2.071s8.555 3.79 8.555 8.428c0 3.189-1.787 6.067-4.667 7.517a6.35 6.35 0 0 1-.861.372c-.126.041-.252.104-.4.145a1.046 1.046 0 0 0-.735.994c0 .498.084 1.056.274 1.657l-2.46-1.305c-.987-.517-1.955-1.056-2.753-1.822-.904-.87-1.198-1.429-1.282-2.444-.084-.931.147-1.594.904-2.505.4-.497.924-.85 1.344-1.097.4-.25.82-.477 1.262-.685a2.097 2.097 0 0 0 2.27.146 2.053 2.053 0 0 0 .798-2.816c-.567-.995-1.849-1.347-2.858-.788a2.021 2.021 0 0 0-1.051 1.575c-.525.249-1.05.538-1.534.849-.547.331-1.262.828-1.87 1.573-.758.932-1.514 2.133-1.367 3.976.126 1.532.631 2.527 1.892 3.748 1.009.974 2.101 1.595 3.258 2.196l3.95 2.05c.211.103.463.165.694.165.379 0 .736-.145 1.009-.394a1.41 1.41 0 0 0 .315-1.656 7.646 7.646 0 0 1-.588-1.677c.252-.104.505-.229.756-.332 3.595-1.801 5.823-5.384 5.823-9.36C22.645 4.701 17.875 0 11.989 0Z"/></svg></i><span class="ltr">Starlink</span></span>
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
