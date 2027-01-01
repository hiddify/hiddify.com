---
title: قابلیت‌ها
weight: 10
---

# قابلیت‌های هسته

قابلیت‌ها و رفع اشکال‌هایی در فورک هیدیفای که sing-box اصلی ندارد. هر صفحهٔ قابلیت یک نسخهٔ
انگلیسی و یک نسخهٔ فارسی دارد.

## قابلیت‌ها

- [تکه‌تکه کردن TLS](tls-fragment.md): ClientHello را با مکث به تکه‌های کوچک تقسیم می‌کند تا DPI نتواند نام سرور را بخواند؛ یا فقط تا پایان نام (`sni`)، با سقفی برای جمع مکث‌ها.
- [ترفندهای TLS](tls-tricks.md): نام سرور با حروف بزرگ و کوچک درهم و یک افزونهٔ padding در ClientHello.
- [جعل SNI بدون root](sni-spoof-fake-ttl.md): روش جعل `fake-ttl` و ماسک finalmask با همین نام، یک ClientHello جعلی با TTL کمتر از فاصله تا سرور می‌فرستند؛ روی لینوکس و اندروید بدون root.
- [REALITY در هیدیفای](reality-hiddify.md): key share پساکوانتومی، گزینهٔ `key_share`، امضای ML-DSA-65 و تکه‌تکه کردن روی REALITY.
- [پروتکل PROXY](proxy-protocol.md): ورودی‌ها هدر PROXY protocol را می‌خوانند و خروجی direct آن را می‌فرستد.
- [ساعت پس‌زمینه](background-clock.md): ساعت نادرست دستگاه از روی سرور ساعت جبران می‌شود، بدون معطل کردن شروع، و مقدار آن برای اجرای بعد می‌ماند.
- [پردازنده‌های تطبیقی](adaptive-processors.md): هسته تا وقتی کار کمی دارد روی یک پردازندهٔ Go اجرا می‌شود و زیر بار پردازندهٔ بیشتری می‌گیرد؛ این کار مصرف CPU تونل‌های QUIC، WireGuard و OpenVPN را در macOS نصف می‌کند.
- [پخش روی شبکه‌ها](network-spread.md): اتصال‌های TCP به سرورها هم‌زمان روی همهٔ شبکه‌های دستگاه (وای‌فای، دادهٔ موبایل، اترنت) پخش می‌شوند، و شبکه‌ای که به سروری نمی‌رسد کنار گذاشته می‌شود.
- [خواندن زمان‌بندی‌شده](paced-reads.md): اتصال پرترافیک لحظه‌ای دیرتر خوانده می‌شود تا هر خواندن به‌جای یک بسته، دسته‌ای از بسته‌ها بیاورد؛ این کار در دانلودهای سریع CPU کمتری مصرف می‌کند.
- [پیش‌خوانی](read-ahead.md): کلاینت VMess یا Shadowsocks روی TCP ساده سوکتش را هر بار تا ۶۴ کیلوبایت می‌خواند، به‌جای دو فراخوانی سیستمی برای هر تکه؛ دانلود یک‌چهارم (VMess) تا دوسوم (Shadowsocks) سریع‌تر.
- [امنیت پروکسی](proxy-security.md): هر خروجی و endpoint از روی گزینه‌هایش امن یا ناامن علامت می‌خورد (بی‌رمز، رمز خاموش، رمز ضعیف، TLS بدون بررسی گواهی) تا اپ نشانش دهد.
- [تغییرهای غروب‌دار](sunset.md): روش قدیمی اتصال برای سرورهایی که یک به‌روزرسانی کلاینت از کار انداخته، با تاریخی که اپ از آن هشدار می‌دهد و تاریخی که حذف می‌شود.
- [فیلدهای حساس](sensitive-fields.md): schema گزینه‌هایی را که آدرس، اطلاعات ورود، کلید یا گواهی نگه می‌دارند با `x-sensitive` علامت می‌زند؛ همان مقدارهایی که hiddify-core در کانفیگ فیلدبه‌فیلد رمزشده رمز می‌کند.
- [Flatpak و AppImage در قانون‌های پروسه](linux-app-rules.md): در لینوکس دسکتاپ، `package_name` با شناسهٔ برنامهٔ Flatpak و `process_path` با فایل `.AppImage` یک AppImage جور می‌شود.
- [آزمایش مسیر](route-probe.md): مسیریاب بدون باز کردن اتصال می‌گوید اتصال به کدام قانون و خروجی می‌رسد، و ردگیری DNS می‌گوید کدام قانون‌ها و سرورهای DNS به کار رفتند.
- [خواب، بیداری و قانون‌های وای‌فای](sleep-wake-wifi.md): در لینوکس دسکتاپ شبکه دور خواب، با سیگنال logind، مثل ویندوز متوقف و بازنشانی می‌شود، و قانون وای‌فایی که بارگذاری مجدد داغ اضافه کند پایشگر وای‌فای را راه می‌اندازد.
- [چرخش لاگ](log-rotation.md): هر اجرا فایل لاگ خودش را می‌نویسد، آخرین‌ها به شکل zip نگه داشته می‌شوند و همه با هم زیر `output_max_size` می‌مانند.
- [اتصال‌های نیمه‌بسته](half-closed-connections.md): اتصالی که یک طرفش تمام شده و ۲ دقیقه داده‌ای نداشته بسته می‌شود.
- [QUIC ردشده](refused-quic.md): سایت QUIC که قانونی آن را رد کرده، با تکرار اتصال توسط مرورگر هم رد می‌ماند.
- [کاربران زنده](live-users.md): بارگذاری مجدد داغی که فقط کاربران یک سرور یا peerهای یک سرور WireGuard را تغییر می‌دهد، آن‌ها را بدون قطع اتصال هیچ کاربر دیگری اضافه و حذف می‌کند.

