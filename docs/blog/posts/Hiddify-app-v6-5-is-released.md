---
draft: true
date: 2027-01-02
slug: hiddify-app-6-5
authors:
  - hiddify
categories:
  - App
tags:
  - Hiddify
  - Release
description: "Hiddify app 6.5 is out: what changes for you"
cover: /assets/blog/covers/Hiddify-app-v6-5-is-released-en.webp
---

# Hiddify app 6.5 is out

<!-- DRAFT made by tools/blog_draft.py from https://github.com/hiddify/hiddify-app/releases/tag/v6.5.0. Rewrite the summary in plain words, check every
     point against the release, then set draft: false. -->

!!! abstract "In 30 seconds"
    Hiddify app **6.5.0** was released on 02 January 2027. (One or two plain sentences: the
    biggest change and who it helps.)

<!-- more -->

## What changes for you

- Fakehost2 mask, retry MASQUE after a refused handshake
- Add Anonymous WARP free profile
- Udphop mode packetLocal, a new local port every few packets
- Share a profile or a proxy as share links
- Internal panel to share the connection with people
- Links stay good in every mode, a prompt for a taken port, SOCKS only after a warning
- A person's traffic is the same number in every mode
- Put the port of a searched address in the port field
- Stop the proxy engine when Windows ends the session
- Tidy the counts and filter chips of the keep top card
- Explain a server Psiphon can't reach, and resolve the scanner's names directly
- Let a phone sleep, and take less memory for long lists

## Should I update?

(Yes / who should wait, and anything to do before or after the update.)

Update from the store you installed it from (Google Play, App Store), or download the new version.

<div class="hi-cta-wrap"><a class="hi-cta" href="/app/How-to-install-Hiddify-app/">Download the Hiddify app</a></div>

