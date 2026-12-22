---
title: How to use the Proxy Editor in Hiddify Manager
weight: -40
---

<div dir="ltr" markdown="1">

# How to use the Proxy Editor in Hiddify Manager

!!! info "Written for Hiddify Manager v14.5"
    The menus and names on this page are those of version 14.5. In older versions some of them do not exist.

The **Proxy Editor** is where Hiddify Manager keeps the recipe of every config it builds: what runs on the server, and what goes into your users' subscriptions. Most people never need to change it: the built-in proxies are tested and updated with each release. Use it when you want something the normal settings can't do, for example a proxy on a special port, an extra outbound, or a change to the configs of one app.

Open **Settings › Proxy Editor** in the menu. It has four pages:

| Page | What it holds |
|---|---|
| **Proxies** | Every proxy (protocol + transport + TLS) the panel can build, with its server part and its client part. |
| **Base Configs** | The full config "shell" of each core: the file a proxy's pieces are put into. |
| **Templates** | Reusable pieces (a protocol, a transport, a security layer…) that proxies and base configs include. |
| **Template Variables** | Every value you can use inside a template, with its current value. |

!!! warning "Before you change anything"
    - The items marked **SYS** are built in. They follow the catalog of the panel and are updated with each release. Prefer **Duplicate** and edit the copy, instead of changing a built-in item.
    - Make a backup first (**Backup** page).
    - After you save, the panel asks you to **Apply** the configs. Server changes take effect only after Apply (**Actions › Apply now**).

## Proxies

<img width=800 alt="The Proxies list" src="/assets/manager/How-to-use-the-Proxy-Editor-in-HiddifyManager/en-px-list.webp" style="display:block;margin:0 auto">