## پروتکل‌ها

- [WARP](protocols/warp.md): WARP کلادفلر روی WireGuard، AmneziaWG یا MASQUE، با ثبت حساب رایگان، بسته‌های نویز و اسکنری که برای هر شبکه جدا به نشانی دیگری می‌رود.
- [اسکنر و noise در WARP](protocols/warp-scanner.md): اسکنر endpoint، حالت‌ها و پیش‌تنظیم‌های noise (DNS، QUIC، SIP، تصادفی)، جست‌وجوی noise و حالت auto چطور راهی برای عبور پیدا می‌کنند.
- [WARP روی MASQUE](protocols/warp-masque.md): outbound مستقل `masque` برای WARP روی HTTP/3، HTTP/2 یا هر دو، با دستگاهی که جای دیگری ثبت شده؛ برای ثبت دستگاه، endpoint ‏`warp` با `mode` برابر `masque` را به کار ببرید؛ برای سرور MASQUE شخصی، از `masque-client` در sing-box اصلی یا `masque-server` با کاربران کلیددار استفاده کنید.
- [AmneziaWG](protocols/amneziawg.md): WireGuard با بسته‌های بی‌معنی، handshakeهای padding‌دار و نوع پیام‌های دلخواه که شناسایی WireGuard را خنثی می‌کنند.
- [WireGuard: افزوده‌های هیدیفای](protocols/wireguard-hiddify.md): بسته‌های نویز پیش از handshake، نام کاربر برای هر peer، بازیابی سوکت، عوض کردن پورت و تکه‌تکه کردن UDP که به‌طور پیش‌فرض روشن است.
- [خروجی WireGuard (قالب قدیمی)](protocols/wireguard-legacy.md): خروجی قدیمی WireGuard که sing-box اصلی حذفش کرد، نگه داشته شده تا کانفیگ‌های قدیمی هنوز بارگذاری شوند.
- [رمزگذاری VLESS](protocols/vless-encryption.md): رمزگذاری پساکوانتومی VLESS از Xray، با Vision روی آن حتی بدون TLS.
- [Sudoku](protocols/sudoku.md): یک پروکسی رمزشدهٔ TCP که بایت‌هایش را به شکل سرنخ‌های سودوکو می‌فرستد تا ترافیک شبیه متن باشد یا تصادفی بودن کمی داشته باشد، با تونل‌های HTTP اختیاری (build tag `with_sudoku`).
- [Mieru](protocols/mieru.md): یک پروکسی کاملاً رمزشده و padding‌دار روی بازه‌های پورت TCP یا UDP، بدون هیچ الگوی ثابت.
- [Tailscale](protocols/tailscale.md): شروع ناموفق فقط endpoint مربوط به Tailscale را متوقف می‌کند، فایل وضعیت خراب کنار گذاشته می‌شود و اتصال کنترل از پورت 443 است.
- [Juicity](protocols/juicity.md): پروکسی QUIC پروژهٔ dae، با احراز هویت به سبک TUIC و UDP در streamهای مطمئن یا، با `underlay`، به شکل datagram کنار QUIC، به شکل خروجی و ورودی که با سرور و کلاینت مرجع کار می‌کنند.
- [ShadowQUIC](protocols/shadowquic.md): پروکسی QUIC که دست‌دادن JLS آن شبیه یک سایت واقعی است و با رمز احراز می‌کند، بدون گواهی؛ خروجی‌ای که لینک‌های `sq://` را می‌خواند، و ورودی‌ای که هر سایت HTTP/3 را تقلید می‌کند.
- [TrustTunnel](protocols/trusttunnel.md): ترافیک پروکسی به شکل جریان‌های HTTP CONNECT روی HTTP/2 یا HTTP/3.
- [SSH](protocols/ssh.md): یک ورودی سرور SSH برای port forwarding، به‌علاوهٔ UDP روی TCP و اتصال پس‌زمینه برای خروجی SSH.
- [OpenConnect](protocols/openconnect.md): کلاینت سرورهای Cisco AnyConnect، ‏ocserv، ‏GlobalProtect، ‏Fortinet، ‏F5، ‏Pulse و Juniper از بالادستی، که دلیل وارد نشدن را می‌گوید، با لینک `openconnect://` در hiddify-core
- [SSTP](protocols/sstp.md): endpoint کلاینت SSTP (VPN داخل HTTPS) از بالادستی، با تگ `with_sstp` و لینک `sstp://` در hiddify-core؛ `path` دلخواه و سرور بدون TLS برای پشت پروکسی HTTPS.
- [سایفون](protocols/psiphon.md): بدون سرور شخصی از راه شبکهٔ سایفون وصل شوید، کشور خروجی را انتخاب کنید، و از راه لبه‌های CDN که اسکنر در شبکهٔ شما پیدا می‌کند fronting کنید.
- [DNSTT](protocols/dnstt.md): ترافیک را درون پرس‌وجوهای DNS از راه resolverهای عمومی می‌برد و خودش آن‌ها را پیدا می‌کند.
- [MasterDNS](protocols/masterdns.md): تونل MasterDnsVPN از راه resolverهای عمومی، با سربار کم، تکرار بسته‌ها روی چند resolver و آزمایش MTU؛ سرور خودش به مقصد وصل می‌شود.
- [Soar](protocols/soar.md): تونل DNS پروژهٔ Lantern، هر resolver یک مسیر جدا با بازیابی سریع از دست رفتن بسته‌ها و کشف resolver، به‌طور پیش‌فرض از راه مجموعهٔ هوشمند؛ لینک‌های `soar://`.
- [GooseRelay](protocols/gooserelay.md): ترافیک را از راه Google Apps Script به سرور خودتان می‌فرستد، پس شبکه فقط HTTPS به گوگل می‌بیند.
- [Hysteria2 به شکل تماس WebRTC](protocols/hysteria2-webrtc.md): مبهم‌سازی و ماسک `webrtc` جریان UDP را شبیه تماس تصویری مرورگر می‌کند، برای سرورهای mihomo و Aetheria هم.
- [تونل تماس](protocols/call.md): ترافیک پروکسی را درون یک تماس تصویری در VK، Blink، Telemost، Dion، WB Stream یا Bitrix24 می‌برد تا شبیه تماس با یک سرویس داخلی مجاز باشد؛ به‌طور کامل تست نشده است (build tag `with_call`).
- [Tunnel](protocols/tunnel.md): یک تونل معکوس که از راه یک سرور عمومی به دستگاه‌های پشت NAT می‌رسد.
- [Bond](protocols/bond.md): هر اتصال را هم‌زمان روی چند خروجی تقسیم می‌کند و در سرور به هم وصل می‌کند تا سرعت اتصال‌های محدودشده جمع شود (build tag `with_bond`).

