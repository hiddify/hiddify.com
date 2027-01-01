# Juicity

[همهٔ قابلیت‌های هیدیفای](../index.md){ .hi-back }

Juicity یک پروتکل پروکسی روی QUIC از [پروژهٔ juicity](https://github.com/juicity/juicity) است،
همان که dae و daed به کار می‌برند. احراز هویت TUIC را دارد و UDP را به‌جای datagram درون streamهای
QUIC می‌برد. در کانفیگ، خروجی `"type": "juicity"` است و ورودی با همین نوع برای اجرای سرور. با
`juicity-server` و `juicity-client` مرجع کار می‌کند.

مثل TUIC و Hysteria2 روی QUIC و TLS خود sing-box اجرا می‌شود، پس فیلدهای dialer، ‏`detour`، ‏ECH و
گزینه‌های QUIC روی آن اثر دارند.

## چرا از آن استفاده کنیم

- سرور یا فروشندهٔ شما یک لینک `juicity://` می‌دهد.
- یک پروتکل سوم QUIC کنار Hysteria2 و TUIC می‌خواهید. فیلتری که یکی از آن‌ها را بشناسد، بقیه را با
  همان قاعده نمی‌شناسد.
- خط شما بسته گم می‌کند. Juicity ‏UDP را در streamهای مطمئن می‌فرستد، پس QUIC بستهٔ گم‌شده را در چند
  میلی‌ثانیه دوباره می‌فرستد. با UDP بومی TUIC خود برنامه باید بفهمد و دوباره بفرستد، که برای DNS چند
  ثانیه طول می‌کشد.

هزینهٔ UDP مطمئن، تأخیر برای ترافیک بی‌درنگ است: در بازی یا تماس، بسته‌ای که دیر برسد بسته‌های بعدی
همان نشست را نگه می‌دارد. برای این ترافیک، `underlay` ‏UDP را به‌جای آن به شکل datagram کنار اتصال
QUIC می‌فرستد (ببینید [Underlay](#underlay)).

## چطور از فیلترینگ عبور می‌کند

Juicity روی سیم یک اتصال QUIC با TLS 1.3 و ALPN برابر `h3` است، مثل HTTP/3 به یک وب‌سایت. هر چه پس
از handshake می‌آید با QUIC رمز شده است. سرور به احراز هویت جواب نمی‌دهد، پس کاوشگر نمی‌تواند رمز
غلط را از سرور کُند تشخیص دهد، و اتصالی که تا `auth_timeout` احراز هویت نکند بسته می‌شود.

محدودیت‌ها:

- وب‌سایت واقعی ارائه نمی‌کند، پس کاوشگری که با HTTP/3 صفحه بخواهد چیزی نمی‌گیرد.
- شبکه‌ای که همهٔ QUIC یا همهٔ UDP را مسدود یا کُند کند، این را هم مسدود می‌کند.
- وقتی نشانی IP سرور مسدود است کمکی نمی‌کند.
- handshake ‏QUIC کلاینت از کتابخانهٔ QUIC زبان Go است، نه از مرورگر: uTLS روی QUIC کار نمی‌کند.

## چطور کار می‌کند

- کلاینت یک اتصال QUIC باز می‌کند و روی یک stream یک‌طرفه یک پیام می‌فرستد: UUID خودش و یک توکن ۳۲
  بایتی. هر دو طرف توکن را از نشست TLS، ‏UUID و رمز می‌سازند (keying material در TLS، مثل TUIC v5)،
  پس رمز هرگز فرستاده نمی‌شود و توکن ضبط‌شده روی اتصال دیگری به کار نمی‌آید.
- هر اتصال TCP یک stream در QUIC است که با مقصد شروع می‌شود. وقتی برنامه اول چیزی نمی‌فرستد (SSH،
  ‏SMTP)، درخواست پس از ۳۰۰ میلی‌ثانیه تنها فرستاده می‌شود.
- هر نشست UDP هم یک stream در QUIC است. هر بسته در آن نشانی و طول خودش را دارد، پس یک نشست می‌تواند
  با مقصدهای زیادی حرف بزند (full cone).
- سرور مرجع روی هر اتصال ۱۰۰ stream اجازه می‌دهد. وقتی همه در استفاده‌اند، کلاینت اتصال دیگری باز
  می‌کند و با تمام شدن آخرین stream آن را می‌بندد.
- یک keep-alive در QUIC هر ۱۰ ثانیه، اتصالی را که streamهای ساکت دارد باز نگه می‌دارد. Juicity
  خودش heartbeat ندارد.
- `congestion_control` تعیین می‌کند هر طرف با چه سرعتی بفرستد: `bbr` (پیش‌فرض)، `cubic` یا
  `new_reno`. لازم نیست دو طرف یکی را به کار ببرند.

### Underlay

با `"underlay": true` روی خروجی، ‏UDP در streamهای QUIC نمی‌رود. این حالت از پیاده‌سازی مرجع آمده و در
مشخصات نیست:

- کلاینت برای هر مقصدِ یک نشست UDP یک کلید تصادفی و یک salt ‏۳۲ بایتی برمی‌گزیند و هر دو را همراه مقصد
  روی stream احراز هویتش، درون اتصال QUIC، می‌فرستد.
- سپس یک سوکت UDP جدا به پورت سرور باز می‌کند و هر بسته را به شکل یک datagram رمزشده با آن کلید
  می‌فرستد (قالب AEAD در shadowsocks با chacha20-poly1305). پاسخ‌ها هم همین‌طور برمی‌گردند.
- سرور این datagramها را از روی بایت اولشان از QUIC جدا می‌کند، کلید را با salt نخستین datagram از
  یک نشانی تازه پیدا می‌کند، و از آن پس آن نشانی یک نشست به آن مقصد است.

بستهٔ گم‌شده آن‌وقت گم می‌ماند، مثل UDP ساده: بسته‌های بعدی منتظر نمی‌مانند و کنترل ازدحام QUIC در کار
نیست. این datagramها بایت‌های تصادفی‌اند، نه QUIC، پس فیلتری که فقط پروتکل‌های شناخته‌شده را رد می‌کند
آن‌ها را می‌بندد در حالی که QUIC رد می‌شود؛ آن‌جا `underlay` را خاموش بگذارید. ‏TCP همیشه در stream
می‌رود.

هر سروری datagramهای underlay را می‌پذیرد: ورودی این‌جا و `juicity-server` مرجع. کلاینت دو ایراد سرور
مرجع را دور می‌زند:

- نخستین datagram یک نشست را رمزگشایی‌نشده به مقصد می‌فرستد. کلاینت اول یکی بدون محتوا می‌فرستد، پس
  سرور مرجع ۴۸ بایت نویز به مقصد می‌فرستد و هیچ بسته‌ای گم نمی‌شود. این ورودی آن را دور می‌اندازد.
- هر datagram را در goroutine جداگانه‌ای پردازش می‌کند، و آنچه را همراه احراز هویت روی stream
  احراز هویت برسد دور می‌اندازد. کلاینت پس از datagram خالی ۱۰ میلی‌ثانیه، و پیش از نخستین کلید دست‌کم
  ۵۰ میلی‌ثانیه پس از احراز هویت صبر می‌کند.

## پیکربندی

به build tag ‏`with_quic` نیاز دارد که نسخه‌های هیدیفای دارند. بدون آن، کانفیگی با
`"type": "juicity"` با خطای «QUIC is not included in this build, rebuild with -tags with_quic» رد
می‌شود.

کلاینت، برای سروری با گواهی از یک CA عمومی:

```json
{
  "type": "juicity",
  "tag": "juicity-out",
  "server": "example.com",
  "server_port": 443,
  "uuid": "2bd2d1f1-5fd5-4dfa-9b0a-5a1b3f6f4f5e",
  "password": "<password>",
  "congestion_control": "bbr"
}
```

کلاینت، برای سروری با گواهی خودامضا. هش همان است که
`juicity-server generate-certchain-hash fullchain.pem` چاپ می‌کند و لینک `juicity://` در
`pinned_certchain_sha256` دارد:

```json
{
  "type": "juicity",
  "tag": "juicity-out",
  "server": "203.0.113.10",
  "server_port": 23182,
  "uuid": "2bd2d1f1-5fd5-4dfa-9b0a-5a1b3f6f4f5e",
  "password": "<password>",
  "pinned_certchain_sha256": "aQc4fdF4Nh0DvC7jIkd3kwZzMk0hQfCHh2OZwBDQ4rc=",
  "tls": { "server_name": "example.com" }
}
```

سرور:

```json
{
  "type": "juicity",
  "tag": "juicity-in",
  "listen": "::",
  "listen_port": 23182,
  "users": [
    { "name": "alice", "uuid": "2bd2d1f1-5fd5-4dfa-9b0a-5a1b3f6f4f5e", "password": "<password>" }
  ],
  "tls": {
    "enabled": true,
    "certificate_path": "fullchain.pem",
    "key_path": "private.pem"
  }
}
```

### فیلدهای خروجی

| فیلد | نوع | پیش‌فرض | معنی |
|---|---|---|---|
| `server` | string | لازم | نشانی IP یا دامنهٔ سرور. |
| `server_port` | number | لازم | پورت UDP سرور. |
| `uuid` | string | لازم | UUID کاربر. |
| `password` | string | `""` | رمز کاربر. |
| `congestion_control` | string | `bbr` | `bbr`، ‏`cubic` یا `new_reno`. هر مقدار دیگری جلوی بارگذاری کانفیگ را می‌گیرد. |
| `pinned_certchain_sha256` | string | ندارد | هش زنجیرهٔ گواهی سرور، به base64 (استاندارد یا URL-safe) یا hex. با آن سرور فقط با همین هش بررسی می‌شود: CA، تاریخ و نام گواهی بررسی نمی‌شوند و به `tls.insecure` نیازی نیست. |
| `network` | string | هر دو | `tcp`، ‏`udp` یا خالی برای هر دو. |
| `underlay` | bool | `false` | ‏UDP به شکل datagramهای رمزشده کنار اتصال QUIC، یک نشست برای هر مقصد، به‌جای streamهای QUIC. ببینید [Underlay](#underlay). |
| `tls` | object | روشن | TLS همیشه روشن است، حتی بدون این بلوک یا با `enabled: false`. برای `server_name`، ‏`insecure`، ‏`certificate`، ‏`certificate_path`، ‏`certificate_sha256`، ‏`ech` و دیگر [فیلدهای TLS](https://sing-box.sagernet.org/configuration/shared/tls/#outbound) به کار می‌رود. `alpn` اگر تنظیم نشود `h3` است. `utls` و `reality` روی QUIC کار نمی‌کنند. |
| `idle_timeout`، ‏`keep_alive_period`، ‏`stream_receive_window`، ‏`connection_receive_window`، ‏`max_concurrent_streams`، ‏`initial_packet_size`، ‏`disable_path_mtu_discovery` | | | گزینه‌های QUIC در TUIC و Hysteria2. `keep_alive_period` اگر تنظیم نشود ۱۰ ثانیه است. |
| فیلدهای dialer | | | فیلدهای معمول dialer خروجی، مثل `detour` و `bind_interface`. |

### فیلدهای ورودی

فیلدهای معمول listen، و:

| فیلد | نوع | پیش‌فرض | معنی |
|---|---|---|---|
| `users` | list | لازم | کاربران، هر کدام با `uuid`، ‏`password` و یک `name` اختیاری برای لاگ و قاعدهٔ `auth_user`. |
| `congestion_control` | string | `bbr` | `bbr`، ‏`cubic` یا `new_reno`. |
| `auth_timeout` | duration | `10s` | یک اتصال تازه چه مدت می‌تواند بدون احراز هویت معتبر بماند. |
| `tls` | object | لازم | گواهی و کلید سرور. `alpn` اگر تنظیم نشود `h3` است. |
| گزینه‌های QUIC | | | مثل خروجی. `max_concurrent_streams` سقف stream در یک اتصال است؛ برای بدون سقف، آن را نگذارید. |

### لینک‌های `juicity://`

```text
juicity://<uuid>:<password>@<server>:<port>?congestion_control=bbr&sni=<name>&allow_insecure=1&pinned_certchain_sha256=<hash>
```

| لینک | فیلد خروجی |
|---|---|
| نام کاربر، رمز | `uuid`، ‏`password` |
| host، ‏port | `server`، ‏`server_port` |
| `congestion_control` | `congestion_control` |
| `sni` | `tls.server_name` |
| `pinned_certchain_sha256` | `pinned_certchain_sha256` |
| `allow_insecure=1` | `tls.insecure: true`، فقط وقتی `pinned_certchain_sha256` نیست. سرور مرجع برای گواهی خودامضا هر دو را می‌نویسد؛ هش به‌تنهایی کافی است و پروکسی را امن نشان می‌دهد. |
| `alpn`، ‏`ech` | `tls.alpn`، ‏`tls.ech` |
| `underlay=1` | `underlay: true`. افزودهٔ هیدیفای؛ برنامه‌های مرجع آن را نمی‌نویسند. |
| `#name` | تگ |

sing-box خودش لینک نمی‌خواند. در هیدیفای، hiddify-core ‏(ray2sing) لینک را به این خروجی تبدیل
می‌کند.

### نکته‌ها

- سرور UUID یا رمز غلط را گزارش نمی‌کند. نشانه‌اش اتصال‌هایی است که درست پس از باز شدن بسته می‌شوند.
- با `pinned_certchain_sha256` هش همهٔ گواهی‌هایی را که سرور می‌فرستد، به ترتیب، در بر دارد. وقتی
  سرور گواهی‌اش را تمدید کند، هش عوض می‌شود.
- کلاینت مرجع هش hex را به شکل base64 می‌خواند و هرگز با آن جور نمی‌شود. این‌جا hex کار می‌کند.
- `pinned_certchain_sha256` همراه `utls`، ‏`reality` یا `engine` در TLS جلوی بارگذاری کانفیگ را
  می‌گیرد.
- کلاینت مرجع underlay را فقط برای مقصدهای با پورت 0 به کار می‌برد، پس در عمل هرگز. کلاینت مرجع در
  هر دو حالت با این ورودی کار می‌کند.
- در حالت underlay هر مقصد نشست و سوکت خودش را دارد: نشست UDPای که با مقصدهای زیادی حرف بزند، تعداد
  زیادی باز می‌کند.
- یک بستهٔ UDP حداکثر ۶۵۵۳۵ بایت است.

## منبع‌ها و قدردانی

بخش‌هایی از این قابلیت از این پروژه‌ها آمده است. از نویسندگان آن‌ها سپاسگزاریم.

- [juicity/juicity](https://github.com/juicity/juicity): پروتکل Juicity،
  [مشخصات](https://github.com/juicity/juicity/blob/main/docs/spec_en.md) آن و سرور و کلاینت مرجع که
  آزمون‌ها در برابر آن‌ها اجرا می‌شوند.
- [ExclaveNetwork/sing-juicity](https://github.com/ExclaveNetwork/sing-juicity) از dyhkwong: کلاینت و
  سرور Juicity روی QUIC در sing-box که `transport/juicity` از آن آورده شده است (GPL-3.0). هیدیفای
  اتصال‌های اضافه در سقف stream، ‏keep-alive، زنجیرهٔ گواهی پین‌شده و underlay را افزوده است.
- [SagerNet/sing-quic](https://github.com/SagerNet/sing-quic): کد TUIC که هر دو از آن پیروی می‌کنند،
  و کنترل‌های ازدحام.

پروژه‌های مرتبط:

- [daeuniverse/outbound](https://github.com/daeuniverse/outbound): کلاینت Juicity در dae، روی
  کتابخانهٔ QUIC خودش، و قالب underlay.
- [Zothie/hiddify-sing-box](https://github.com/Zothie/hiddify-sing-box/tree/feat/juicity): یک خروجی
  Juicity برای این فورک که کلاینت dae را در بر می‌گیرد.
- [xchacha20-poly1305/husi](https://github.com/xchacha20-poly1305/husi): آن هم sing-juicity را به کار
  می‌برد.

## همچنین ببینید

- [امنیت پروکسی](../proxy-security.md)
- [همهٔ قابلیت‌های هیدیفای](../index.md)