??? note "Full release notes (for experts)"
    ## Downloads
    
    **Download based on your OS:**
    
    **بر اساس سیستم عامل خود دانلود کنید:**
    
    <!-- ASSETS:BEGIN -->
    <table>
    <thead><tr><th>OS</th><th>Download</th><th>Downloads</th><th>VirusTotal</th></tr></thead>
    <tbody>
    <tr>
      <td rowspan="3">Windows</td>
      <td><a href="https://github.com/hiddify/hiddify-app/releases/download/v6.5.0/Hiddify-Windows-Setup-x64.Msix"><img src="https://img.shields.io/badge/MSIX-x64-0078d7?logo=windows" alt="MSIX x64"></a></td>
      <td><a href="https://github.com/hiddify/hiddify-app/releases/download/v6.5.0/Hiddify-Windows-Setup-x64.Msix"><img src="https://img.shields.io/github/downloads/hiddify/hiddify-app/v6.5.0/Hiddify-Windows-Setup-x64.Msix?displayAssetName=false&label=%20&color=green&v=17988847244832" alt="downloads"></a></td>
      <td><a href="https://www.virustotal.com/gui/file/41186e8938e146bd3b139b8c842508df922e945583ed79682746e34266ac07e7/detection"><img src="https://img.shields.io/badge/%E2%9C%85%20Safe%3A%200%2F67-brightgreen" alt="VirusTotal"></a></td>
    </tr>
    <tr>
      <td><a href="https://github.com/hiddify/hiddify-app/releases/download/v6.5.0/Hiddify-Windows-Setup-x64.exe"><img src="https://img.shields.io/badge/Setup-x64-2d7d9a?logo=windows" alt="Setup x64"></a></td>
      <td><a href="https://github.com/hiddify/hiddify-app/releases/download/v6.5.0/Hiddify-Windows-Setup-x64.exe"><img src="https://img.shields.io/github/downloads/hiddify/hiddify-app/v6.5.0/Hiddify-Windows-Setup-x64.exe?displayAssetName=false&label=%20&color=green&v=17988847244832" alt="downloads"></a></td>
      <td><a href="https://www.virustotal.com/gui/file/ea0a8852a2397e9943c9c4604595aa0bad0d385e7e97c8de504d30d298e3775d/detection"><img src="https://img.shields.io/badge/%E2%9C%85%20Safe%3A%200%2F69-brightgreen" alt="VirusTotal"></a></td>
    </tr>
    <tr>
      <td><a href="https://github.com/hiddify/hiddify-app/releases/download/v6.5.0/Hiddify-Windows-Portable-x64.zip"><img src="https://img.shields.io/badge/Portable-x64-67b7d1?logo=windows" alt="Portable x64"></a></td>
      <td><a href="https://github.com/hiddify/hiddify-app/releases/download/v6.5.0/Hiddify-Windows-Portable-x64.zip"><img src="https://img.shields.io/github/downloads/hiddify/hiddify-app/v6.5.0/Hiddify-Windows-Portable-x64.zip?displayAssetName=false&label=%20&color=green&v=17988847244832" alt="downloads"></a></td>
      <td><a href="https://www.virustotal.com/gui/file/0efbd6470a9b68316db2d4309e49e357f767244f2c0d62ab1963409c4da4347b/detection"><img src="https://img.shields.io/badge/%E2%9C%85%20Safe%3A%200%2F67-brightgreen" alt="VirusTotal"></a></td>
    </tr>
    <tr>
      <td rowspan="4">Android</td>
      <td><a href="https://github.com/hiddify/hiddify-app/releases/download/v6.5.0/Hiddify-Android-universal.apk"><img src="https://img.shields.io/badge/APK-Universal-044d29?logo=android" alt="APK Universal"></a></td>
      <td><a href="https://github.com/hiddify/hiddify-app/releases/download/v6.5.0/Hiddify-Android-universal.apk"><img src="https://img.shields.io/github/downloads/hiddify/hiddify-app/v6.5.0/Hiddify-Android-universal.apk?displayAssetName=false&label=%20&color=green&v=17988847244832" alt="downloads"></a></td>
      <td><a href="https://www.virustotal.com/gui/file/8cad4b692e36a8e57ca97c0fc6369d8b14dff40171b01646a77ee78dac869df8/detection"><img src="https://img.shields.io/badge/%E2%9C%85%20Safe%3A%200%2F42-brightgreen" alt="VirusTotal"></a></td>
    </tr>
    <tr>
      <td><a href="https://github.com/hiddify/hiddify-app/releases/download/v6.5.0/Hiddify-Android-arm64.apk"><img src="https://img.shields.io/badge/APK-ARMv8-168039?logo=android" alt="APK ARMv8"></a></td>
      <td><a href="https://github.com/hiddify/hiddify-app/releases/download/v6.5.0/Hiddify-Android-arm64.apk"><img src="https://img.shields.io/github/downloads/hiddify/hiddify-app/v6.5.0/Hiddify-Android-arm64.apk?displayAssetName=false&label=%20&color=green&v=17988847244832" alt="downloads"></a></td>
      <td><a href="https://www.virustotal.com/gui/file/d0e8a4f9511f1b997d4e3c88206eda24ca61551f39368170545b7917f33d083c/detection"><img src="https://img.shields.io/badge/%E2%9C%85%20Safe%3A%200%2F66-brightgreen" alt="VirusTotal"></a></td>
    </tr>
    <tr>
      <td><a href="https://github.com/hiddify/hiddify-app/releases/download/v6.5.0/Hiddify-Android-arm7.apk"><img src="https://img.shields.io/badge/APK-ARMv7-45bf55?logo=android" alt="APK ARMv7"></a></td>
      <td><a href="https://github.com/hiddify/hiddify-app/releases/download/v6.5.0/Hiddify-Android-arm7.apk"><img src="https://img.shields.io/github/downloads/hiddify/hiddify-app/v6.5.0/Hiddify-Android-arm7.apk?displayAssetName=false&label=%20&color=green&v=17988847244832" alt="downloads"></a></td>
      <td><a href="https://www.virustotal.com/gui/file/96f2297cf6ed30500c32fb9bf1ba5f05d745186021ddee62e0850d655948dd50/detection"><img src="https://img.shields.io/badge/%E2%9C%85%20Safe%3A%200%2F67-brightgreen" alt="VirusTotal"></a></td>
    </tr>
    <tr>
      <td><a href="https://github.com/hiddify/hiddify-app/releases/download/v6.5.0/Hiddify-Android-x86_64.apk"><img src="https://img.shields.io/badge/APK-x64-96ed89?logo=android" alt="APK x64"></a></td>
      <td><a href="https://github.com/hiddify/hiddify-app/releases/download/v6.5.0/Hiddify-Android-x86_64.apk"><img src="https://img.shields.io/github/downloads/hiddify/hiddify-app/v6.5.0/Hiddify-Android-x86_64.apk?displayAssetName=false&label=%20&color=green&v=17988847244832" alt="downloads"></a></td>
      <td><a href="https://www.virustotal.com/gui/file/7c4e6aa6ae4fa5aa52269eabc91928d2cde2d36f5491165b1eb70176c6b12818/detection"><img src="https://img.shields.io/badge/%E2%9C%85%20Safe%3A%200%2F66-brightgreen" alt="VirusTotal"></a></td>
    </tr>
    <tr>
      <td>Linux &amp; macOS<br>auto installer</td>
      <td colspan="3" markdown=1>
    
    ```
    bash <(curl -fsSL https://github.com/hiddify/hiddify-app/releases/download/v6.5.0/install.sh)
    ```
    </td>
    </tr>
    <tr>
      <td rowspan="2">macOS (v13+)</td>
      <td><a href="https://github.com/hiddify/hiddify-app/releases/download/v6.5.0/Hiddify-MacOS.dmg"><img src="https://img.shields.io/badge/DMG-Universal-ea005e?logo=apple" alt="DMG Universal"></a></td>
      <td><a href="https://github.com/hiddify/hiddify-app/releases/download/v6.5.0/Hiddify-MacOS.dmg"><img src="https://img.shields.io/github/downloads/hiddify/hiddify-app/v6.5.0/Hiddify-MacOS.dmg?displayAssetName=false&label=%20&color=green&v=17988847244832" alt="downloads"></a></td>
      <td><a href="https://www.virustotal.com/gui/file/988029ba998065bd16a5368001c3095401f50df9cde72aba6032dbebffb56a4a/detection"><img src="https://img.shields.io/badge/%E2%9C%85%20Safe%3A%200%2F61-brightgreen" alt="VirusTotal"></a></td>
    </tr>
    <tr>
      <td><a href="https://github.com/hiddify/hiddify-app/releases/download/v6.5.0/Hiddify-MacOS-Installer.pkg"><img src="https://img.shields.io/badge/PKG-Universal-bc544b?logo=apple" alt="PKG Universal"></a></td>
      <td><a href="https://github.com/hiddify/hiddify-app/releases/download/v6.5.0/Hiddify-MacOS-Installer.pkg"><img src="https://img.shields.io/github/downloads/hiddify/hiddify-app/v6.5.0/Hiddify-MacOS-Installer.pkg?displayAssetName=false&label=%20&color=green&v=17988847244832" alt="downloads"></a></td>
      <td><a href="https://www.virustotal.com/gui/file/00be1d178db61694a28f9b10a14d746ead7cd0e52e2f828bdf5d5d15bdba1c01/detection"><img src="https://img.shields.io/badge/%E2%9C%85%20Safe%3A%200%2F56-brightgreen" alt="VirusTotal"></a></td>
    </tr>
    <tr>
      <td>iOS</td>
      <td><a href="https://github.com/hiddify/hiddify-app/releases/download/v6.5.0/Hiddify-iOS.ipa"><img src="https://img.shields.io/badge/IPA-iOS-0a84ff?logo=apple" alt="IPA iOS"></a></td>
      <td><a href="https://github.com/hiddify/hiddify-app/releases/download/v6.5.0/Hiddify-iOS.ipa"><img src="https://img.shields.io/github/downloads/hiddify/hiddify-app/v6.5.0/Hiddify-iOS.ipa?displayAssetName=false&label=%20&color=green&v=17988847244832" alt="downloads"></a></td>
      <td>-</td>
    </tr>
    <tr>
      <td rowspan="4">Linux x64</td>
      <td><a href="https://github.com/hiddify/hiddify-app/releases/download/v6.5.0/Hiddify-Linux-x64.AppImage"><img src="https://img.shields.io/badge/AppImage-x64-f84e29?logo=linux" alt="AppImage x64"></a></td>
      <td><a href="https://github.com/hiddify/hiddify-app/releases/download/v6.5.0/Hiddify-Linux-x64.AppImage"><img src="https://img.shields.io/github/downloads/hiddify/hiddify-app/v6.5.0/Hiddify-Linux-x64.AppImage?displayAssetName=false&label=%20&color=green&v=17988847244832" alt="downloads"></a></td>
      <td><a href="https://www.virustotal.com/gui/file/a95988acceddf8b4134e82e6fa068aa02de4e5323fb9e0a68f283d6080faabe0/detection"><img src="https://img.shields.io/badge/%E2%9C%85%20Safe%3A%200%2F65-brightgreen" alt="VirusTotal"></a></td>
    </tr>
    <tr>
      <td><a href="https://github.com/hiddify/hiddify-app/releases/download/v6.5.0/Hiddify-Linux-x64.AppImage.tar.gz"><img src="https://img.shields.io/badge/AppImage-x64%20%28tar.gz%29-f84e29?logo=linux" alt="AppImage x64 (tar.gz)"></a></td>
      <td><a href="https://github.com/hiddify/hiddify-app/releases/download/v6.5.0/Hiddify-Linux-x64.AppImage.tar.gz"><img src="https://img.shields.io/github/downloads/hiddify/hiddify-app/v6.5.0/Hiddify-Linux-x64.AppImage.tar.gz?displayAssetName=false&label=%20&color=green&v=17988847244832" alt="downloads"></a></td>
      <td><a href="https://www.virustotal.com/gui/file/d5e26b6ce112de0752d4479ffcb5bf407aec8231ef67e20b80d72687a1efa417/detection"><img src="https://img.shields.io/badge/%E2%9C%85%20Safe%3A%200%2F61-brightgreen" alt="VirusTotal"></a></td>
    </tr>
    <tr>
      <td><a href="https://github.com/hiddify/hiddify-app/releases/download/v6.5.0/Hiddify-Debian-x64.deb"><img src="https://img.shields.io/badge/DebPackage-x64-FF9966?logo=debian" alt="DebPackage x64"></a></td>
      <td><a href="https://github.com/hiddify/hiddify-app/releases/download/v6.5.0/Hiddify-Debian-x64.deb"><img src="https://img.shields.io/github/downloads/hiddify/hiddify-app/v6.5.0/Hiddify-Debian-x64.deb?displayAssetName=false&label=%20&color=green&v=17988847244832" alt="downloads"></a></td>
      <td><a href="https://www.virustotal.com/gui/file/35d4773dd636c2543f777374186fcd5d48d3e83f29c0d82a2bdcd172a6034b8d/detection"><img src="https://img.shields.io/badge/%E2%9C%85%20Safe%3A%200%2F62-brightgreen" alt="VirusTotal"></a></td>
    </tr>
    <tr>
      <td><a href="https://github.com/hiddify/hiddify-app/releases/download/v6.5.0/Hiddify-rpm-x64.rpm"><img src="https://img.shields.io/badge/RpmPackage-x64-F1B42F?logo=redhat" alt="RpmPackage x64"></a></td>
      <td><a href="https://github.com/hiddify/hiddify-app/releases/download/v6.5.0/Hiddify-rpm-x64.rpm"><img src="https://img.shields.io/github/downloads/hiddify/hiddify-app/v6.5.0/Hiddify-rpm-x64.rpm?displayAssetName=false&label=%20&color=green&v=17988847244832" alt="downloads"></a></td>
      <td><a href="https://www.virustotal.com/gui/file/f2bbd6139c109ec8bee12c1c03509c81a96a8f8e6f8d78abd1d0f6b90df5dc7f/detection"><img src="https://img.shields.io/badge/%E2%9C%85%20Safe%3A%200%2F59-brightgreen" alt="VirusTotal"></a></td>
    </tr>
    <tr>
      <td rowspan="4">Linux ARM64</td>
      <td><a href="https://github.com/hiddify/hiddify-app/releases/download/v6.5.0/Hiddify-Linux-arm64.AppImage"><img src="https://img.shields.io/badge/AppImage-ARM64-f84e29?logo=linux" alt="AppImage ARM64"></a></td>
      <td><a href="https://github.com/hiddify/hiddify-app/releases/download/v6.5.0/Hiddify-Linux-arm64.AppImage"><img src="https://img.shields.io/github/downloads/hiddify/hiddify-app/v6.5.0/Hiddify-Linux-arm64.AppImage?displayAssetName=false&label=%20&color=green&v=17988847244832" alt="downloads"></a></td>
      <td><a href="https://www.virustotal.com/gui/file/89e6110d4d6bb61e6dffd2795492d502a82470c6cec4b9dd8fd52fe87a856dd3/detection"><img src="https://img.shields.io/badge/%E2%9C%85%20Safe%3A%201%2F65-brightgreen" alt="VirusTotal"></a></td>
    </tr>
    <tr>
      <td><a href="https://github.com/hiddify/hiddify-app/releases/download/v6.5.0/Hiddify-Linux-arm64.AppImage.tar.gz"><img src="https://img.shields.io/badge/AppImage-ARM64%20%28tar.gz%29-f84e29?logo=linux" alt="AppImage ARM64 (tar.gz)"></a></td>
      <td><a href="https://github.com/hiddify/hiddify-app/releases/download/v6.5.0/Hiddify-Linux-arm64.AppImage.tar.gz"><img src="https://img.shields.io/github/downloads/hiddify/hiddify-app/v6.5.0/Hiddify-Linux-arm64.AppImage.tar.gz?displayAssetName=false&label=%20&color=green&v=17988847244832" alt="downloads"></a></td>
      <td><a href="https://www.virustotal.com/gui/file/de9402a6c4df93adf20aebc36407a03b9fb14b203388d23f1f07b5efcdcfd6b8/detection"><img src="https://img.shields.io/badge/%E2%9C%85%20Safe%3A%200%2F59-brightgreen" alt="VirusTotal"></a></td>
    </tr>
    <tr>
      <td><a href="https://github.com/hiddify/hiddify-app/releases/download/v6.5.0/Hiddify-Debian-arm64.deb"><img src="https://img.shields.io/badge/DebPackage-ARM64-FF9966?logo=debian" alt="DebPackage ARM64"></a></td>
      <td><a href="https://github.com/hiddify/hiddify-app/releases/download/v6.5.0/Hiddify-Debian-arm64.deb"><img src="https://img.shields.io/github/downloads/hiddify/hiddify-app/v6.5.0/Hiddify-Debian-arm64.deb?displayAssetName=false&label=%20&color=green&v=17988847244832" alt="downloads"></a></td>
      <td><a href="https://www.virustotal.com/gui/file/32f6280a1888c2c3108041475a6be3c76698d0f67275eaff72713c53c725bf89/detection"><img src="https://img.shields.io/badge/%E2%9C%85%20Safe%3A%200%2F60-brightgreen" alt="VirusTotal"></a></td>
    </tr>
    <tr>
      <td><a href="https://github.com/hiddify/hiddify-app/releases/download/v6.5.0/Hiddify-rpm-arm64.rpm"><img src="https://img.shields.io/badge/RpmPackage-ARM64-F1B42F?logo=redhat" alt="RpmPackage ARM64"></a></td>
      <td><a href="https://github.com/hiddify/hiddify-app/releases/download/v6.5.0/Hiddify-rpm-arm64.rpm"><img src="https://img.shields.io/github/downloads/hiddify/hiddify-app/v6.5.0/Hiddify-rpm-arm64.rpm?displayAssetName=false&label=%20&color=green&v=17988847244832" alt="downloads"></a></td>
      <td><a href="https://www.virustotal.com/gui/file/49aa111a0380f5033d8fc8bff9252188a8e5b74cd172f35925205995f4c14813/detection"><img src="https://img.shields.io/badge/%E2%9C%85%20Safe%3A%200%2F62-brightgreen" alt="VirusTotal"></a></td>
    </tr>
    </tbody>
    </table>
    <!-- ASSETS:END -->
    
    
    **List of all changes:** [ChangeLog](https://github.com/hiddify/hiddify-app/blob/main/HISTORY.md)

    Source: [hiddify/hiddify-app v6.5.0](https://github.com/hiddify/hiddify-app/releases/tag/v6.5.0)

## Related articles

- [Download the Hiddify app](/app/How-to-install-Hiddify-app/)
