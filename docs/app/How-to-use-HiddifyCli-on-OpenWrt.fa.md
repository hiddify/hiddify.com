---
title: هستهٔ هیدیفای روی OpenWrt
product: core
checked: "6.4.0"
---

# هستهٔ هیدیفای روی OpenWrt

این صفحه نشان می‌دهد چطور **هستهٔ هیدیفای** را روی روتر OpenWrt نصب کنید، لینک اتصالتان را به آن بدهید و ترافیک کل شبکهٔ خانه را از آن عبور دهید. هستهٔ هیدیفای (`hiddify-core` که به آن HiddifyCli هم می‌گویند) همان موتور اپ هیدیفای است، بدون خود اپ: [هستهٔ هیدیفای](../core/index.md) را ببینید.

!!! note "بررسی‌شده با هستهٔ هیدیفای {{ checked }}"
    نسخهٔ پایدار فعلی هستهٔ هیدیفای **{{ core_version }}** است. OpenWrt باید **نسخهٔ 23.05 یا جدیدتر** باشد. OpenWrt **نسخهٔ 25.12 و جدیدتر** از مدیر بستهٔ `apk` استفاده می‌کند و **نسخهٔ 24.10 و قدیمی‌تر** از `opkg`. نمی‌دانید روتر شما کدام را دارد؟ دستور `apk --version` را بزنید: اگر نوشت «not found»، روتر شما `opkg` دارد. راهنماهای قدیمی می‌گفتند فایل `hiddify-cli-linux-…tar.gz` را دانلود کنید و سرویس را دستی بنویسید؛ این کار دیگر لازم نیست و آن فایل‌ها هم دیگر وجود ندارند.

## پیش از شروع

