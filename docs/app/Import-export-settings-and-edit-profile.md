---
title: Import, export and reset settings, and edit a profile in the Hiddify app
checked: "6.4.0"
---

<div dir="ltr" markdown="1">

# Import, export and reset settings, and edit a profile

This page shows how to save all your Hiddify app settings to a file (to move them to another device, or to keep a copy), how to bring them back or reset them, and how to edit a profile.

!!! note "Checked with Hiddify app {{ checked }}"
    The screenshots come from Android; the menus are the same on every platform.

## Export your settings

Open **Settings** and tap **⋮** at the top, then **Export**.

<img width=260 alt="The Export menu" src="/assets/app/Import-export-settings-and-edit-profile/en-export-menu.webp" style="display:block;margin:0 auto">

1. **Copy anonymous options to clipboard**
2. **Export anonymous options to file**
3. **Copy all options to clipboard**
4. **Export all options to file**
5. **Reset options**: puts the connection settings back to their defaults, at once and without asking. Your profiles, the kill switch, your routing rules, and the language and look of the app stay as they are.

**Anonymous options** are all your settings *without* your private ones: the WARP+ license keys of the chain (Extra security and Unblocker), the passwords of the local proxy and network sharing, the devices and Wi-Fi networks you allowed for sharing, and the GitHub proxy. Use them when you share your settings with someone, or attach them to a question in a support group. **All options** include those too: use them only for your own devices.

The file is JSON. It holds the app's settings, not your profiles: add your profiles on the new device separately (or share them, see below).

!!! tip
    [HiddifyCli](/core/) can run with these settings: export **all options to file** and pass the file with `-d`.

## Import settings

**Settings → ⋮ → Import → Import options from clipboard** or **Import options from file**. The app asks first: importing overwrites all your settings with the imported values.

## Edit a profile

On the Home page, tap the profile card (or **View all profiles**), then **⋮** next to a profile:

<img width=260 alt="The profile menu" src="/assets/app/Import-export-settings-and-edit-profile/en-profile-menu.webp" style="display:block;margin:0 auto">

- **Pin**: keeps it at the top of the list.
- **Update**: downloads the latest servers of the subscription now.
- **Share** (1): as a QR code or subscription link, the full configuration (JSON, your settings included), or **Send to another device** (**Send to TV** in version 5; see [Hiddify on Android TV](Hiddify-on-Android-TV.md)). Version 6 can also [lock and disguise it](Lock-and-disguise-configs-in-Hiddify-app.md).
- **Edit** (2): opens the profile page below.
- **Delete**: removes it (you can't undo this).

<img width=260 alt="The profile page" src="/assets/app/Import-export-settings-and-edit-profile/en-edit-profile.webp" style="display:block;margin:0 auto">

1. **Name**: the name shown in the app.
2. **URL**: the subscription link the profile updates from.
3. **Turn off auto update**: stops automatic updates of this profile.
4. **Auto update interval**: how often it updates (for example every 12 hours).
5. **The proxies of the profile**: in version 6, a list you can edit with forms, clean up and filter: see [Edit a profile and its proxies](Edit-a-profile-in-Hiddify-app.md). In version 5 it is the **Config Editor**: the configuration as a **tree** or as **text**. A wrong edit can stop the profile from connecting.

Tap **Save** at the top to keep your changes.

On Windows and Linux, the profile page also has **Administrator permission** (**Ask each time**, **Always use administrator permission** or **Always continue without administrator permission**): see [Hiddify on desktop](Hiddify-app-on-desktop.md).

The profiles list (Home → profile card) also has **Sort** (alphabetically, by last update or, in version 6, in your own order) and **Update subscriptions** (all at once). Subscriptions that have expired, ran out of traffic or keep failing to update can be removed together with **Remove inactive subscriptions**.

## Related articles

- [How to use the Hiddify app](How-to-use-Hiddify-app.md): add a profile, connect, the basic settings
- [How to install the Hiddify app](How-to-install-Hiddify-app.md)
- [DNS tunnels and resolvers (Soar, DNSTT, MasterDNS)](DNS-tunnels-in-Hiddify-app.md)

</div>