## ترنسپورت‌ها

- [XHTTP](transports/xhttp.md): ترنسپورت XHTTP از Xray با حالت‌ها، padding، جایگاه‌ها، XMUX، دانلود جداگانه و HTTP/2 کروم.
- [mKCP](transports/kcp.md): mKCP نسخهٔ Xray 26 روی UDP برای شبکه‌های پرافت یا شبکه‌هایی که TCP را کند می‌کنند، پنهان‌شده با ماسک‌های UDP در finalmask (build tag `with_kcp`).
- [XDRIVE](transports/xdrive.md): ترنسپورت ذخیره‌سازی Xray؛ اتصال VLESS در فایل‌هایی روی Google Drive، S3، پایگاه داده یا سرویس ذخیره‌سازی دیگر حمل می‌شود و کلاینت هرگز به سرور وصل نمی‌شود (build tag `with_xdrive`).
- [ترنسپورت raw](transports/raw.md): ترنسپورت `raw`، تا کانفیگ‌هایی که از Xray تبدیل شده‌اند بارگذاری شوند.
- [مسیرهای دلخواه gRPC](transports/grpc-custom-path.md): مسیرهای چندبخشی gRPC به سبک Xray در `service_name`.
- [finalmask](transports/finalmask.md): ماسک‌های finalmask از Xray (fragment، noise، header-custom، tsudoku، xdns روی UDP، TCP یا DoH، udphop، merge، oob، decoy222، ghost، tcp-reset و موارد دیگر) روی هر اتصالی که یک خروجی برقرار می‌کند.
- [mend](transports/mend.md): ترمیم بسته‌هایی که خط بد گم می‌کند، برای هر پروکسی، با یک تنظیم در هر دو طرف؛ پروکسی‌های TCP را هم روی UDP می‌برد (پیش‌نویس، خاموش مگر روشن شود).
- [سرور simple-obfs در Shadowsocks](transports/shadowsocks-obfs.md): یک سرور simple-obfs روی ورودی‌های Shadowsocks، با یک مقصد فریب وقتی obfs یا ورود شکست بخورد.
- [rmux](transports/rmux.md): یک پروتکل چندگانه‌سازی دیگر برای بردن چند اتصال در یک اتصال، در کنار smux، yamux و h2mux.
- [مالتی‌پلکس: افزوده‌های هیدیفای](transports/multiplex-hiddify.md): پنجرهٔ streamهای yamux تا ۱ مگابایت بزرگ می‌شود تا دانلود سریع از یک stream هر ۲۵۶ کیلوبایت نایستد.