- **فضای خالی روی روتر:** هستهٔ هیدیفای بعد از نصب حدود **۱۳۵ مگابایت** جا می‌گیرد، پس حدود **۱۵۰ مگابایت** فضای خالی داشته باشید. روی روتر بررسی کنید:

    ```bash
    df -h /overlay
    ```

    خیلی از روترهای کوچک فقط ۱۶ تا ۱۲۸ مگابایت حافظه دارند. اگر فضای خالی روتر شما کمتر است، اول یک فلش USB را به‌عنوان فضای اضافه وصل کنید ([extroot](https://openwrt.org/docs/guide-user/additional-software/extroot_configuration))، یا از روتر یا مینی‌پی‌سی با حافظهٔ بیشتر استفاده کنید.

- **دسترسی SSH** به روتر (`ssh root@192.168.1.1` یا آدرس روتر خودتان).
- **یک لینک اتصال:** لینک سابسکریپشن یا لینک کانفیگ، مثلاً از پنل هیدیفای.

## قدم ۱: نصب

نصب‌کننده پردازندهٔ روتر را تشخیص می‌دهد، بستهٔ آمادهٔ آخرین نسخهٔ هستهٔ هیدیفای را دانلود و نصب می‌کند و سرویسش را راه می‌اندازد. نصب‌کننده به `bash` و `curl` نیاز دارد که OpenWrt به‌طور پیش‌فرض ندارد.

1. `bash` و `curl` را نصب کنید.

    در OpenWrt 25.12 و جدیدتر (`apk`):

    ```bash
    apk update && apk add bash curl
    ```

    در OpenWrt 24.10 و قدیمی‌تر (`opkg`):

    ```bash
    opkg update && opkg install bash curl
    ```

2. نصب‌کننده را اجرا کنید:

    ```bash
    bash <(curl -fsSL https://raw.githubusercontent.com/hiddify/hiddify-core/main/installer.sh)
    ```

وقتی کارش تمام شد، `Installation successful!` و محل فایل تنظیمات و سرویس را نشان می‌دهد.

??? info "نصب دستی بسته"
    هر [نسخهٔ هستهٔ هیدیفای](https://github.com/hiddify/hiddify-core/releases/latest) برای همهٔ انواع پردازندهٔ OpenWrt بسته دارد: فایل‌های `.apk` برای OpenWrt 25.12 و جدیدتر و فایل‌های `.ipk` برای OpenWrt 24.10 و قدیمی‌تر.

    1. معماری بستهٔ روترتان را پیدا کنید: `apk --print-arch` (یا در OpenWrt 24.10 و قدیمی‌تر، خط آخر `opkg print-architecture`). مثلاً `mipsel_24kc`، `aarch64_cortex-a53` یا `x86_64`.
    2. فایل با همان اسم را از صفحهٔ نسخه دانلود کنید، مثلاً `hiddify-core-{{ core_version }}-r0_mipsel_24kc.apk` یا `hiddify-core_{{ core_version }}_mipsel_24kc.ipk`، و در پوشهٔ `/tmp` روتر کپی کنید.
    3. نصبش کنید: `apk add --allow-untrusted /tmp/hiddify-core-*.apk` (یا `opkg install /tmp/hiddify-core_*.ipk`).
    4. راهش بیندازید: `/etc/init.d/hiddify-core enable && /etc/init.d/hiddify-core restart`.

## قدم ۲: دادن لینک اتصال

دستور `run` هستهٔ هیدیفای لینک‌های شما را می‌خواند و بقیهٔ تنظیمات را خودش می‌سازد. لینک سابسکریپشن، لینک کانفیگ تکی (`vless://`، `vmess://` و …) و کانفیگ‌های sing-box، Clash و Xray را می‌خواند: [چه چیزهایی را `run` می‌خواند](../core/index.md#run-or-srun) را ببینید.

1. لینک سابسکریپشن خود (یا لینک‌های کانفیگ، هر کدام در یک خط) را در یک فایل بگذارید:

    ```bash
    echo 'https://example.com/your-subscription-link' > /etc/hiddify-core/links.txt
    ```

2. به سرویس بگویید از این فایل استفاده کند و آن را دوباره راه بیندازید:

    ```bash
    uci set hiddify-core.main.conffile='/etc/hiddify-core/links.txt'
    uci commit hiddify-core
    /etc/init.d/hiddify-core restart
    ```

هستهٔ هیدیفای سرورهای لینک را امتحان می‌کند و سریع‌ترین را برمی‌دارد. اگر آن سرور از کار بیفتد، در آزمایش دوره‌ای بعدی سراغ یک سرور سالم می‌رود که ممکن است تا حدود ۱۰ دقیقه طول بکشد. برای اینکه همان لحظه دوباره امتحان کند، سرویس را ری‌استارت کنید.

## لینک ندارید؟ وارپ رایگان { #free-warp }

هستهٔ هیدیفای خودش یک حساب رایگان [وارپ کلادفلر](../core/features/protocols/warp.md) می‌سازد. این فایل، بسته‌های فریب و پیدا کردن آدرسی را که روی شبکهٔ شما جواب می‌دهد روشن می‌کند:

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

!!! tip "لینک وارپ خودتان، یا سایفون"
    مجبور نیستید از همین فایل استفاده کنید. فایل `links.txt` در قدم ۲ لینک‌های `warp://` و `psiphon://` را هم می‌خواند. مثلاً یکی از این‌ها را در آن بگذارید:

    ```text
    warp://auto#WARP
    ```

    ```text
    psiphon://auto#Psiphon
    ```

    روش ساختن لینک `warp://`: [وارپ در اپ هیدیفای](How-to-use-WARP-on-Hiddify-App.md). سایفون فقط TCP را رد می‌کند، نه UDP.

### وارپ در وارپ { #warp-in-warp }

دو تونل، یکی داخل دیگری:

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

!!! warning "`§hide§` را در اسم وارپ اول نگه دارید"
    بدون آن، هستهٔ هیدیفای می‌تواند بین دو وارپ انتخاب کند و سریع‌تر را برمی‌دارد. سریع‌تر معمولاً همان لایهٔ اول به‌تنهایی است؛ یعنی فکر می‌کنید دو لایه دارید ولی یکی است. `§hide§` لایهٔ اول را از انتخاب کنار می‌گذارد. آن را در `tag` و `detour` یکسان بنویسید.

## قدم ۳: بررسی کار

- وضعیت سرویس. `running` یعنی سرویس روشن است؛ وصل بودن را فقط بررسی آی‌پی (پایین‌تر) نشان می‌دهد:

    ```bash
    /etc/init.d/hiddify-core status
    ```

- لاگ سرویس:

    ```bash
    logread -e hiddify-core
    ```

- روی گوشی یا کامپیوتری که به روتر وصل است، سایتی را باز کنید که آی‌پی شما را نشان می‌دهد. باید آی‌پی سرور پروکسی را نشان دهد، نه آی‌پی خودتان را.

!!! note "وقتی سرویس خاموش است"
    خاموش کردن سرویس اینترنت خانه را قطع نمی‌کند: دستگاه‌ها با آی‌پی خودتان و بدون پروکسی ادامه می‌دهند. بعد از ری‌استارت روتر، سرویس خودش روشن و وصل می‌شود.

!!! note "سایت‌های ایرانی"
    در حالت روتر همهٔ ترافیک، سایت‌های ایرانی هم، از پروکسی می‌گذرد. اگر سایتی مثل سایت بانک باز نشد، برای آن از دیتای گوشی استفاده کنید.

## حالت روتر و حالت پروکسی { #router-mode-and-proxy-mode }

سرویس دو حالت دارد که در `/etc/config/hiddify-core` (`option mode`) تعیین می‌شود:

- `router` (پیش‌فرض): همهٔ دستگاه‌های پشت روتر، برای TCP، UDP و پینگ، از هستهٔ هیدیفای عبور می‌کنند و روی خود دستگاه‌ها لازم نیست چیزی تنظیم کنید. اتصال‌هایی که از بیرون می‌آیند هنوز به روتر و پورت‌فورواردهایش می‌رسند. [اینترنت آزاد برای همهٔ دستگاه‌های پشت روتر](How-to-Enable-Free-Internet-Access-for-Clients-Behind-an-OpenWrt-Router-Using-HiddifyCli.md) را ببینید.
- `proxy`: فقط یک پروکسی محلی HTTP و SOCKS5 روی خود روتر اجرا می‌شود، روی `127.0.0.1:12334`.

برای عوض کردن حالت:

```bash
uci set hiddify-core.main.mode='proxy'
uci commit hiddify-core
/etc/init.d/hiddify-core restart
```

## مدیریت سرویس

| می‌خواهید | دستور |
|---|---|
| متوقف یا روشنش کنید | `/etc/init.d/hiddify-core stop` / `start` |
| بعد از تغییر دوباره راهش بیندازید | `/etc/init.d/hiddify-core restart` |
| موقع روشن شدن روتر اجرا نشود | `/etc/init.d/hiddify-core disable` |
| لاگ را ببینید | `logread -e hiddify-core` |
| به جدیدترین نسخه به‌روزش کنید | نصب‌کنندهٔ قدم ۱ را دوباره اجرا کنید |
| حذفش کنید | `apk del hiddify-core` (یا `opkg remove hiddify-core`) |

وقتی خود OpenWrt را به‌روز می‌کنید (sysupgrade)، تنظیمات این بسته حفظ می‌شود. همهٔ گزینه‌های هستهٔ هیدیفای در [هستهٔ هیدیفای](../core/index.md) و [راهنمای خط فرمان](../core/cli.md) توضیح داده شده‌اند.

## روترهای میکروتیک { #mikrotik }

هستهٔ هیدیفای برای RouterOS، سیستم‌عامل روترهای میکروتیک، بستهٔ رسمی ندارد. ولی روی خیلی از مدل‌ها، مثلاً RB5009، hEX (RB750Gr3) و hAP ac³، می‌شود به‌جای RouterOS خود OpenWrt را نصب کرد. بعد از آن، قدم‌های همین صفحه یکسان است. پیش از شروع:

- مدل خود و روش نصبش را در [راهنمای میکروتیک OpenWrt](https://openwrt.org/toh/mikrotik/common) پیدا کنید.
- حافظه‌اش را ببینید: RB5009 یک گیگابایت دارد، ولی خیلی از مدل‌ها فقط ۱۶ مگابایت دارند و فلش USB لازم می‌شود.
- از تنظیمات پشتیبان بگیرید و لایسنس را export کنید. نصب OpenWrt تنظیمات را پاک می‌کند؛ با ابزار Netinstall خود میکروتیک می‌شود به RouterOS برگشت.

## مقاله‌های مرتبط

- [اینترنت آزاد برای همهٔ دستگاه‌های پشت روتر OpenWrt](How-to-Enable-Free-Internet-Access-for-Clients-Behind-an-OpenWrt-Router-Using-HiddifyCli.md)
- [هستهٔ هیدیفای](../core/index.md) و [راهنمای دستورهای آن](../core/cli.md)
- [حالت روتر در لینوکس](Router-mode-on-Linux.md): همین کار روی یک گیت‌وی لینوکسی، با اپ هیدیفای

