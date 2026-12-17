---
title: How to turn on and set up WireGuard on Hiddify Manager
description: Turn on WireGuard on Hiddify Manager, open its UDP port, and see where users get its config in the Hiddify app and other apps.
---

<div dir="ltr" markdown=1>

# Turn on and set up WireGuard

!!! info "Written for Hiddify Manager 14.5"
    The pictures and steps on this page are from Hiddify Manager 14.5 and were tried on a test server.

**WireGuard** is a light, fast protocol over **UDP**. Hiddify Manager runs it with Linux's own WireGuard and makes a separate key and IP for each user, so each user's usage is counted on its own, and a user whose data or time has run out can no longer connect.

!!! warning "Use WireGuard as one option among others"
    WireGuard is simple and fast, but its traffic is well known, and on heavily filtered networks it is often blocked quickly. Turn it on next to your other protocols, not instead of them. It does not work behind a CDN either: it is UDP only and connects straight to the server's IP.

## 1. Turn WireGuard on { #enable }

1. In the panel, open the **Protocols** page.
2. Turn on **WireGuard** and save.

    ![The WireGuard card on the Protocols page](/assets/manager/How-to-use-WireGuard-on-HiddifyManager/en-protocols.webp){ width="320" }

3. This change needs a **reinstall**: apply the changes when the panel asks. It takes a few minutes.

That is all: you don't need to turn anything else on in the **Proxies** page. To turn it off, use the same switch; that needs a reinstall too.

## 2. Port and firewall { #port }

WireGuard listens on a **UDP port**. The panel picks a random port for it when it installs. You see it in **Settings** › **WireGuard** › **WireGuard Port** and can change it (then apply the changes).

![The WireGuard settings in the panel](/assets/manager/How-to-use-WireGuard-on-HiddifyManager/en-settings.webp){ width="640" }

- The panel opens this port in the server's own firewall.
- If your hosting has its own firewall (such as a security group on most cloud services), open **the same port for UDP** there too. Most "it doesn't connect" cases come from this. [The panel's firewall and the ports it needs](/manager/basic-concepts-and-troubleshooting/How-to-setup-Firewall-on-Hiddify-panel/)
- After you change the port, users must update their subscription in the app to get the new port.

### Multiplex on the QUIC port { #quic-port }

**Multiplex WireGuard on QUIC Port** puts WireGuard on the same UDP ports that QUIC and TLS use (such as 443) instead of a separate port, and the panel tells WireGuard traffic apart from the rest. It helps when the server or the network leaves only port 443 open. After you turn it on, apply the changes, update the subscription in the app, and check that the port of the WireGuard config has changed.

### Noise trick { #noise }

**WireGuard Noise Trick** tells the app to send a few fake packets before each connection, so the start of the connection looks less like WireGuard. Its value is a range written as `min-max`, for example `1-3`. The default `0-0` means off.

- Only the **Hiddify app** (version 4.2 and newer) uses it; other apps ignore it.
- It has no effect on the server itself; it only goes into users' configs.
- It is experimental: if the connection gets worse after you turn it on, set it back to `0-0`.

## 3. Where users get the config { #users }

The WireGuard config comes in the user's own **subscription link**; nothing else is needed:

- **Hiddify app:** the user only has to update the subscription; the WireGuard config shows up in the list with the others. [Install the Hiddify app](/app/How-to-install-Hiddify-app/)
- **Apps that read a plain subscription link** (such as v2rayN, NekoBox and Karing): the subscription has a `wireguard://` link.
- **Clash / Mihomo and v2rayNG:** the WireGuard config is **not** in their subscription.

Only **active** users are set up on the WireGuard server. A user whose data or time has run out, or who is disabled, has the config but cannot connect.

## 4. Check it { #check }

- In the Hiddify app, pick the WireGuard config and connect; it should get a ping and sites should open.
- On the server, over SSH, this command shows the last handshake of every user who has connected:

    ```bash
    wg show hiddifywg latest-handshakes
    ```

    If you see no number other than zero for a user who is connected, the packets don't reach the server.

## If it doesn't connect { #troubleshoot }

- **No handshake on the server:** the UDP port is closed in your hosting's firewall, or the user's network blocks WireGuard. Try from another network.
- **Doesn't work for one user but works for others:** check that user's data and time.
- **Stopped working after you changed the port or the QUIC option:** the user must update the subscription.
- **Not in the subscription at all:** make sure the reinstall after turning WireGuard on has finished, and that the user's app gets WireGuard in its subscription (section 3).

## Related articles

- [All panel settings: WireGuard](/manager/configuration-and-advanced-settings/Settings-reference/#wireguard)
- [The panel's firewall and the ports it needs](/manager/basic-concepts-and-troubleshooting/How-to-setup-Firewall-on-Hiddify-panel/)
- [WARP outbound in the panel](/manager/configuration-and-advanced-settings/How-to-activate-WARP-on-the-Hiddify-panel/)
- [WARP in the Hiddify app](/app/How-to-use-WARP-on-Hiddify-App/)

</div>