## DNS

- [گروه DNS](dns/dns-group.md): از چند سرور DNS هم‌زمان یا به نوبت بپرسید، یا روی سروری که کار می‌کند بمانید، و پاسخ‌های مسموم را کنار بگذارید.
- [IPv6 بر اساس خروجی](dns/ipv6-by-outbound.md): IPv6 فقط از خروجی‌هایی که معلوم است آن را رد می‌کنند، بررسی‌شده در تست URL و آموخته از اتصال‌ها؛ اتصالی که خروجی نتواند رد کند درون همان اتصال با IPv4 برده می‌شود تا هیچ برنامه‌ای مرگش را نبیند.
- [قاعده‌های DNS: bypass_if_failed](dns/dns-bypass-if-failed.md): وقتی سرور یک قاعدهٔ DNS شکست می‌خورد، پرس‌وجو به قاعدهٔ منطبق بعدی می‌رود.
- [مجموعهٔ هوشمند resolver](dns/smart-dns-pool.md): مجموعهٔ resolverی که هر خروجی تونل DNS با `smart_pool` برای خودش راه می‌اندازد، مشترک میان DNSTT، MasterDNS و Soar، با resolverهای `auto`، امتیازهای ذخیره‌شده و DoT/DoH.
- [DNSCrypt (استمپ‌های SDNS)](dns/sdns.md): سرور `sdns` که پرس‌وجوهای رمزشده را به یک resolver از نوع DNSCrypt می‌فرستد که با استمپش مشخص شده است.
- [نام‌های sslip.io](dns/sslip-hosts.md): سرور `hosts` به نام‌های `sslip.io` با نشانی‌ای که در خود نام نوشته شده پاسخ می‌دهد.

## گروه‌ها و پایش