1. **Filters:** show only some proxies, by protocol, transport, mode, server core, TLS or domain mode. **Modified** shows the built-in proxies you have changed.
2. **The row of a proxy:** the switch turns it on or off; the pencil opens it; the copy icon duplicates it; custom proxies also have a delete icon. A star means **Common**: this protocol exists on both Xray and Hiddify Core, and the **Common Proxy Core** setting decides which core serves it. The **SYS** icon marks a built-in proxy (it is highlighted when you changed it).
3. **Generate all configs:** builds every server and client config for one domain and one user, without saving or applying anything (see [below](#generate-all-configs)).
4. **Reset all to defaults:** drops every change you made to the built-in proxies and brings back the catalog version. Proxies you created yourself are not touched.
5. **New Proxy:** makes an empty proxy of your own.

A proxy can only be turned on when its protocol is on in **Settings**. If it is off there, the panel offers to turn it on for you.

### The proxy page

Click the pencil of a proxy. The page has three tabs: **General**, **Server** and **Client**.

<img width=800 alt="A proxy, General tab" src="/assets/manager/How-to-use-the-Proxy-Editor-in-HiddifyManager/en-px-edit.webp" style="display:block;margin:0 auto">

1. A built-in proxy shows this note: it follows the catalog. To edit its server or client side, turn on **Override** on that tab.
2. The three tabs.
3. **Duplicate:** an editable copy of the proxy. This is the safest way to change a built-in proxy.
4. **Validate:** checks the templates of the proxy for mistakes.
5. **Generate example:** shows the configs this proxy makes for one domain and one user.
6. **Domain modes:** the kinds of domain this proxy is built for (Direct, Relay, CDN, REALITY…). A domain that is not in this list gets no config of this proxy.

The other fields of **General**:

- **Enabled** and **Common proxy**.
- **Name:** the label of its links in the users' apps. **Custom path** is the path of HTTP-based proxies; it is made automatically and the round arrow makes a new one.
- **Slug** and **Categories:** an ID and tags, used by the filters and by templates.
- **Protocol**, **Transport** and **TLS layer:** what the proxy is.
- **Link settings:** the **Mode** (how traffic reaches the core: through a domain gateway, on its own ports, by IP…), the reverse proxy protocol and the **Inbound port** (empty means automatic, per domain).

On a built-in proxy, fields with an **Override** box keep the catalog value until you tick the box.

### Server tab

<img width=800 alt="A proxy, Server tab" src="/assets/manager/How-to-use-the-Proxy-Editor-in-HiddifyManager/en-px-server.webp" style="display:block;margin:0 auto">

1. **Server core:** the program that serves this proxy on the server (Xray or Hiddify Core).
2. **Override:** tick it to edit the server template of a built-in proxy.
3. **Insert variable:** adds a [template variable](#template-variables) at the cursor. **Preview** shows the result for one domain and user.
4. The **Templates** panel lists the pieces this template includes. Click one to see it.

Templates are JSON with [Jinja](https://jinja.palletsprojects.com/) tags: `{{ proxy.port }}` puts in a value, <code>{&#37; include 'xray/server/streams/xhttp' &#37;}</code> puts in another template, `{% for … %}` repeats a part.

### Client tab

<img width=800 alt="A proxy, Client tab" src="/assets/manager/How-to-use-the-Proxy-Editor-in-HiddifyManager/en-px-client.webp" style="display:block;margin:0 auto">

1. **Client core configs:** what this proxy adds to the subscription of each app format.
2. One tab per format: **sublink** (share links), **xray**, **singbox**, **hiddify-core** and **clash**. A format with no config here gives no config of this proxy to the apps that read that format.
3. The **Templates** panel of the selected format.

Each format can have a **Version** (the lowest app core version that gets it) and its outbound template.

### Generate all configs { #generate-all-configs }

This is the safe way to see what your changes do. Nothing is saved or applied.

<img width=600 alt="Generate all configs" src="/assets/manager/How-to-use-the-Proxy-Editor-in-HiddifyManager/en-px-bundle.webp" style="display:block;margin:0 auto">

1. **Domain:** one of the panel's domains, a domain you type, or all domains.
2. **User:** a sample user or one of your users.
3. **User-Agent:** the app to build for (for example the Hiddify app on Android). The panel builds a different format for each app.
4. The result: success, or warnings and errors. Click an error to see the template line that caused it.
5. **Render context:** what it was built with. Below it, every server and client config, and the **Warnings**. A `skipped (SKIP)` warning is normal: that proxy does not apply to this domain or app.

### Move a proxy to another panel { #export-import }

On the page of a proxy, click **Export** to download it as a file, together with its templates. On the other panel, open or create a proxy and click **Import**. Base configs have the same two buttons.

- If you only want to share your own changes, leave the built-in templates out of the file.
- Import a file only from someone you trust: it changes the config of your server. Check the result with [Generate all configs](#generate-all-configs) before you apply it.
- A built-in proxy has **Import** only after you turn on **Override**.

## Base Configs

<img width=800 alt="Base Configs" src="/assets/manager/How-to-use-the-Proxy-Editor-in-HiddifyManager/en-bc-list.webp" style="display:block;margin:0 auto">

A base config is the whole config file of one core, with a place where the proxies are put in.

1. **Side:** **Server** configs run on your server; **Client** configs are the shell of a subscription.
2. **Core:** server ones are Xray, Hiddify Core, HAProxy, the L4 gateway (rust-rpxy-l4), the DNS router, WireGuard, the Telegram MTProxy (Telemt), the firewall rules, and the scripts of the **Scanner** page. Client ones are Xray, sing-box, Hiddify Core, share links (sublink) and Clash/Mihomo.
3. **New Base Config:** makes your own.

For a built-in base config only the name and the switch can change. To edit its content, tick **Override** on its page, or **Duplicate** it. **Version** decides from which core version a base config is used.

## Templates

<img width=800 alt="Templates" src="/assets/manager/How-to-use-the-Proxy-Editor-in-HiddifyManager/en-tpl-list.webp" style="display:block;margin:0 auto">

Templates are the small pieces the proxies and base configs are made of.

1. **Slug:** the name a template is included by, for example `xray/client/protocols/vless`: core, side, category, name.
2. **Category:** what kind of piece it is (protocol, stream, security, outbound…).
3. **New Template:** makes your own piece.

A change to a template changes every proxy that includes it. That is useful (fix it once), and also the reason to be careful: check with **Generate all configs** afterwards.

<img width=800 alt="A template" src="/assets/manager/How-to-use-the-Proxy-Editor-in-HiddifyManager/en-tpl-edit.webp" style="display:block;margin:0 auto">

1. A built-in template follows the catalog.
2. **Slug:** only the part after core/category can be changed.
3. **Override:** tick it to edit the content of a built-in template. To keep the original, use **Duplicate** (clone as custom) instead.

!!! example "Example: the Additional Config template"
    The built-in **Additional Config** proxy and its templates add the configs of another subscription to your users' subscriptions. It is off by default. Turn the proxy on, tick **Override** on its client side and put your subscription address in place of `example.com`. The `download("json", "1h", …)` function fetches it (and keeps it for an hour).

## Template Variables { #template-variables }

<img width=800 alt="Template Variables" src="/assets/manager/How-to-use-the-Proxy-Editor-in-HiddifyManager/en-vars.webp" style="display:block;margin:0 auto">

This page lists every value a template can use.

1. **Search** and **Group:** find a variable by name or by group (panel settings, the proxy, the domain, the user…).
2. **Access:** how to write it in a template, for example `hconfig.block_iran_sites` is the **Block Domestic Sites** setting.
3. **Current value:** its value on this panel.

A template can also output `SKIP` (or call `skip()`) to leave a proxy out when a condition is not met, for example when a user has no address in their extra parameters.

## Examples: customising for one user or the whole server { #examples }

Before you turn to templates, check whether the panel already has an option for it. Three common jobs all do:

<div class="hi-grid c3">
<div class="hi-opt"><div class="tx"><b>An extra subscription or config for one user</b><span>The user's window › <b>Advanced</b> › <b>Additional Configs</b> (below)</span></div></div>
<div class="hi-opt"><div class="tx"><b>A separate outbound for one user (for example WARP)</b><span>The user's window › <b>Preferred Outbound</b>. <a href="../How-to-use-Outbounds-on-HiddifyManager/#per-user">Outbounds guide</a></span></div></div>
<div class="hi-opt"><div class="tx"><b>The whole server out through a SOCKS proxy</b><span><b>Outbounds</b> › <b>Add outbound</b> › Socks, and make it the default. <a href="../How-to-use-Outbounds-on-HiddifyManager/#add-an-outbound">Outbounds guide</a></span></div></div>
</div>

### An extra subscription or config for one user { #user-additional-configs }

Edit the user, open **Advanced**, and in **Additional Configs** add one of these:

<img width=600 alt="Additional Configs in the user's window" src="/assets/manager/How-to-use-the-Proxy-Editor-in-HiddifyManager/en-user-additional-configs.webp" style="display:block;margin:0 auto">

- **Add Subscription:** the address of another subscription link (for example from another panel or server). The panel fetches it for this user and adds its configs to the user's subscription.
- **Add Offline Config:** paste a config itself, for example a `vless://…` link or a JSON or YAML config.
- For each row, pick the **app format**: **Auto (All Formats)**, **Hiddify / Sing-Box**, **XRay**, **Clash** or **Share Links**. A row is only added to subscriptions in that format.

If the second link is broken or doesn't answer, it is just left out; the user's own subscription keeps working. To add a config to **all** the users of an admin, use [Configs for My Users](My-account-and-admin-security-in-HiddifyManager.md#configs-for-my-users) in **My Account**; the users get those next to their own.

The built-in **User Configs** proxy does this, and it is on by default; leave its templates as they are.

### With templates: the user's extra params { #extra-params }

For jobs with no ready option, every user has an **Extra Params (JSON)** field under **Advanced**. Every key you write there is available in templates as:

```jinja
ctx.user.extra.<key name>
```

A user without that key gets an empty value, so a simple `if` applies the change only to users who have it. In templates that build all users at once (such as the server-side ones), loop over `ctx.users` and read `u.extra.<key name>`.

**Example: a routing rule from a key.** If a user's extra params say `{"outbound": "WARP"}`, this rule sends all their traffic to the outbound with that tag. Open the server's routing template in **Templates**, tick **Override**, and put the rule in the `rules` list, after the DNS rules and before the country rules and the last rule (rules are checked in order):

| Core | Template |
|---|---|
| Xray | `xray/server/base/route` |
| Hiddify core (sing-box) | `hiddify-core/server/base/route` |

=== "Xray"

    ```jinja
    {% for u in ctx.users if u.extra.outbound %}
    {"type": "field", "user": ["{{ u.uuid }}"], "outboundTag": "{{ u.extra.outbound }}"},
    {% endfor %}
    ```

=== "Hiddify core (sing-box)"

    ```jinja
    {% for u in ctx.users if u.extra.outbound %}
    {"auth_user": ["{{ u.uuid }}"], "outbound": "{{ u.extra.outbound }}"},
    {% endfor %}
    ```

The `outbound` value must be **exactly** the tag of one of the server's outbounds (case matters): for example `freedom` or `direct` (direct internet), `WARP` and `blackhole` (in sing-box: `block`). For a plain outbound, **Preferred Outbound** is easier; this way helps when you want another condition too.

### The `download` function { #download }

Templates fetch one or more addresses with `download` (what **Additional Config** and **Additional Configs** do behind the scenes):

```jinja
{% set configs = download("txt", "1h", "https://example.com/sub/" ~ ctx.user.uuid) %}
{% for conf in configs if conf %}
{{ conf }}
{% endfor %}
```

- **Type:** `txt`, `json` or `yaml`. For plain share links, the address must return plain text (one config per line).
- **Cache time:** such as `1h`, `30m` or `90s`; `0` fetches it again every time.
- You can give several addresses; the result is a list in the same order. An address that fails gives `None` and is skipped by `if conf`.
- The request carries the user's own app User-Agent, so the other server returns the format the user's app expects.

### If something doesn't work { #troubleshooting }

- On a proxy or base config page, press **Validate** to see a template or JSON error.
- In **Actions › Logs**, check the Xray or Hiddify core log.
- To bring a built-in template back, untick **Override**.

## Good to know

- Use the **Config Tester** (**Tools › Config Tester**) after a change: it connects through every config of a subscription and shows which ones work. See [Panel tools](How-to-use-the-panel-tools-in-HiddifyManager.md#config-tester).
- **Reset all to defaults** on the Proxies page, or **Reset to catalog default** on one proxy, undoes your changes when something goes wrong.

## Related articles

- [Panel tools (Config Tester, Scanner, SSH…)](/manager/configuration-and-advanced-settings/How-to-use-the-panel-tools-in-HiddifyManager/)
- [My account and admin security](/manager/configuration-and-advanced-settings/My-account-and-admin-security-in-HiddifyManager/)
- [Every part and setting of the panel](/manager/configuration-and-advanced-settings/How-to-configure-Hiddify-panel-properly/)
- [All panel settings, one by one](/manager/configuration-and-advanced-settings/Settings-reference/)

</div>
