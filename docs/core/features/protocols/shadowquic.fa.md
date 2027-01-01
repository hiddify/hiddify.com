# ShadowQUIC

[همهٔ قابلیت‌های هیدیفای](../index.md){ .hi-back }

ShadowQUIC یک پروتکل پروکسی روی QUIC از [پروژهٔ shadowquic](https://github.com/spongebob888/shadowquic) است.
دست‌دادن آن JLS است: یک دست‌دادن TLS 1.3 که شبیه دست‌دادن با یک سایت واقعی است و کلاینت در آن ثابت
می‌کند نام کاربری و رمز را می‌داند. در کانفیگ، خروجی `"type": "shadowquic"` است و ورودی با همین نوع برای اجرای سرور.
کلاینت با سرور مرجع `shadowquic` و با listener ‏`shadowquic` در mihomo کار می‌کند.

## چرا از آن استفاده کنیم

- سرور یا فروشندهٔ شما یک لینک `sq://` می‌دهد.
- یک پروتکل QUIC می‌خواهید که گواهی برای خریدن، کپی کردن یا پین کردن ندارد: سرور گواهی خودش را لازم
  ندارد.
- فیلتری که سرورها را می‌کاود یک سایت واقعی می‌بیند: کلاینتی که کاربر نیست به سایتی که سرور تقلید
  می‌کند فرستاده می‌شود.
- سرور خودتان را دارید و برایش دامنه و گواهی نمی‌خواهید: ورودی هر سایتی را که روی HTTP/3 جواب دهد
  تقلید می‌کند.

## چطور از فیلتر رد می‌شود

روی سیم یک اتصال QUIC با TLS 1.3 و SNI ‏`server_name` است، سایتی که سرور تقلید می‌کند (JLS upstream
آن). کلاینت اثباتی از رمز را در مقدارهای تصادفی دست‌دادن TLS پنهان می‌کند. سروری که اثبات را پیدا
کند مثل سرور ShadowQUIC جواب می‌دهد؛ اگر پیدا نکند کل اتصال را به سایت واقعی می‌فرستد، پس کاونده
گواهی و صفحه‌های همان سایت را می‌گیرد.

محدودیت‌ها:

- شبکه‌ای که همهٔ QUIC یا همهٔ UDP را ببندد یا کند کند، این را هم می‌بندد.
- وقتی نشانی IP سرور بسته است کمکی نمی‌کند.
- دست‌دادن QUIC کلاینت از کتابخانهٔ QUIC زبان Go ‏(jls-quic-go) است، نه از یک مرورگر.
- سایتی که تقلید می‌شود باید روی QUIC ‏(HTTP/3) جواب دهد تا کاونده آن را ببیند.

## چطور کار می‌کند

- کلاینت یک اتصال QUIC با JLS باز می‌کند. نام کاربری یا رمز نادرست گزارش نمی‌شود: سرور کلاینت را
  کاونده می‌داند و به سایت تقلیدشده می‌فرستد.
- هر اتصال TCP یک stream ‏QUIC است که با یک فرمان و مقصد، در قالب نشانی SOCKS، شروع می‌شود.
- هر نشست UDP یک stream کنترلی باز می‌کند که هر مقصد را به یک شناسهٔ ۱۶ بیتی نگاشت می‌کند. بسته‌ها
  به شکل datagram ‏QUIC می‌روند، یا با `udp_over_stream` در streamهای QUIC، که بستهٔ گم‌شده را از دست
  نمی‌دهند ولی بسته‌های پشت آن را دیر می‌کنند.
- `congestion_control` سرعت فرستادن کلاینت را تعیین می‌کند: `bbr` (پیش‌فرض)، `cubic` یا `new_reno`.
- وقتی شبکه عوض می‌شود، اتصال QUIC بسته می‌شود و اتصال بعدی یک اتصال تازه باز می‌کند.
- ورودی هنگام شروع یک گواهی تصادفی می‌سازد: هیچ کلاینتی آن را بررسی نمی‌کند و دست‌دادن JLS هر دو
  طرف را احراز می‌کند. کلاینتی که رمز یک کاربر را ثابت نکند هرگز به پروکسی نمی‌رسد؛ بسته‌هایش به
  `jls_upstream` می‌روند.
- در حالت datagram هر بستهٔ UDP باید در یک بستهٔ QUIC جا شود و ShadowQUIC تکه‌تکه نمی‌کند: بستهٔ UDP
  بزرگ‌تر از حدود ۱۲۰۰ بایت دور ریخته می‌شود. ‏`udp_over_stream` هر اندازه‌ای را می‌برد.

## پیکربندی

برچسب ساخت `with_shadowquic` لازم است، که ساخت‌های اپ هیدیفای دارند و Makefile ‏sing-box ندارد. بدون
آن، کانفیگی با `"type": "shadowquic"` با خطای "ShadowQUIC is not included in this build, rebuild
with -tags with_shadowquic" شکست می‌خورد.

```json
{
  "type": "shadowquic",
  "tag": "shadowquic-out",
  "server": "203.0.113.10",
  "server_port": 443,
  "username": "<username>",
  "password": "<password>",
  "server_name": "www.example.com",
  "alpn": ["h3"]
}
```

سرور:

```json
{
  "type": "shadowquic",
  "tag": "shadowquic-in",
  "listen": "::",
  "listen_port": 443,
  "users": [{ "username": "alice", "password": "<password>" }],
  "jls_upstream": { "address": "www.example.com:443" }
}
```

### فیلدهای خروجی

| فیلد | نوع | پیش‌فرض | معنی |
|---|---|---|---|
| `server` | string | لازم | نشانی IP یا دامنهٔ سرور. |
| `server_port` | number | لازم | درگاه UDP سرور. |
| `username` | string | لازم | نام کاربری JLS. |
| `password` | string | لازم | رمز JLS. |
| `server_name` | string | خود سرور | SNI دست‌دادن: میزبان JLS upstream سرور، سایتی که تقلید می‌کند. |
| `alpn` | list | ندارد | ALPN ‏TLS، همان که سرور انتظار دارد (معمولاً `h3`). |
| `congestion_control` | string | `bbr` | `bbr`، `cubic` یا `new_reno`. هر مقدار دیگر جلوی بارگذاری کانفیگ را می‌گیرد. |
| `udp_over_stream` | bool | `false` | UDP در streamهای QUIC به‌جای datagramهای QUIC. |
| `zero_rtt_handshake` | bool | `false` | ادامهٔ نشست TLS اتصال قبلی. پیش از پایان handshake داده‌ای فرستاده نمی‌شود، پس هنوز رفت‌وبرگشتی کم نمی‌کند. |
| `network` | string | هر دو | `tcp`، `udp` یا خالی برای هر دو. |
| فیلدهای dialer | | | فیلدهای معمول dialer خروجی، مثل `detour` و `bind_interface`. |

بلوک `tls` و گزینه‌های QUIC ‏TUIC و Hysteria2 اثری ندارند: دست‌دادن JLS است، نه TLS ‏sing-box.

### فیلدهای ورودی

فیلدهای معمول listen، و:

| فیلد | نوع | پیش‌فرض | معنی |
|---|---|---|---|
| `users` | list | لازم | کاربران، هر کدام با `username` و `password`. نام کاربری همان کاربر در لاگ‌ها و قاعدهٔ `auth_user` است. |
| `jls_upstream.address` | string | لازم | `host:port` سایتی که سرور تقلید می‌کند. باید روی QUIC ‏(HTTP/3) جواب دهد. |
| `jls_upstream.server_name` | string | میزبان `address` | SNI که کلاینت‌ها نشان می‌دهند، همان `server_name` آن‌ها. وقتی `address` نشانی IP است لازم است. |
| `jls_upstream.detour` | string | مستقیم | خروجی‌ای که کلاینت‌های فرستاده‌شده از آن به سایت می‌روند. |
| `alpn` | list | `h3` | ALPN ‏TLS. |
| `congestion_control` | string | `bbr` | `bbr`، `cubic` یا `new_reno`. |
| `zero_rtt_handshake` | bool | `false` | پذیرفتن 0-RTT از کلاینت‌هایی که نشست را ادامه می‌دهند. |
| `idle_timeout` | duration | `30s` | اتصال بی‌کار پس از این مدت بسته می‌شود. |

### لینک‌های `sq://`

قالب لینکی که نویسندهٔ ShadowQUIC تأیید کرده است
([گفت‌وگوی #160](https://github.com/spongebob888/shadowquic/discussions/160)). ‏`shadowquic://` هم
همین‌طور خوانده می‌شود.

```text
sq://<username>:<password>@<server>:<port>?sni=<name>&udp_mode=stream&zero_rtt=true&alpn=h3#<name>
```

| لینک | فیلد خروجی |
|---|---|
| نام کاربری، رمز | `username`، `password` |
| میزبان، درگاه | `server`، `server_port` (اگر نباشد 443) |
| `sni` | `server_name` |
| `udp_mode` | `udp_over_stream`: ‏`stream` (پیش‌فرض) یا `datagram` |
| `zero_rtt` | `zero_rtt_handshake`، با بودنش روشن |
| `alpn` | `alpn` |
| `congestion_control` یا `cc` | `congestion_control`. افزودهٔ هیدیفای. |
| `#name` | برچسب |

sing-box خودش لینک نمی‌خواند. در هیدیفای، hiddify-core ‏(ray2sing) لینک را به این خروجی تبدیل می‌کند.

### نکته‌ها

- گواهی‌ای برای بررسی نیست. سرور با رمز احراز می‌شود: فقط سروری که رمز را می‌داند می‌تواند دست‌دادن
  JLS را کامل کند.
- SunnyQUIC، گونه‌ای با گواهی واقعی، پشتیبانی نمی‌شود، و نه stream افزونه‌ها (مذاکرهٔ Brutal، آمار
  اتصال، مدیریت کاربران).

## منابع و قدردانی

- [spongebob888/shadowquic](https://github.com/spongebob888/shadowquic): پروتکل ShadowQUIC و سرور مرجع.
- [ExclaveNetwork/sing-shadowquic](https://github.com/ExclaveNetwork/sing-shadowquic) از dyhkwong:
  کلاینت و کنترل‌های ازدحام در `transport/shadowquic`، بی‌تغییر کپی‌شده (GPL-3.0)، روی
  [metacubex/jls-quic-go](https://github.com/metacubex/jls-quic-go).
- [MetaCubeX/mihomo](https://github.com/MetaCubeX/mihomo): سروری که ورودی از آن آورده شده است
  (GPL-3.0). هیدیفای هر اتصالی را که JLS احراز نکرده باشد می‌بندد، و هر association ‏UDP را با مقصد
  نخستین بسته‌اش به router می‌دهد.

## همچنین ببینید

- [Juicity](juicity.md)، [TrustTunnel](trusttunnel.md): پروتکل‌های QUIC دیگر
- [همهٔ قابلیت‌های هیدیفای](../index.md)
