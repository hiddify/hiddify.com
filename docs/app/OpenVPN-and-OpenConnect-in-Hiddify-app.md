---
title: Connect to an OpenVPN or OpenConnect (AnyConnect) server with the Hiddify app
description: "Use the Hiddify app for a company, university or personal VPN: OpenVPN, Cisco AnyConnect, GlobalProtect, Fortinet, F5, Pulse and SSTP. Add the file or the server, sign in, and answer the one-time code."
checked: "6.4.0"
---

<div dir="ltr" markdown="1">

# Connect to an OpenVPN or OpenConnect server

Your company, university or your own router may give you a VPN that is not a subscription link: an `.ovpn` file, or a server address with a user name and password. The Hiddify app can connect to these too, so you don't need a second VPN app.

!!! note "Checked with Hiddify app {{ checked }}"
    OpenVPN files work from version 5.9. Signing in with a user name and password came in version 6.1, and OpenConnect in version 6.3. Have an older version? [Update the app](/app/How-to-install-Hiddify-app/): it is free, and your profiles and settings stay.

## Which one do I have? { #which }

| What you were given | What it is | Go to |
|---|---|---|
| An `.ovpn` file | OpenVPN | [OpenVPN](#openvpn) |
| A server address for **Cisco AnyConnect**, **ocserv**, **GlobalProtect**, **Fortinet**, **F5**, **Pulse** or **Juniper** | OpenConnect | [OpenConnect](#openconnect) |
| A server address for Windows' **SSTP** VPN | SSTP | [SSTP](#sstp) |
| A `.conf` file | WireGuard | Add it as a **File**, like an `.ovpn` file |

## OpenVPN { #openvpn }

1. On the Home page, tap **+**, then **File**, and choose the `.ovpn` file. From version 6.1 you can choose several files at once, and on Android and Windows open the file itself with Hiddify.
2. If the file needs an account, the app asks: **Sign in to the OpenVPN server**. Enter your user name and password. They are kept in the profile, so you enter them only once.
3. Connect as usual.

## OpenConnect (AnyConnect, GlobalProtect, Fortinet and others) { #openconnect }

*From version 6.3.* If your provider gave you a link that starts with `openconnect://`, copy it and tap **+**, then **Clipboard**. Otherwise enter the server by hand:

1. Tap **+**, then **Manually**, then **Build a profile from proxies**.
2. Tap **Add proxy**, then **Set up by hand**, and choose **OpenConnect**.
3. Fill in what you were given: the server's address, your user name and password.
4. If you were given a group, write it in **Login group** exactly as the server names it.
5. In **Server type** choose your server: `anyconnect` for Cisco AnyConnect and ocserv, `gp` for GlobalProtect, or `fortinet`, `f5`, `pulse` or `nc` (Juniper).
6. Go to the end, tap **Save** and connect.

## When the server asks for more { #sign-in }

- **A one-time code** (from version 6.3): with two-step sign-in, the app shows the server's question in a window while it connects, usually with the field **Code**. Enter the code from your phone or message. It is not saved, because each code works once.
- **A sign-in page** (from version 6.3): some companies sign you in on a web page. On a phone or Mac the page opens inside the app; on Windows and Linux it opens in Chrome, Edge or Chromium, so one of them must be installed. In VPN mode this needs iOS 17 or macOS 14 or later.
- **Trust this server?** The server's certificate is not signed by an authority the app knows. Compare the fingerprint in the window with the one your provider gave you, and trust it only if they are the same.

!!! danger "If the app says the certificate is not the one you trusted"
    Someone may be in the middle of your connection. Don't accept the new one before your provider confirms that it changed.

## SSTP { #sstp }

*From version 6.1.* Copy an `sstp://` link and add it with **Clipboard**, or enter the server by hand as [above](#openconnect) and choose **SSTP**. The app asks for the user name and password.

## Only some sites through this VPN { #only-some-sites }

A company VPN is often needed for a few addresses only. In **Settings → Routing**, add a rule for those sites with **Outbound if match** on **Proxy**, and set [Other traffic](Routing-in-Hiddify-app.md#other-traffic) to **Direct**: then everything else stays outside the VPN.

## If it doesn't connect { #problems }

- **The user name or password is wrong:** the app asks again. Check for a space at the end when you paste.
- **It connects, but large pages don't load:** open the OpenConnect proxy's form in the profile and set a lower **Network MTU**, such as `1300`.
- **The network blocks it:** put the [Proxy unblocker](Chain-Extra-security-and-Proxy-unblocker.md) in front of it.
- **Still nothing?** Servers differ a lot from company to company. Send us a report from the app: [Logs and reporting a problem](Logs-and-reporting-a-problem.md).

## Related articles

- [Edit a profile and its proxies](Edit-a-profile-in-Hiddify-app.md)
- [Routing in the Hiddify app](Routing-in-Hiddify-app.md)
- [Chain, Extra security and Proxy unblocker](Chain-Extra-security-and-Proxy-unblocker.md)
- [How to use the Hiddify app](How-to-use-Hiddify-app.md)

</div>

<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:16px">
<img width=240 alt="The server" src="/assets/app/OpenVPN-and-OpenConnect-in-Hiddify-app/en-server.webp">
<img width=240 alt="The account, the login group and the server type" src="/assets/app/OpenVPN-and-OpenConnect-in-Hiddify-app/en-account.webp">
</div>
