---
title: The subscription link for each app on HiddifyManager
description: The addresses of a user's subscription in HiddifyManager (automatic, plain links, base64, Xray, sing-box, Clash Meta, WireGuard and OpenVPN), which app needs which, and what to do when an app shows no configs.
---

<div dir="ltr" markdown="1">

# The subscription link for each app

!!! info "Written for HiddifyManager v14.5"
    The addresses on this page were tested on HiddifyManager v14.5.

Each user in HiddifyManager has one link. For most apps that link is enough: the panel sees which app is asking and answers in the format that app understands. This page is for the times an app shows no configs, or you need one exact format, for example for a bot or a website of your own.

## The user's link

```
https://example.com/PATH/UUID/
```

- `example.com` is one of your domains.
- `PATH` is the secret client path of your panel.
- `UUID` is the user's own code.

Get the ready link in the panel: **Users**, then the QR code button in the user's row. A browser opens the **user page** at this address. An app gets the configs.

!!! warning "This link is like a password"
    Anyone who has it can use the account. Don't post it in public.

## What each app gets { #auto }

| App | Format it gets from the user's link |
|---|---|
| Hiddify app, sing-box apps (SFA, SFI) | sing-box JSON |
| Clash Verge, Clash Meta, Stash, NekoBox | Clash Meta YAML |
| v2rayNG (1.8.17 or later), Streisand | Full Xray JSON if [XRay Full Config Link](/manager/configuration-and-advanced-settings/Settings-reference/#sub_full_xray_json_enable) is on in the panel's settings; otherwise links in base64 |
| v2rayN, Shadowrocket, V2Box, FoXray and every other app | Links in base64 |

## The address of each format { #formats }

If an app doesn't show the configs, add one of these to the end of the user's link and give the app the new address:

| Add to the link | What it gives | For |
|---|---|---|
| `auto/` | Same as the main link, but never the user page | Apps that are mistaken for a browser |
| `sub/` | Links as plain text, one per line | Reading or copying configs, your own scripts |
| `sub64/` | The same links in base64 | Most V2ray apps |
| `xray/` | Full Xray JSON | v2rayNG, Streisand and other Xray apps |
| `singbox/` | sing-box JSON | Hiddify app and sing-box |
| `clashmeta/` | Clash Meta YAML | Clash Meta apps |
| `clash/proxies.yml` | Only the list of proxies in YAML | Your own Clash config (as a proxy provider) |
| `wireguard/` | A `.conf` file, or a zip of several | The WireGuard app |
| `openvpn/` | An `.ovpn` file, or a zip of several | OpenVPN apps |

For example, for a Clash Meta app:

```
https://example.com/PATH/UUID/clashmeta/
```

Good to know:

- `wireguard/` and `openvpn/` answer **Not Found** when that protocol is off or the user has no config of that kind.
- Not every format can carry every protocol, so the number of configs can differ. The Hiddify app supports the most.
- The user finds the ready addresses on their own page too, under **All Configs**.

## Extra information for apps { #headers }

With the configs, the panel also sends the name of the subscription, the used and total data, the expiry date and how often to update. Apps that support it, such as the Hiddify app, show them. If you are writing your own app or script, the header names are in [URL scheme and subscription headers](/app/URL-Scheme/).

## If it doesn't work { #troubleshooting }

- **"This domain … is invalid":** your panel has a **Subscription only** domain, so the links work only on that domain. See [How to create a subscription link](/manager/domain-worker-cdn-and-tunneling/How-to-create-subscription-link-on-Hiddify/).
- **The app shows a web page or an error:** give it the address with `auto/` or `sub64/`.
- **The list is empty:** check that the user is active and has data and days left.
- **An old link stopped working:** the user's UUID or the panel's client path was changed. Send the new link.

## Related articles

- [Create a subscription link](/manager/domain-worker-cdn-and-tunneling/How-to-create-subscription-link-on-Hiddify/)
- [Subscription link through a PHP site](/manager/domain-worker-cdn-and-tunneling/How-to-use-a-PHP-site-for-sub-links/)
- [Manage many users](/manager/configuration-and-advanced-settings/Manage-many-users-on-HiddifyManager/)
- [WireGuard on HiddifyManager](/manager/configuration-and-advanced-settings/How-to-use-WireGuard-on-HiddifyManager/)

</div>
