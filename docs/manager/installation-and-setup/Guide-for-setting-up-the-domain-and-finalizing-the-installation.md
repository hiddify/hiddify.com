---
title: Guide for setting up the domain and finalizing the installation (Initial setting after installation)
weight: 999   # earlier versions only (v13 and before): last in the side list
---

<div dir="ltr" markdown="1">

# Guide for setting up the domain and finalizing the installation

!!! warning "This guide is for an earlier version"
    This page is for Hiddify Manager **version 13 and earlier**. In those versions the panel was not ready without a domain: you first got a domain and entered it in the setup form.

    From **version 14** on, you don't need this page:

    - The server works from the start with its own ready address (`IP.sslip.io`); the panel and the user links work without a domain.
    - The first time you open the panel, the **Quick setup** wizard opens and asks, step by step, for the language, the admin password, a domain (optional), the protocols and the nodes.
    - You can add your own domain whenever you like, in the wizard or later on the **Domains** page.

    The guide for the new version: [Quick setup of the panel](/manager/configuration-and-advanced-settings/How-to-configure-Hiddify-panel-properly/#quick-setup). If you still run version 13 or earlier, consider [updating to the new version](/manager/installation-and-setup/How-to-install-different-versions-of-Hiddify-Manager/).

After you [install Hiddify Manager](/manager/installation-and-setup/guide/), you need to finish the setup. This page walks you through it in three steps:

1. Get a domain (or subdomain) that points to your server.
2. Open the admin panel.
3. Enter your domain in the panel and get your connection links.

A **domain** is a name like `example.com` that points to your server's IP address, so you and your users don't have to use the bare IP. A **subdomain** is a name under a domain, like `vpn.example.com`.

!!! note "Screenshots"
    The screenshots in "Get your connection links" are from v14.2. In earlier versions the panel and the user page look a little different, but the way is the same.

## Step 1: Get a domain and subdomain

If you already have a domain, create a subdomain for your server's IP address in your domain's DNS settings and skip to step 2.

If you don't have a domain, you can get a free subdomain from FreeDNS.

<details markdown=1><summary>Steps to get a free subdomain from FreeDNS</summary>

!!! warning "FreeDNS sanctions rule"
    Under the FreeDNS terms of use, residents of territories under U.S. sanctions (including Iran) may not use the service, and the sign-up form asks you to confirm that this does not apply to you. If it does apply to you, buy a cheap domain instead of using FreeDNS and create a subdomain for your server's IP in its DNS settings; see [Domain types and how to register them](/manager/domain-worker-cdn-and-tunneling/Domain-types-and-how-to-register-them/).

1. Go to [freedns.afraid.org](https://freedns.afraid.org/signup/?plan=starter) and fill in the sign-up form: name, UserID, password and email. The email address must be correct, because the activation link is sent to it. Type the text of the security image, read and tick the two confirmation boxes at the bottom of the form, and click `Send activation email`.

    ![FreeDNS sign-up page](/assets/manager/Guide-for-setting-up-the-domain-and-finalizing-the-installation/freedns-signup.webp)

2. Open the email FreeDNS sent you and click the activation link.
3. Log in, open the [domain registry](https://freedns.afraid.org/domain/registry/) and choose one of the public domains. Domains ending in `.com`, `.net` or `.org` are a good choice.

    ![FreeDNS domain registry (public domains)](/assets/manager/Guide-for-setting-up-the-domain-and-finalizing-the-installation/freedns-registry.webp)

4. Enter the subdomain name you want and your server's IP address, then save.

    ![Adding a subdomain with the server IP](/assets/manager/Guide-for-setting-up-the-domain-and-finalizing-the-installation/gh-228729855-a95334af-a87e-4668-be7e-643a4d6a0a83.webp)

5. Copy the subdomain you created. You need it in step 3.

</details>

These steps create a **direct** domain (it points straight to your server). To learn about other domain types, such as CDN domains, see [Domain types and how to register them](/manager/domain-worker-cdn-and-tunneling/Domain-types-and-how-to-register-them/).

## Step 2: Open the admin panel

How you open the panel depends on how you installed HiddifyManager.

<details markdown="1"><summary>If you used cloud-init (Hetzner, Vultr, OVH, ...)</summary>

There is no one-hour temporary link any more. A cloud-init install creates the server's normal, permanent admin link, just like a manual install:

1. After the server starts, wait 10 to 15 minutes for the installation to finish.
2. [Connect to the server with SSH](/manager/installation-and-setup/How-to-connect-to-server-via-SSH/), or open the web console in your server provider's dashboard.
3. Run `hiddify admin`. It shows your admin links. Open one of them in your browser and keep it somewhere safe.

</details>

<details markdown="1"><summary>If you installed over SSH</summary>

At the end of the installation, the installer shows your admin links in the terminal. Open one of them in your browser.

- Prefer the links marked **Secure** (with your domain and `https://`). Use the **Not Secure** IP link only if the others don't work yet.
- An admin link looks like `https://your-domain/admin-path/your-admin-id/`. More about this: [The correct format of the admin link](/manager/domain-worker-cdn-and-tunneling/The-correct-format-of-admin-link/).

To see the admin links again, connect to your server over SSH and run:

```bash
hiddify admin
```

If you forgot the admin password, you can reset it with:

```bash
hiddify reset-password
```

</details>

## Step 3: Finalize the installation

In version 13 and earlier, the first time you open the admin panel the **Quick Setup** page opens. It has a few forms, one after the other:

1. **Language and country:** choose the admin panel's language and your users' country, and press **Submit**.
2. **Admin password:** set a password for the panel.
3. **Domain:** enter the domain you made in step 1. This field is required, and the panel checks that the domain points to this server's IP; if it does not, it shows an error. The same form also has:
    - **CDN domain** (optional): a domain behind a CDN; its IP must differ from the server's IP.
    - **Block Iranian sites** for the users.
    - **Decoy domain**: the site shown when someone opens the server's address; you can keep the default.
4. **Protocols:** turn protocols on or off (you can keep the defaults) and submit.

After you submit, the panel applies the settings and shows the new admin link (with your domain). Copy it and keep it somewhere safe.

Later you can add more domains on the **Domains** page.

## Get your connection links

1. In the admin panel, open **Users**. If there is no user yet, click **Add user** to make one.
2. Click the QR code button in a user's row to get the user's link, and open it to see that user's page.

    <img alt="Users list in the admin panel" src="/assets/manager/Guide-for-setting-up-the-domain-and-finalizing-the-installation/en-users.webp" style="display:block;margin:0 auto">

3. On the user page, tap the connect button. The **Configure Your VPN** window shows the apps you can use to connect, and **Copy Link** copies the subscription link for any other app.

    <img width=260 alt="Configure Your VPN window on the user page" src="/assets/manager/Guide-for-setting-up-the-domain-and-finalizing-the-installation/en-user-import-desk.webp" style="display:block;margin:0 auto">

4. To see the single configs made for that user, open **All Configs** in the menu of the user page and click **Get Link** next to a config. Scan its QR code with your app, or click **Copy Link** and paste the link into it.

    <img width="100%" style="display:block;margin:0 auto;max-width:800px" alt="A config's link and QR code on the user page" src="/assets/app-use/en-user-config-link.webp">

We recommend [Hiddify app](/app/How-to-install-Hiddify-app/) to connect; it works on Android, iOS, Windows, macOS and Linux.

This page only covers a quick start. The panel can do much more: read [How to configure the HiddifyManager panel properly](/manager/configuration-and-advanced-settings/How-to-configure-Hiddify-panel-properly/) to get the most out of it.

## Related articles

- [Installation prerequisites](/manager/installation-and-setup/Installation-prerequisites/)
- [Connect to your server with SSH](/manager/installation-and-setup/How-to-connect-to-server-via-SSH/)
- [Main installation guide](/manager/installation-and-setup/guide/)
- [Install a specific version](/manager/installation-and-setup/How-to-install-different-versions-of-Hiddify-Manager/)

</div>
