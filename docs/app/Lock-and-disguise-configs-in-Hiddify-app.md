---
title: Lock and disguise configs in the Hiddify app
description: Send a config by SMS or messenger so that only the Hiddify app can open it. Lock it, set a password or tie it to one device, and make it look like ordinary text.
checked: "6.4.0"
---

<div dir="ltr" markdown="1">

# Lock and disguise configs

!!! note "For Hiddify app 6 and later"
    The sender and the receiver both need version 6 or later. The pictures are from version 6.1.1.

A normal config link shows your server's address to anyone who sees it, and filters can recognise it in a message. With **Share** in the Hiddify app you can encrypt a config for the app, protect it with a password, and turn it into text that doesn't look like a config at all.

## Send a config { #send }

1. In **Profiles**, tap **⋮** next to the profile, then **Share**.
2. Make your choices in the three steps: **Lock**, **Opening password** and **Disguise**. (A subscription link has no **Lock** step.)
3. Under **Ready to share**, tap **Copy**, **Send text**, or **Save** and **Send file** (as a file). A very long text can only be sent as a file; a short one has a QR code too.

<img width=380 alt="The Share profile window with its three steps" src="/assets/app/Lock-and-disguise-configs-in-Hiddify-app/en-share.webp" style="display:block;margin:0 auto">

### Step 1: Lock { #lock }

What the receiver can do **after** adding it:

| Choice | What it means |
|---|---|
| **None** | A normal profile. They can see and edit everything |
| **Important parts** | Servers, addresses and keys are encrypted. The other settings can be edited |
| **All** | Everything is encrypted. They can connect, but not view or edit it |

With a lock you can also **Add a decryption password**. Whoever has it can turn the profile back into a normal one. If you don't set one, nobody can, so keep your own original.

### Step 2: Opening password { #password }

Who can **add** the config to the app:

- **None:** anyone with the Hiddify app.
- **Password:** only someone who knows the password. Send it another way, for example by phone, not in the same message.
- **Device ID:** opens by itself only on one device. Ask the receiver for their [device ID](#device-id) and paste it here.

!!! tip "Two different passwords"
    The **opening password** is needed to add the config. The **decryption password** is needed to remove its lock. Don't use the same one for both.

### Step 3: Disguise { #disguise }

How the text looks. The number under each choice is its length.

| Choice | Looks like | Good for |
|---|---|---|
| **Normal** | A normal config | When hiding isn't needed |
| **Letters** | Letters and digits of the language | Most cases; short |
| **Mini** | A short code inside a sentence | Short messages |
| **Words** | A list of words | Reading out over the phone |
| **Sentences** | Natural sentences | Looking the most ordinary; long |
| **Hidden** | Ordinary text with look-alike letters | Only very short content |
| **Invisible** | Ordinary text with invisible characters | Messengers only, **not SMS** |
| **Compressed** | A compressed link, not disguised | Making long text shorter |

In **Language of the text** choose English or your own language: Persian, Russian or Chinese. The app also shows how many SMS messages the text takes.

<img width=380 alt="The text is ready, with its length and the Copy, Send text and Save buttons" src="/assets/app/Lock-and-disguise-configs-in-Hiddify-app/en-ready.webp" style="display:block;margin:0 auto">

!!! warning "If the profile is a subscription link"
    Only the link itself is disguised. The app still downloads the content from the provider's server in the normal way.

## Open a config you received { #open }

1. Copy the **whole** message.
2. In the Hiddify app, tap **+**, then **Clipboard**. If you got a file, choose **File**.
3. If it has an opening password, the app asks for it:

<img width=440 alt="The app asks for the password of the encrypted content" src="/assets/app/Lock-and-disguise-configs-in-Hiddify-app/en-password.webp" style="display:block;margin:0 auto">

Then connect as usual. A profile with everything locked has no **Edit** in its menu and may show another name, such as *Henc*. If you have its decryption password, tap **⋮**, then **Unlock with password**, and it becomes a normal profile.

<img width=440 alt="The menu of a locked profile: Pin, Share, Unlock with password and Delete" src="/assets/app/Lock-and-disguise-configs-in-Hiddify-app/en-menu.webp" style="display:block;margin:0 auto">

## Your device ID (HWID) { #device-id }

Open **Settings** › **Device info**. Tap the copy button next to **Device ID (HWID)** and send it to the person who is making the config for you.

<img width=440 alt="The Device info page" src="/assets/app/Lock-and-disguise-configs-in-Hiddify-app/en-device.webp" style="display:block;margin:0 auto">

Some providers also limit the number of devices of a subscription. For that, the app sends an ID with each subscription update:

- **Send device ID (HWID):** on by default. If you turn it off, a subscription with a device limit may stop updating.
- **A different device ID for each provider:** on by default, so two providers can't tell that it is the same device.
- If you change or reset the ID, the provider may count you as a new device.

## What the lock doesn't do { #limits }

- A locked profile can still be **passed on**: the receiver can share it again, still encrypted. To limit who can add it, use a password or a device ID.
- Disguise hides the config in the **message**. It doesn't change your connection or protect it from filtering.
- If someone misuses your server, a lock is no replacement for turning off that user on the server.

## For providers

You can encrypt configs with the command line too: `HiddifyCli config encrypt` locks a config and `HiddifyCli encodify` disguises text. Add `--help` to see the options.

## If it doesn't open

- **"I do not understand this link":** the password is needed, or the message wasn't copied completely. Copy it again from start to end.
- **It has the Invisible disguise and came by SMS:** operators remove invisible characters. Ask for it through a messenger or with another disguise.
- **It is tied to a device ID:** ask the sender to make it again with your current ID.
- **"This build of Hiddify cannot open configs encrypted for the app":** install the [official app](How-to-install-Hiddify-app.md).

## Related articles

- [Edit a profile and its proxies](Edit-a-profile-in-Hiddify-app.md)
- [How to use the Hiddify app](How-to-use-Hiddify-app.md)
- [Hiddify on Android TV](Hiddify-on-Android-TV.md)
- [URL scheme and subscription headers](URL-Scheme.md)

</div>
