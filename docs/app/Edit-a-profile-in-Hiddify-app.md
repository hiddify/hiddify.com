---
title: Edit a profile and its proxies in the Hiddify app
description: Add, change, copy and remove proxies in a Hiddify app profile with forms, clean up duplicate and insecure ones, filter a subscription for good, and build your own profile.
checked: "6.4.0"
---

<div dir="ltr" markdown="1">

# Edit a profile and its proxies

!!! note "For Hiddify app 6 and later"
    The same pages are on phones and computers. The profile filter needs version 6.1.1 or later.

A **profile** is a list of proxies (servers). In the Hiddify app you can change that list yourself with simple forms: add a server, fix a wrong address, remove duplicates, or make a new profile from nothing.

## Open the editor

1. On the Home page, tap the profile card to open **Profiles**.
2. Tap **⋮** next to the profile, then **Edit**.

<img width=260 alt="The profile page: name, filter and the list of proxies" src="/assets/app/Edit-a-profile-in-Hiddify-app/en-editor-64.webp" style="display:block;margin:0 auto">

At the top are the name and the filter. Below is the list of proxies. The buttons above the list are search, **Edit as JSON** (for experts) and **Add proxy**.

!!! warning "Changes to a subscription don't last"
    If the profile comes from a subscription link, the next update downloads the list again and **your changes to the proxies are lost**. To hide proxies for good, use the [filter](#filter). To keep your own version, turn on **Turn off auto update** on this page and don't update the profile by hand, or [make your own profile](#new-profile).

## Change, copy or remove a proxy

- **Change:** tap the proxy. A form opens with its name, address, port and other settings, each with a short explanation. Tap **Done**, then **Save** at the top.
- **Copy, share or remove:** tap **⋮** next to the proxy.

<img width=420 alt="The form of a VLESS proxy" src="/assets/app/Edit-a-profile-in-Hiddify-app/en-form.webp" style="display:block;margin:0 auto">

**Learn more** at the top of the form opens the guide of that protocol.

## Add a proxy { #add }

Tap **Add proxy** and choose one:

- **Paste links from the clipboard:** copy one or more proxy links (such as `vless://…`) first.
- **Scan a QR code** (devices with a camera).
- **Set up by hand:** pick the protocol, and the app asks for the rest step by step. Your provider gives you these values. For a company or university VPN, see [OpenVPN and OpenConnect](OpenVPN-and-OpenConnect-in-Hiddify-app.md).

<img width=420 alt="Picking a protocol for a new proxy" src="/assets/app/Edit-a-profile-in-Hiddify-app/en-picker.webp" style="display:block;margin:0 auto">

Then tap **Save** on the profile page.

## Clean up duplicate and insecure proxies (up to version 6.2) { #clean-up }

*Newer versions do this with the [filter](#filter): under **Hide**, tick **Insecure**, **Duplicates** and **Invalid**. Nothing is deleted, and it holds after every update.* In versions 6.1 and 6.2, tap **⋮** next to the profile, then **Clean up proxies**. The app counts three kinds; tick the ones you want to remove:

<img width=420 alt="Clean up proxies: duplicates, insecure and unreadable" src="/assets/app/Edit-a-profile-in-Hiddify-app/en-cleanup.webp" style="display:block;margin:0 auto">

- **Duplicates:** the same server under another name. The first one stays.
- **Insecure:** connections without encryption. Anyone on the way can read or change your traffic.
- **Unreadable:** proxies the app doesn't know.

If you remove something by mistake, tap **Undo**. When you are done, tap **Save**.

## Filter a subscription for good { #filter }

Public subscriptions often have hundreds of servers. The filter is applied again after **every update**, so unlike the changes above it lasts. On the profile page, tap **Change** next to **Filter proxies** (or tap **⋮** next to the profile, then **Filter proxies**), set what you need, tap **OK**, then **Save**. (Up to version 6.2 these choices are on the profile page itself.)

- **Only names matching** and **Remove names matching** (under **More options**): one text per line, for example `Germany`. Regular expressions work too.
- **Protocol** and **Region:** choose one of the two modes, then tick the ones you mean. With **Only these**, only the ticked ones stay; with **Remove these**, the ticked ones are removed. The country comes from the flag in the server's name.
- **Hide:** insecure, duplicate and invalid proxies.
- **Security** and **Port** (from version 6.3): only proxies with REALITY or TLS, or with the server ports you tick.

If the filter leaves no proxy at all, the app uses all of them, so you are not left without a connection.

## Extra security or unblocker for one profile { #own-chain }

*From version 6.3.* On the profile page you can choose whether this profile uses **Extra security**, the **Unblocker** or neither, whatever the app's own setting is: see [A different choice for each profile](Chain-Extra-security-and-Proxy-unblocker.md#per-profile).

## Make your own profile { #new-profile }

You don't need a subscription link to have a profile:

1. Tap **Add profile**, then **Manually**.
2. Tap **Build a profile from proxies**.
3. Give it a name and add proxies as [above](#add).

<img width=340 alt="Manually: Build a profile from proxies" src="/assets/app/Edit-a-profile-in-Hiddify-app/en-manual.webp" style="display:block;margin:0 auto">

No update overwrites this profile, so your changes stay.

## If something goes wrong

- **It no longer connects after an edit:** if it is a subscription, tap **⋮** then **Update** to get the original list back.
- **The app says "Configs that couldn't be read"** (from version 6.2): a few links in the subscription are broken, or the app doesn't know them. The others were added and work. Send the reason under the message to your provider.
- **There is no Edit in the menu:** the profile is [locked](Lock-and-disguise-configs-in-Hiddify-app.md). Only its decryption password makes it editable.

## Related articles

- [Lock and disguise configs](Lock-and-disguise-configs-in-Hiddify-app.md)
- [Big subscriptions](Big-subscriptions-in-Hiddify-app.md)
- [How to use the Hiddify app](How-to-use-Hiddify-app.md)
- [Import, export and reset settings](Import-export-settings-and-edit-profile.md)

</div>
