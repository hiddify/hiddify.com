---
title: Hiddify Core on OpenWrt
product: core
checked: "6.4.0"
---

# Hiddify Core on OpenWrt

This page shows how to install **Hiddify Core** on an OpenWrt router, give it your connection link, and send the traffic of your whole home network through it. Hiddify Core (`hiddify-core`, also called HiddifyCli) is the engine of the Hiddify app, without the app: see [Hiddify Core](../core/index.md).

!!! note "Checked with Hiddify Core {{ checked }}"
    The current stable version of Hiddify Core is **{{ core_version }}**. You need OpenWrt **23.05 or newer**. OpenWrt **25.12 and newer** use the `apk` package manager; **24.10 and older** use `opkg`. Not sure which one your router has? Run `apk --version`: if it says "not found", your router uses `opkg`. Older guides told you to download `hiddify-cli-linux-…tar.gz` and write a service by hand: that is not needed any more, and those files no longer exist.

## Before you start

- **Free space on the router:** Hiddify Core takes about **135 MB** once installed, so have about **150 MB** free. Check it on the router:

    ```bash
    df -h /overlay
    ```

    Many small routers have only 16 to 128 MB of flash. If yours has less free space, add a USB drive as extra storage ([extroot](https://openwrt.org/docs/guide-user/additional-software/extroot_configuration)) first, or use a router or mini PC with more storage.

- **SSH access** to the router (`ssh root@192.168.1.1`, or the address of your router).
- **A connection link:** a subscription link or config links, for example from your Hiddify panel.

## Step 1: install

The installer finds your router's processor, downloads the ready package of the latest Hiddify Core release, installs it and starts the service. It needs `bash` and `curl`, which OpenWrt does not have by default.

1. Install `bash` and `curl`.

    On OpenWrt 25.12 and newer (`apk`):

    ```bash
    apk update && apk add bash curl
    ```

    On OpenWrt 24.10 and older (`opkg`):

    ```bash
    opkg update && opkg install bash curl
    ```

2. Run the installer:

    ```bash
    bash <(curl -fsSL https://raw.githubusercontent.com/hiddify/hiddify-core/main/installer.sh)
    ```

When it finishes, it prints `Installation successful!` and the places of the config and the service.

??? info "Install the package by hand instead"
    Each [Hiddify Core release](https://github.com/hiddify/hiddify-core/releases/latest) has a package for every OpenWrt processor type: `.apk` files for OpenWrt 25.12 and newer, `.ipk` files for OpenWrt 24.10 and older.

    1. Find your router's package architecture: `apk --print-arch` (or, on OpenWrt 24.10 and older, `opkg print-architecture`, the last line). For example `mipsel_24kc`, `aarch64_cortex-a53` or `x86_64`.
    2. Download the file with that name from the release, for example `hiddify-core-{{ core_version }}-r0_mipsel_24kc.apk` or `hiddify-core_{{ core_version }}_mipsel_24kc.ipk`, and copy it to `/tmp` on the router.
    3. Install it: `apk add --allow-untrusted /tmp/hiddify-core-*.apk` (or `opkg install /tmp/hiddify-core_*.ipk`).
    4. Start it: `/etc/init.d/hiddify-core enable && /etc/init.d/hiddify-core restart`.

## Step 2: give it your connection link

Hiddify Core's `run` command reads your links and builds the rest of the configuration by itself. It reads subscription links, single config links (`vless://`, `vmess://` …), and sing-box, Clash and Xray configs: see [what `run` can read](../core/index.md#run-or-srun).

1. Put your subscription link (or your config links, one per line) in a file:

    ```bash
    echo 'https://example.com/your-subscription-link' > /etc/hiddify-core/links.txt
    ```

2. Tell the service to use this file, and restart it:

    ```bash
    uci set hiddify-core.main.conffile='/etc/hiddify-core/links.txt'
    uci commit hiddify-core
    /etc/init.d/hiddify-core restart
    ```

Hiddify Core tests the servers of your link and uses the fastest one. If that server stops working, it moves to a working one at its next periodic test, which can take up to about 10 minutes. To make it test again at once, restart the service.

## No link? Use free WARP { #free-warp }

Hiddify Core can register a free [Cloudflare WARP](../core/features/protocols/warp.md) account by itself. This file turns on fake packets and the search for an address that answers on your network:

```bash
cat > /etc/hiddify-core/warp.json <<'EOF'
{
  "endpoints": [
    { "type": "warp", "tag": "WARP",
      "noise": { "fake_packet": { "enabled": true, "mode": "quic", "count": "2-4", "delay": "10-30" } },
      "scanner": { "enabled": true } }
  ]
}
EOF
uci set hiddify-core.main.conffile='/etc/hiddify-core/warp.json'
uci commit hiddify-core
/etc/init.d/hiddify-core restart
```

!!! tip "Your own WARP link, or Psiphon"
    You are not limited to this file. `links.txt` of [step 2](#step-2-give-it-your-connection-link) also reads `warp://` and `psiphon://` links. For example, put one of these in it:

    ```text
    warp://auto#WARP
    ```

    ```text
    psiphon://auto#Psiphon
    ```

    How to write your own `warp://` link: [WARP in the Hiddify app](How-to-use-WARP-on-Hiddify-App.md). Psiphon carries TCP only, not UDP.

### WARP in WARP { #warp-in-warp }

Two tunnels, one inside the other:

```bash
cat > /etc/hiddify-core/warp2.json <<'EOF'
{
  "endpoints": [
    { "type": "warp", "tag": "WARP 1 §hide§", "unique_identifier": "w1",
      "noise": { "fake_packet": { "enabled": true, "mode": "quic", "count": "2-4", "delay": "10-30" } },
      "scanner": { "enabled": true } },
    { "type": "warp", "tag": "WARP in WARP", "unique_identifier": "w2", "detour": "WARP 1 §hide§" }
  ]
}
EOF
uci set hiddify-core.main.conffile='/etc/hiddify-core/warp2.json'
uci commit hiddify-core
/etc/init.d/hiddify-core restart
```

!!! warning "Keep `§hide§` in the name of the first WARP"
    Without it, Hiddify Core can pick between the two WARPs, and it picks the faster one. That is usually the first layer alone, so you would have one layer while you think you have two. `§hide§` takes the first layer out of the choice. Write it the same way in `tag` and in `detour`.

## Step 3: check that it works

- The service state. `running` means the service is on; only the IP check below shows that you are connected:

    ```bash
    /etc/init.d/hiddify-core status
    ```

- The service log:

    ```bash
    logread -e hiddify-core
    ```

- On a phone or computer connected to the router, open a site that shows your IP address. It should show the IP of your proxy server, not your own.

!!! note "When the service is stopped"
    Stopping the service does not cut the internet of your home: devices go on with your own IP, without the proxy. After a reboot of the router, the service starts and connects by itself.

!!! note "Sites of your own country"
    In router mode all traffic goes through the proxy, local sites too. If a site, such as your bank, does not open, use mobile data for it.

## Router mode and proxy mode

The service has two modes, set in `/etc/config/hiddify-core` (`option mode`):

- `router` (the default): every device behind the router goes through Hiddify Core, for TCP, UDP and ping, with nothing to set up on the devices. Connections from outside still reach the router and its port forwards. See [Free internet for every device behind the router](How-to-Enable-Free-Internet-Access-for-Clients-Behind-an-OpenWrt-Router-Using-HiddifyCli.md).
- `proxy`: only a local HTTP and SOCKS5 proxy runs on the router itself, at `127.0.0.1:12334`.

To change the mode:

```bash
uci set hiddify-core.main.mode='proxy'
uci commit hiddify-core
/etc/init.d/hiddify-core restart
```

## Manage the service

| You want to | Command |
|---|---|
| Stop or start it | `/etc/init.d/hiddify-core stop` / `start` |
| Restart it after a change | `/etc/init.d/hiddify-core restart` |
| Turn it off at boot | `/etc/init.d/hiddify-core disable` |
| See the log | `logread -e hiddify-core` |
| Update to the newest version | run the installer of step 1 again |
| Remove it | `apk del hiddify-core` (or `opkg remove hiddify-core`) |

The package keeps its settings when you upgrade OpenWrt itself (sysupgrade). Every option of Hiddify Core is explained in [Hiddify Core](../core/index.md) and the [command-line reference](../core/cli.md).

## MikroTik routers { #mikrotik }

There is no official Hiddify Core package for RouterOS, the system of MikroTik routers. OpenWrt can replace RouterOS on many models, for example RB5009, hEX (RB750Gr3) and hAP ac³. After that, the steps of this page are the same. Before you start:

- Find your model and its install steps in [OpenWrt's MikroTik guide](https://openwrt.org/toh/mikrotik/common).
- Check its storage: RB5009 has 1 GB, but many models have only 16 MB and need a USB drive.
- Back up your settings and export your license. Installing OpenWrt erases the settings; MikroTik's Netinstall tool can bring RouterOS back.

## Related articles

- [Free internet for every device behind an OpenWrt router](How-to-Enable-Free-Internet-Access-for-Clients-Behind-an-OpenWrt-Router-Using-HiddifyCli.md)
- [Hiddify Core](../core/index.md) and its [command-line reference](../core/cli.md)
- [Router mode on Linux](Router-mode-on-Linux.md): the same idea on a Linux gateway, with the Hiddify app