- [متعادل‌کننده](groups/balancer.md): اتصال‌ها را با round robin، کمترین تأخیر، consistent hashing، ‏sticky session یا یک مخزن چسبنده (pool) میان اعضا پخش می‌کند.
- [جایگزین](groups/fallback.md): اعضا را به ترتیب امتحان می‌کند و عضوی را که شکست خورده تا مدتی کنار می‌گذارد.
- [تست URL: افزوده‌های هیدیفای](groups/urltest.md): نشانی‌های تست بیشتر، حالت `failover` و رفتن به عضو دیگر با اولین اتصال ناموفق.
- [پایش](groups/monitoring.md): تست پس‌زمینهٔ همهٔ خروجی‌ها برای تأخیر و IP خروجی، که نتیجه‌اش به گروه‌ها داده می‌شود. با `failure_check.disable_comparison` مقایسهٔ جدید خطا بین خروجی‌ها انجام نمی‌شود.
- [خروجی‌های تنبل و keep top](groups/keep-top.md): خروجی‌هایی که با اولین استفاده ساخته و در بی‌کاری بسته می‌شوند، و فقط سریع‌ترین چندتای آن‌ها در استفاده، که چندتا چندتا پیدا می‌شوند، تا پروفایلی با صدها پروکسی در حافظهٔ گوشی جا شود.
- [تأخیر یکسان](groups/unified-delay.md): تست‌های URL زمان یک رفت‌وبرگشت HTTP را روی اتصال باز می‌سنجند، تا تأخیرها میان پروتکل‌ها قابل مقایسه باشند.

## برای توسعه‌دهندگان اپ

- [ملاحظات اپ](../app_considerations.md): آنچه hiddify-app و hiddify-core به‌خاطر کارهای v5 باید تغییر دهند یا بدانند.

## قدردانی

قابلیت‌های هیدیفای بر پایهٔ این پروژه‌ها ساخته شده‌اند. صفحهٔ هر قابلیت، در بخش «منبع‌ها و قدردانی»، می‌گوید چه چیزی از آن‌ها گرفته است. از نویسندگان آن‌ها سپاسگزاریم.

