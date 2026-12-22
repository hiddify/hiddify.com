---
title: Domain certificates on HiddifyManager and how to fix their errors
description: How HiddifyManager gets and renews SSL (TLS) certificates by itself, what each certificate label on the Domains page means, and how to fix port 80, DNS, CAA and rate limit errors.
weight: -47
---

<div dir="ltr" markdown="1">

# Domain certificates and how to fix their errors

!!! info "Written for HiddifyManager v14.5"
    The pictures and steps on this page are from HiddifyManager v14.5.

A **certificate** (SSL/TLS certificate) proves to your users' apps that they are really talking to your domain. HiddifyManager gets one for each domain by itself, for free, and renews it before it expires. Usually you have nothing to do. This page is for the times it doesn't work.

## What the panel does by itself

1. When you add a domain, the panel asks **Let's Encrypt** for a certificate. If that fails, it asks **ZeroSSL**. ZeroSSL doesn't accept some endings, such as `.ir`, `.ru` and `.cn`; for those there is only Let's Encrypt.
2. The certificate authority opens your domain on **port 80** to check that it is really yours. So the domain must point to your server (or to the CDN in front of it) and port 80 must be open.
3. Until a real certificate is ready, the domain uses a temporary **self-signed** one. Apps warn about it or refuse to connect.
4. The panel renews a certificate **14 days** before it expires. A certificate for a bare IP address lasts only about 6 days, and is renewed 3 days before the end.

Domains with **Fake** or **Reality** TLS need no certificate of their own.

## Check your certificates

In the sidebar, under **Settings**, click **Domains**. Each domain shows the state of its certificate:

<img width=900 alt="The Domains page: two domains with a valid certificate and two that failed" src="/assets/manager/Domain-certificates-on-HiddifyManager/en-domains.webp" style="display:block;margin:0 auto">

| Label | Meaning | What to do |
|---|---|---|
| **Valid · … days left** | A real certificate. It renews by itself. | Nothing |
| **Getting Certificate** | The panel is asking for one now. | Wait a minute or two |
| **Self-signed** | Only the temporary certificate is there. | Click **Get Certificate** |
| **Certificate failed** | The last try failed. | Click **Show more** and follow the steps |
| **Rate Limited** | Too many certificates were asked for recently. | Wait: see [below](#rate-limit) |
| **Valid · renewal failed** | It still works, but renewing failed. | Fix the cause before it expires |
| **Expired** or **Invalid** | Apps refuse to connect. | Click **Get Certificate** |

## Fix a certificate error { #fix }

Click **Show more** next to the error. The panel says in plain words what is wrong and how to fix it. Fix it, then click **Try Again**.

<img width=900 alt="An opened certificate error: port 80 is not reachable, with the steps to fix it" src="/assets/manager/Domain-certificates-on-HiddifyManager/en-error.webp" style="display:block;margin:0 auto">

### Port 80 is not reachable

The certificate authority could not open your server on port 80. Open port 80 (TCP) in **both** places: the server's own firewall, and the firewall in your data center's website (AWS, Azure, Oracle, Hetzner and others have one). See [the firewall guide](/manager/basic-concepts-and-troubleshooting/How-to-setup-Firewall-on-Hiddify-panel/).

### The domain does not point to this server

1. At your DNS provider, add an `A` record (IPv4) or an `AAAA` record (IPv6) for this name with your server's IP.
2. If you have an old `AAAA` record with another address, fix or delete it: the check may go to that address.
3. Wait a few minutes, then click **Try Again**.
4. If a CDN such as Cloudflare is in front of the domain, set the domain's mode to **CDN**.

### A CAA record blocks the certificate

A **CAA** record in DNS says who may issue certificates for the domain. Add one that allows `letsencrypt.org`, or delete the CAA records. Then wait a few minutes and try again.

### Not a real domain name

The name is not one a certificate can be issued for, for example because it has no dot. Edit the domain and enter its full name, such as `sub.example.com`.

### The certificate authority did not answer

Let's Encrypt or ZeroSSL was busy. Your domain has no problem. Wait a few minutes; the panel also tries again by itself.

### Rate limited { #rate-limit }

Certificate authorities limit how many certificates they give for one domain in a period. You usually reach the limit after reinstalling many times, or after pressing the button again and again. The panel waits until the limit is over (3 hours if the authority gives no time) and tries again by itself.

Don't keep pressing the button. If you need a working domain right now, add another subdomain, or put the domain behind a CDN.

## Good to know

- After a failure the panel waits before it tries again: 30 minutes at first, then longer each time, up to 12 hours. **Try Again** doesn't wait.
- A wildcard domain (`*.example.com`) gets no certificate from the panel. Its certificate comes from the CDN in front of it.
- A name longer than 64 characters can't get a certificate.
- You can set the email address for certificates in **Settings**: see [Settings reference](/manager/configuration-and-advanced-settings/Settings-reference/#acme_email).

## Related articles

- [Domain types and how to add them](/manager/domain-worker-cdn-and-tunneling/Domain-types-and-how-to-register-them/)
- [Use the Cloudflare CDN](/manager/domain-worker-cdn-and-tunneling/How-to-use-Cloudflare-CDN/)
- [Set up the firewall](/manager/basic-concepts-and-troubleshooting/How-to-setup-Firewall-on-Hiddify-panel/)
- [Every part and setting of the panel](/manager/configuration-and-advanced-settings/How-to-configure-Hiddify-panel-properly/)

</div>
