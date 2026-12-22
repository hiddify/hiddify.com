---
title: Upgrade HiddifyManager from version 12 or older
description: What changes when you upgrade HiddifyManager from version 12 or older to version 14, what to prepare, the two ways to upgrade, and what to check afterwards.
weight: -30
---

<div dir="ltr" markdown="1">

# Upgrade from version 12 or older

Version 13 rebuilt large parts of HiddifyManager. Your users, domains and settings come along, but files on the server move to new places and your own changes to config files don't. This page tells you how to prepare and what to check.

If you already have version 13 or 14, you don't need this page: see [How to update](/manager/configuration-and-advanced-settings/How-to-update-Hiddify-panel/).

## Before you start { #before }

1. **Take a backup and download it** to your own computer: see [Backup and restore](/manager/configuration-and-advanced-settings/How-to-backup-and-restore-panel-on-Hiddify/). If your data center offers snapshots, take one too.
2. **Check the operating system.** You need Ubuntu **22.04 or newer** (24.04 or 26.04 recommended). See yours with:

    ```bash
    lsb_release -a
    ```

3. **Write down your own changes.** If you edited config files by hand, keep a copy: they are not carried over.
4. **Do you have several servers?** The main panel and all its nodes must be upgraded **together**.
5. Choose a quiet hour. Users are disconnected for a while.

## Which way should I choose? { #which-way }

| | A new server | On the same server |
|---|---|---|
| Good for | Ubuntu 20.04 or older, version 10 or older, or a server that must not stay offline | Ubuntu 22.04 or newer |
| If something goes wrong | The old server is still there | You need the snapshot or the backup |
| Extra work | Change the DNS records | None |

If you can, choose a **new server**: it is the safer way.

## Way 1: a new server { #new-server }

1. Install the latest version on the new server: see [the installation guide](/manager/installation-and-setup/guide/).
2. When **Quick setup** opens, click **Skip for now**.
3. Restore your backup and change the DNS records, as in [Backup and restore](/manager/configuration-and-advanced-settings/How-to-backup-and-restore-panel-on-Hiddify/).
4. Turn off the old server only when users connect to the new one.

## Way 2: on the same server { #same-server }

1. [Connect to the server over SSH](/manager/installation-and-setup/How-to-connect-to-server-via-SSH/).
2. Run the installer of the latest version:

    ```bash
    bash <(curl https://i.hiddify.com/release)
    ```

3. Wait until it finishes and don't close the window. The database is moved to a new place, so it takes longer than a normal update.
4. At the end, open the admin link that is shown. You can see it again with `hiddify admin`.

## What is different now { #changes }

**Domain modes.** The panel changes the old modes by itself:

| In version 12 | Now |
|---|---|
| Auto CDN IP | **CDN** with **Resolve IP** on |
| Fake | **Direct** with **Fake** TLS |
| Reality and the special Reality modes | **Direct** with **Reality** TLS |
| DNSTT | **Direct** with **DNS** |
| Old XTLS Direct | **Direct** |

**Files.** Everything important is now in `/opt/hiddify-manager/data`: the database, certificates, logs and backups. The old folders are moved to `/opt/hiddify-manager/old`.

**Your own scripts.** Scripts that call old paths, such as `/opt/hiddify-manager/install.sh` or `log/system`, stop working. Use the [`hiddify` commands](/manager/configuration-and-advanced-settings/How-to-connect-and-troubleshoot-via-SSH/#commands) instead.

**Your own configs.** Changes you made in config files are gone. Make them again in the [Proxy Editor](/manager/configuration-and-advanced-settings/How-to-use-the-Proxy-Editor-in-HiddifyManager/); there, an update doesn't delete them.

## Check after the upgrade { #check }

1. In SSH, `hiddify status` should show all services running.
2. In **Domains**, look at the mode and certificate of each domain: see [Domain certificates](/manager/configuration-and-advanced-settings/Domain-certificates-on-HiddifyManager/).
3. In **Users**, compare the number of users with before.
4. Connect with one user yourself.
5. If you have nodes, check each one in **Nodes**.
6. Ask users to update their subscription in their app.

## If something goes wrong { #troubleshooting }

- **The panel doesn't open:** run `hiddify status`, then look at the log with `hiddify` › **Log** › `0-install.log`.
- **A service is stopped:** run `hiddify install` once more. Your data stays.
- **The database didn't come along:** don't delete anything. Install on a new server and restore the backup.
- **You want to go back:** installing an old version over the new one doesn't work. Restore the snapshot, or install the old version on a clean server and restore the backup.

## Related articles

- [Backup and restore](/manager/configuration-and-advanced-settings/How-to-backup-and-restore-panel-on-Hiddify/)
- [Install a specific version](/manager/installation-and-setup/How-to-install-different-versions-of-Hiddify-Manager/)
- [Domain types and how to add them](/manager/domain-worker-cdn-and-tunneling/Domain-types-and-how-to-register-them/)
- [The Hiddify Manager menu over SSH](/manager/configuration-and-advanced-settings/How-to-connect-and-troubleshoot-via-SSH/)

</div>
