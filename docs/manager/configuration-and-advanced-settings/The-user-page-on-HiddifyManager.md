---
title: The user page on HiddifyManager
description: What your users see on their own page, how they connect and install it like an app, how to change its name, support box and language, and how to build your own user page.
weight: -45
---

<div dir="ltr" markdown="1">

# The user page

!!! info "Written for HiddifyManager v14.5"
    The pictures are from HiddifyManager v14.5. The name and links in them are made up.

Every user has a page of their own (a user panel). There they see how much data and time is left, connect their app with a few taps, and find your support. Knowing this page helps you answer your users' questions.

To open a user's page, go to **Users** and click the QR code button in the user's row. The link you send to the user opens the same page in a browser.

## What the user sees { #what-users-see }

<img width=690 alt="The user page: remaining data and time, the connect button and the share link" src="/assets/manager/The-user-page-on-HiddifyManager/en-home.webp" style="display:block;margin:0 auto">

- **Remaining Traffic** and **Remaining Time**. If the usage resets every month, week or day, the days until the reset are shown too.
- **The round button** connects an app: see [below](#connect).
- **The support box** under it, with the text you write.
- **Share Link:** the user's link and its QR code, for another device.
- **Temporary Short Link:** a short address that is easy to type, for example on a TV. It works for about 10 minutes.

The menu at the top (the **☰** button on phones) has:

- **All Configs:** all subscription links and each config, for adding by hand.
- **Telegram Proxy:** shown if a Telegram proxy is on in the panel.
- **My IP:** the address, city and internet provider the page sees. If a user says "it doesn't work", ask them what it shows: with the VPN on, it should not be their own provider.
- **Speed Test:** shown if it is on in the panel's settings.
- **Language Settings:** the user can choose their own language.

## How the user connects { #connect }

1. Tap the round button. **Configure Your VPN** opens.
2. Choose an app. The list fits the user's device, and the **Hiddify** app is recommended.
3. Download and install the app if it isn't installed yet.
4. Come back to this page and tap **Import To App**. The configs are added by themselves.

<img width=450 alt="Configure Your VPN: the recommended app and Copy Link" src="/assets/manager/The-user-page-on-HiddifyManager/en-connect.webp" style="display:block;margin:0 auto">

If the app isn't in the list, tap **Copy Link** and paste it in the app. If the app shows no configs, see [the subscription link for each app](/manager/domain-worker-cdn-and-tunneling/Subscription-link-formats-on-HiddifyManager/).

## Install the page like an app { #install }

The page can be on the phone's home screen, so the user finds it without the link. On the first visits the page itself shows how:

- **iPhone (Safari):** **Share**, then **Add to Home Screen**.
- **Android (Chrome):** the **⋮** menu, then **Add to home screen** or **Install app**.
- **Computer (Chrome):** the install icon at the end of the address bar.

!!! tip "Install it from an address that lasts"
    The installed page opens the same domain every time. If you have a [subscription domain](/manager/domain-worker-cdn-and-tunneling/How-to-create-subscription-link-on-Hiddify/), send the user the link on that domain.

## Change the name, support and language { #customize }

In **Settings** › **Customizing User Page** you set these for everyone:

- the title at the top of the page and the support link;
- the text of the support box, with an editor for text, buttons and links;
- the language of the page for users who haven't chosen one.

Each admin can set these for their own users in **My account** › [My users' page](/manager/configuration-and-advanced-settings/My-account-and-admin-security-in-HiddifyManager/#my-users-page).

## Build your own page (for developers) { #custom-page }

You can show users your own design instead of this page. They still open it on your panel's domain.

1. Fork [hiddify-user-front](https://github.com/hiddify/hiddify-user-front) on GitHub and make your changes.
2. Every push to `main` builds the page into the `gh-pages` branch.
3. In **Settings** › **Customizing User Page**, enter this address in **Custom user page**, with your own GitHub name:

    ```
    https://github.com/YOUR-NAME/hiddify-user-front/tree/gh-pages
    ```

4. Save, then open a user's page to check it.

Good to know:

- Your **server** downloads the files, so the page works even if GitHub is blocked for your users.
- The files are kept for an hour: a change can take that long to appear.
- All file addresses in your page must be **relative**, and each file can be up to 8 MB.
- If your page can't be loaded, users see the normal page.
- To go back, clear the address.

!!! warning "Use only code you trust"
    This page has access to the user's link. Don't enter the address of a page you don't know.

What the panel gives your page is described in the project's [README](https://github.com/hiddify/hiddify-user-front#custom-user-page).

## Common problems { #troubleshooting }

- **"This domain … is invalid":** the panel has a subscription-only domain, and the page opens only there. See [How to create a subscription link](/manager/domain-worker-cdn-and-tunneling/How-to-create-subscription-link-on-Hiddify/).
- **The page doesn't open at all:** the domain may be blocked. Send the user the link on another domain.
- **The remaining data looks old:** refresh the page. The usage is updated every few minutes.

## Related articles

- [Manage many users](/manager/configuration-and-advanced-settings/Manage-many-users-on-HiddifyManager/)
- [The subscription link for each app](/manager/domain-worker-cdn-and-tunneling/Subscription-link-formats-on-HiddifyManager/)
- [My account and admin security](/manager/configuration-and-advanced-settings/My-account-and-admin-security-in-HiddifyManager/)
- [Set up the Telegram bot](/manager/configuration-and-advanced-settings/How-to-set-up-and-use-Telegram-bot-on-Hiddify-panel/)

</div>