- [SagerNet/sing-box](https://github.com/SagerNet/sing-box): پروژهٔ اصلی که این فورک بر پایهٔ آن ساخته شده است.
- [shtorm-7/sing-box-extended](https://github.com/shtorm-7/sing-box-extended): تونل تماس، bond، fallback، Sudoku و rmux.
- [Leadaxe/sing-box-lx](https://github.com/Leadaxe/sing-box-lx): افزوده‌های URL test، `key_share` در REALITY، جابه‌جایی MASQUE و حالت‌های DNS group.
- [reF1nd/sing-box](https://github.com/reF1nd/sing-box): DNS group، بازیابی WireGuard و رفع اشکال‌های دیگر.
- [kyochikuto/sing-box-plus](https://github.com/kyochikuto/sing-box-plus): probe مربوط به WireGuard در اسکنر WARP.
- [XTLS/Xray-core](https://github.com/XTLS/Xray-core): XHTTP، mKCP، XDRIVE، finalmask و رمزنگاری VLESS.
- [patterniha/Xray-core](https://github.com/patterniha/Xray-core): ماسک‌های `merge`، `oob` و `decoy222`.
- [PoriyaVali/mirage](https://github.com/PoriyaVali/mirage): ماسک `mirage`.
- [amnezia-vpn/amneziawg-go](https://github.com/amnezia-vpn/amneziawg-go): AmneziaWG.
- [enfein/mieru](https://github.com/enfein/mieru): Mieru.
- [SUDOKU-ASCII/sudoku](https://github.com/SUDOKU-ASCII/sudoku): پروتکل Sudoku.
- [juicity/juicity](https://github.com/juicity/juicity): پروتکل Juicity.
- [ExclaveNetwork/sing-juicity](https://github.com/ExclaveNetwork/sing-juicity): کتابخانهٔ Juicity که نسخهٔ هیدیفای از آن آورده شده است.
- [spongebob888/shadowquic](https://github.com/spongebob888/shadowquic): پروتکل ShadowQUIC.
- [ExclaveNetwork/sing-shadowquic](https://github.com/ExclaveNetwork/sing-shadowquic): کلاینت ShadowQUIC که نسخهٔ هیدیفای از آن کپی شده است.
- [MetaCubeX/mihomo](https://github.com/MetaCubeX/mihomo): سرور ShadowQUIC که ورودی هیدیفای از آن آورده شده است.
- [TrustTunnel/TrustTunnel](https://github.com/TrustTunnel/TrustTunnel): پروتکل TrustTunnel.
- [xchacha20-poly1305/sing-trusttunnel](https://github.com/xchacha20-poly1305/sing-trusttunnel): کتابخانهٔ TrustTunnel.
- [Psiphon-Labs/psiphon-tunnel-core](https://github.com/Psiphon-Labs/psiphon-tunnel-core): Psiphon.
- [dnstt](https://www.bamsoftware.com/software/dnstt/): DNSTT اصلی.
- [net2share/vaydns](https://github.com/net2share/vaydns): کلاینت DNSTT.
- [masterking32/MasterDnsVPN](https://github.com/masterking32/MasterDnsVPN): MasterDNS.
- [getlantern/soar](https://github.com/getlantern/soar): Soar.
- [Kianmhz/GooseRelayVPN](https://github.com/Kianmhz/GooseRelayVPN): GooseRelay.
- [kulikov0/headless-client](https://github.com/kulikov0/headless-client): اثرانگشت کروم برای تونل تماس.
- [Diniboy1123/connect-ip-go](https://github.com/Diniboy1123/connect-ip-go): CONNECT-IP برای WARP روی MASQUE.
- [Leadaxe/utls-lx](https://github.com/Leadaxe/utls-lx): اثرانگشت TLS مرورگرهای فعلی.
- [ameshkov/dnscrypt](https://github.com/ameshkov/dnscrypt): DNSCrypt.
- [pires/go-proxyproto](https://github.com/pires/go-proxyproto): PROXY protocol.
- [shadowsocks/simple-obfs](https://github.com/shadowsocks/simple-obfs): simple-obfs.
- [CluvexStudio/psiphon-tunnel-core](https://github.com/CluvexStudio/psiphon-tunnel-core) (شاخهٔ `shirokhorshid`): هستهٔ تونل Psiphon که درون برنامه ساخته شده، با پروتکل‌های fronting روی CDN، اسکن fronting روی CDN و فهرست لبه‌هایش.
- [CluvexStudio/Aether](https://github.com/CluvexStudio/Aether): انتخاب پروتکل‌های Psiphon در اولین گام و پشت پروکسی.
- [patterniha/MITM-DomainFronting](https://github.com/patterniha/MITM-DomainFronting): نام‌های سرور در فهرست لبه‌های CDN.
- [Psiphon-Labs/psiphon-tls](https://github.com/Psiphon-Labs/psiphon-tls) و [Psiphon-Labs/quic-go](https://github.com/Psiphon-Labs/quic-go): TLS و QUIC در Psiphon.
- [Diniboy1123/usque](https://github.com/Diniboy1123/usque): WARP روی MASQUE.
- [shtorm-7/sing-dns](https://github.com/shtorm-7/sing-dns) و [shtorm-7/dnscrypt](https://github.com/shtorm-7/dnscrypt): فورک‌هایی که sing-box-extended به کار می‌برد.
- [starifly/sing-vmess](https://github.com/starifly/sing-vmess): رمزنگاری VLESS.
- [refraction-networking/utls](https://github.com/refraction-networking/utls) و [metacubex/utls](https://github.com/metacubex/utls): اثرانگشت‌های TLS.
- [GFW-knocker](https://github.com/GFW-knocker): بسته‌های noise در WireGuard، ماسک‌های finalmask با نام `ghost` و `tcp-reset`، بسته‌های ماسک `noise`، عوض کردن پورت WireGuard، و MASQUE با اثر انگشت مرورگر و سرور برای کلاینت‌های کلیددار.
- [cretz/bine](https://github.com/cretz/bine): Tor درون برنامه.
- [xtaci/kcp-go](https://github.com/xtaci/kcp-go): mKCP.
- [Pion](https://github.com/pion): WebRTC برای تونل تماس.
- [WireGuard](https://git.zx2c4.com/wireguard-go)، [Tailscale](https://github.com/tailscale/tailscale)، [gVisor](https://github.com/google/gvisor)، [quic-go](https://github.com/quic-go/quic-go) و [miekg/dns](https://github.com/miekg/dns): آنچه sing-box بر پایهٔ آن ساخته شده است.

## رفع اشکال‌ها

- [رفع اشکال‌های v5](../bugfix/v5.md): اشکال‌هایی که روی sing-box نسخهٔ v1.15 رفع شده‌اند، جدیدترین در بالا، هر کدام با کامیتش.
