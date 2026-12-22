---
title: How to update HiddifyManager
description: "Update the Hiddify Manager panel to the latest version, from the admin panel or over SSH."
weight: -90
---

<div dir="ltr" markdown="1">



# How to update HiddifyManager
There are 2 ways to update the panel. If you have **version 12 or older**, first read [Upgrade from version 12 or older](/manager/installation-and-setup/Upgrade-from-version-12-to-14-of-HiddifyManager/).

## Update through admin panel
In the panel sidebar, under **Settings**, click **Actions**. On the **Apply & Status** page, click **Update** in the **Update Hiddify** card.

<div align=center markdown=1>
  
![The Update Hiddify card on the Apply & Status page](/assets/manager/How-to-update-Hiddify-panel/en-update.webp)

</div>

This may take between 5 and 10 minutes. HiddifyManager downloads and installs the latest version, then applies it; the panel restarts at the end.



## Change the update mode

If you need to change the update mode, go to **Settings** in the sidebar and find **Package Update Mode** in the **Advanced Settings** card. Choose `Release` (stable, recommended) or `Beta` (newer, may have bugs) and then update. `Develop` is shown only on a panel that is already on it.


<div align=center markdown=1>

![Package Update Mode](/assets/manager/How-to-update-Hiddify-panel/en-update-mode.webp)

</div>

For example, set the update mode to `Beta` and save the settings.

Then open **Actions** in the sidebar and click **Update** in the **Update Hiddify** card. After about 5 minutes, the panel will be updated to the version you want.

## Automatic update settings in the panel

The panel can update itself every day, to the latest version of the channel you chose in **Package Update Mode**: on `Release` it gets stable versions only, on `Beta` it gets beta versions too. This is on by default. Its setting is **Auto Update** in the **General Settings** card of the **Settings** page.


<div align=center markdown=1>
  
![Auto Update](/assets/manager/How-to-update-Hiddify-panel/en-auto-update.webp)

</div>

When **Auto Update** is on, the panel checks for a new update every day at 3:00 AM and, if there is one, updates itself automatically.

## Update via SSH

Connect via [SSH to the server](/manager/installation-and-setup/How-to-connect-to-server-via-SSH/) and run `hiddify` to open the HiddifyManager menu. Choose `update` and then one of the 3 modes:

<div align=center markdown=1>

![The Update menu in the HiddifyManager SSH menu](/assets/manager/How-to-update-Hiddify-panel/ssh-update-menu.webp)

</div>

* `default`: updates to the channel set in the panel (**Package Update Mode** in Settings > Advanced Settings).
* `release`: updates to the latest stable version. This is the suggested option.
* `beta`: updates to the latest pre-release version. It may have bugs.

## Related articles

- [Backup and restore](/manager/configuration-and-advanced-settings/How-to-backup-and-restore-panel-on-Hiddify/)
- [Reset to default settings](/manager/configuration-and-advanced-settings/How-to-Reset-Hiddify-panel-to-default/)
- [SSH proxy](/manager/configuration-and-advanced-settings/SSH-proxy-setting-on-Hiddify-panel/)
- [Every part and setting of the panel](/manager/configuration-and-advanced-settings/How-to-configure-Hiddify-panel-properly/)

</div>
