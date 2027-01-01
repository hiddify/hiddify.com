---
title: ملاحظات اپ
weight: 60
---

# ملاحظات اپ

آنچه hiddify-app و hiddify-core به‌خاطر کارهای v5 در hiddify-sing-box باید تغییر دهند یا بدانند.
هر مورد می‌گوید در هسته چه چیزی عوض شده و اپ یا hiddify-core باید در برابرش چه کند. مواردی که با
**الزامی** علامت خورده‌اند، تا رسیدگی نشوند، خراب می‌شوند یا درست کار نمی‌کنند.

## Tor

- **Tor در پس‌زمینه شروع می‌شود.** سرویس بدون منتظر ماندن برای برنامهٔ `tor` شروع می‌شود، و شکست Tor (نبودن برنامه، یا گزینه‌ای که نمی‌پذیرد) دیگر شروع را شکست نمی‌دهد: وضعیت خروجی تا وصل شدن Tor به شبکه‌اش `connecting` یا `reconnecting` است، همراه دلیل آخرین شکست، و بعد `ready`؛‏ ‏`failed` فقط برای گزینه‌ای است که Tor رد می‌کند. hiddify-core و اپ باید آن را از همین‌جا بخوانند. [رفع اشکال](bugfix/v5.md) را ببینید.

## DNS

- **`last_resort` در گروه DNS.‏** ‏hiddify-core ‏resolver سیستم را آنجا، در انتهای گروه direct، می‌گذارد: بعد از همهٔ سرورهای دیگر از آن
  پرسیده می‌شود، و جواب‌هایش بعد از ۵ دقیقه در پس‌زمینه دوباره پرسیده می‌شوند. اپ کاری ندارد. [گروه DNS](features/dns/dns-group.md) را ببینید.
- **تونل DNS در پروفایل (hiddify-app#3136).** سرور Soar به‌طور پیش‌فرض فقط به پورت‌های 80 و 443 می‌رسد، و چنین تونلی برای امتحان چند
  سرور بیش از حد کند است. وقتی یکی از آن‌ها در پروفایل باشد (`C.IsDNSTunnel`)، hiddify-core سرورهای DoH گروه remote را درست
  پشت سرور خود کاربر می‌گذارد. اپ کاری ندارد. [گروه DNS](features/dns/dns-group.md) را ببینید.

## تونل‌های DNS

- **مجموعهٔ هوشمند حالا برای DNSTT و MasterDNS هم به‌طور پیش‌فرض روشن است.** لینک‌ها: `smart_pool=0` آن را خاموش می‌کند (ray2sing بلوک را با مجموعهٔ خاموش می‌نویسد)، و لینک masterdns می‌تواند `name_encoding=base32` داشته باشد، برای خط‌هایی که نام‌های دارای رقم را فیلتر می‌کنند؛ سرور باید سرور ما باشد. [MasterDNS](features/protocols/masterdns.md) و [DNSTT](features/protocols/dnstt.md) را ببینید.

## OpenConnect

- **الزامی: فورک sing-openconnect (hiddify-app#3175).‏** ‏`replace/sing-openconnect` (فورک `github.com/hiddify/sing-openconnect`،
  شاخهٔ `hiddify`) رمز استتار ocserv را می‌فرستد. `go.mod` در hiddify-core و ray2sing به
  `replace github.com/sagernet/sing-openconnect => ./hiddify-sing-box/replace/sing-openconnect` نیاز دارد (در ray2sing با `../`)، وگرنه هسته کامپایل نمی‌شود.
- **`camouflage_secret`** یک فیلد حساس است: اپی که قدیمی‌تر از آن باشد نمی‌تواند پروفایل محافظت‌شده‌ای را که این فیلد را دارد باز کند و می‌خواهد به‌روز شود.
  لینک‌ها آن را به شکل `secret=` دارند و `base_mtu` را به شکل `bmtu=`. [OpenConnect](features/protocols/openconnect.md) را ببینید.
- **می‌گوید چرا نمی‌تواند وارد شود (hiddify-app#3102).‏** ‏`openconnect` خطای `StatusError` را با همان متن‌های کلاینت OpenVPN گزارش می‌کند، پس پنجرهٔ پرسش
  اپ برای آن هم کار می‌کند: `authentication failed: ...` نام کاربری و رمز را می‌پرسد، و `authentication failed: dynamic challenge
  required: ...` چیزی است که با این دو جواب داده نمی‌شود (آن را نشان دهید).‏ ‏`peer-fingerprint AB:CD:...` اینجا SHA-256 **کلید عمومی** است، برخلاف
  OpenVPN و SSTP: اپ باید همین را بنویسد و آن را به شکل `tls.peer_fingerprint: "sha256:<hex>"` ثابت کند.
  [OpenConnect](features/protocols/openconnect.md) را ببینید.
- **به کد یک‌بارمصرف می‌شود جواب داد (hiddify-app#3119).‏** ‏`adapter.PendingAuthChallenge(outbound)` فرمی است که سرور منتظر آن است، برای
  endpoint تنبل (lazy) و OpenVPN هم؛ `adapter.SubscribeAuthChallenge` تغییر آن را خبر می‌دهد؛ `adapter.HoldAuthEndpoint` همان
  endpoint را می‌دهد که باید با `CompleteAuthChallenge` به آن جواب داد. hiddify-core آن را به شکل `OutboundInfo.auth_challenge` به اپ می‌فرستد و
  جوابش با RPC ‏`AnswerAuthChallenge` است؛ VPNی که پروکسیِ در حال استفاده از آن می‌گذرد، در `OutboundGroupList.detours` فهرست اصلی است. تا وقتی خطا رد شدن نام کاربری و رمز است، به‌جای این، همان‌ها را بپرسید.
- چالشی که `Browser` دارد (ورود یکپارچه) صفحه‌ای است که باید به کاربر نشان داد: `AuthChallenge.browser`، که جوابش `AuthBrowserResult` است. این صفحه
  نباید به VPNی برود که منتظر آن است: آن را از راه پروکسی HTTP در RPC ‏`SignInProxy` بار کنید، که تا پایان آن فراخوانی باز است.

## ساعت

- **`ntp.background` (hiddify-app#3013).** از سرور ساعت بعد از شروع پرسیده می‌شود، و مقدار اصلاح در فایل cache می‌ماند. hiddify-core آن را همراه `ntp.fallback_servers` تنظیم می‌کند. اصلاح تازه به بارگذاری مجدد یا راه‌اندازی دوباره نیاز ندارد: خروجی‌ها دوباره آزمون می‌شوند. اپ کاری ندارد. [ساعت پس‌زمینه](features/background-clock.md) را ببینید.

## تکه‌تکه کردن TLS

- **روش `sni` در `tls_fragment` و finalmask ‏`sni-fragment` (hiddify-core#304).‏** ‏ClientHello فقط تا پایان نام سرور بریده می‌شود، و جمع
  مکث‌ها حداکثر `max_delay` میلی‌ثانیه است. hiddify-core آن را برای `fragment-packets: "sni"` می‌فرستد، همراه
  `fragment-max-delay` (میلی‌ثانیه، 0 یعنی 150)، و برای پروکسی‌ای که لینکش این ماسک را دارد تکه‌تکه کردن کاربر را کنار می‌گذارد. اپ می‌تواند
  `sni` را در تنظیم بسته‌های fragment ارائه کند؛ هنوز این کار را نمی‌کند. [تکه‌تکه کردن TLS](features/tls-fragment.md) را ببینید.

## نویز UDP

- **finalmask ‏`noise` با `gen` و `count` (hiddify-core#317).** شروع یک جریان UDP را شبیه تماس یا QUIC می‌کنند، مثل Xray-core پروژهٔ
  GFW-knocker.‏ ‏ray2sing این ماسک را برای `wnoise=rtp` و `wnoise=srtp` در لینک `wireguard://` می‌نویسد. اپ تغییری لازم ندارد.
  [finalmask](features/transports/finalmask.md) را ببینید.
- **`port_rotation` در WireGuard (hiddify-core#317).** خاموش است، مگر لینکی `wrotation=` داشته باشد یا کانفیگ Xray واردشده‌ای آن را تنظیم کند. اپ تغییری
  لازم ندارد. [WireGuard](features/protocols/wireguard-hiddify.md) را ببینید.

## جعل SNI

- **finalmask ‏`ghost` و `tcp-reset` (hiddify-core#316).‏** ‏`tlsSettings.sniSpoof` و `sockopt.tcpReset` پروژهٔ GFW-knocker در کانفیگ Xray همین
  ماسک‌ها هستند (hiddify-core آن‌ها را در `fm=` لینک می‌نویسد).‏ ‏`ghost` به ClientHello یک‌تکه نیاز دارد، پس hiddify-core تکه‌تکه کردن TLS
  خودش را برای چنین پروکسی‌ای کنار می‌گذارد. با `tcp-reset` باز شدن اتصال یک تا چهار ثانیه طول می‌کشد، پس آزمونی که اتصال باز کند کند است و شاید timeout شود.
  در ویندوز، `tcp-reset` لازم دارد که کاربر Npcap را
  نصب کند؛ اپ می‌تواند این را بگوید. [finalmask](features/transports/finalmask.md) را ببینید.

- **finalmask ‏`decoy222`.‏** ‏`dialMode=Decoy222.<mode>` پروژهٔ patterniha در یک لینک همین ماسک است (ray2sing آن را می‌نویسد). به
  ClientHello یک‌تکه نیاز دارد، پس hiddify-core تکه‌تکه کردن TLS کاربر را برای چنین پروکسی‌ای کنار می‌گذارد. اپ کاری ندارد.
  [finalmask](features/transports/finalmask.md) را ببینید.

- **روش جعل fake-ttl (hiddify-core#257).‏** ‏`tls.spoof_method` (و گزینهٔ مسیریابی `tls_spoof_method`) مقدار `fake-ttl` را می‌پذیرد: ClientHello جعلی با TTL کوچک فرستاده می‌شود (`tls.spoof_ttl` / `tls_spoof_ttl`، پیش‌فرض 8) و هستهٔ سیستم‌عامل بایت‌های واقعی را به‌جای آن دوباره می‌فرستد. به root نیاز ندارد، ولی فقط لینوکس و اندروید آن را دارند: `tlsspoof.MethodSupported(method)` می‌گوید این سیستم می‌تواند یک روش را بفرستد یا نه، و `tlsspoof.MethodNeedsPrivilege(method)` می‌گوید دسترسی administrator/root لازم دارد یا نه. hiddify-core باید جعل را در اندروید با `fake-ttl` ارائه کند، و فقط برای روش‌های دیگر دسترسی مدیر بخواهد. `spoof_ttl` با روشی دیگر کانفیگ را رد می‌کند. ماسک TCP ‏`fake-ttl` در finalmask همین کار را روی هر خروجی TCP می‌کند. [جعل SNI بدون root](features/sni-spoof-fake-ttl.md) را ببینید.

## ساخت (Build)

- **sing-box v1.15.0-beta.6.** با v1.15.0-beta.4 به‌عنوان پایهٔ ادغام، merge شده است. آنچه hiddify-core و اپ باید تغییر دهند:
  - **الزامی:** WireGuard و Tailscale حالا ماژول‌های خود sing-box هستند، `sing-wireguard` و `sing-tailscale`. ‏`replace/wireguard-go`
    و `replace/tailscale` دیگر نیستند؛ فورک‌های `replace/sing-wireguard` و `replace/sing-tailscale` (`github.com/hiddify/`، شاخهٔ `main`)
    تازه‌اند. اولی گزینه‌های noise را دارد: `github.com/sagernet/wireguard-go/hiddify` حالا `github.com/sagernet/sing-wireguard/hiddify` است. در `go.mod` پروژه‌های hiddify-core و
    ray2sing، خط‌های `replace` برای `sing-wireguard` و `sing-tailscale` جای دو خط قدیمی را می‌گیرند. فورک `sing-tailscale` هنوز
    تغییری از خودش ندارد.
  - **الزامی:** ارجاع به خروجی‌ها از نوع `option.OutboundReference` است، نه رشته: `detour`، `final`، ‏`outbound` در یک قاعده،
    `download_detour`، و `outbounds` و `default` در selector یا URL test. در JSON، تگ ساده مثل قبل نوشته و خوانده می‌شود.
    `option.OutboundReferences(tags...)` و `option.OutboundTags(references)` فهرست‌ها را تبدیل می‌کنند. کدی که نام تگ را عوض می‌کند باید فقط `.Tag` را تنظیم کند:
    بقیه پارامترهای ارجاع‌اند.
  - کانفیگی که ارجاعی با پارامتر دارد (`peer` در WireGuard، ‏`exit_node` در Tailscale) hot reload نمی‌شود:
    `HotReload` همین را می‌گوید، و هسته باید دوباره شروع شود.
  - `capsule_include_context_id` در `masque-client` حالا `disable_capsule_context_id` است، با معنی برعکس. نام قدیمی هنوز
    خوانده می‌شود. با `"protocol": "cf-connect-ip"` (وارپ) context ID به‌طور پیش‌فرض کنار گذاشته می‌شود: وارپ روی HTTP/2 با آن هیچ داده‌ای نمی‌برد.
    endpoint ‏`warp` و خروجی `masque` این کار را خودشان می‌کنند و چنین گزینه‌ای ندارند.
  - شیءهای `derp_servers` در Tailcat با `host`، `ipv4`، `ipv6`، `derp_port` و `cert_name` هنوز خوانده می‌شوند، کنار فیلدهای تازهٔ `server` و `tls`.
  - تگ‌های ساخت `ts_omit_*` دیگر اثری ندارند.
  - هسته می‌تواند goroutineهایی را که بعد از توقف می‌مانند گزارش کند (`NewLeakReporter` در libbox)، در `crash_reports` با نام `leak.txt`. مثل
    گزارش‌های دیگر، کانفیگی در آن نیست.
- **زیرماژول‌ها (Submodules).** هسته حالا از شش فورک زیر `replace/` استفاده می‌کند که هر کدام یک git submodule روی شاخهٔ
  خودش است: `sing-wireguard` (main)، `sing-tun` (dev)، `gvisor` (go)، `amneziawg-go` (v5)، `sing-mux`
  (v5)، به‌علاوهٔ فورک‌های قبلی. `go.mod` و `test/go.mod` با `replace` به آن‌ها اشاره می‌کنند.
  **الزامی:** hiddify-core و هر ساخت CI یا gomobile باید زیرماژول‌ها را به‌صورت بازگشتی دریافت کند
  (`git submodule update --init --recursive`)، وگرنه ساخت به‌خاطر ماژول‌های ناموجود شکست می‌خورد.
- **فورک MasterDnsVPN.‏** ‏`replace/MasterDnsVPN` (ماژول `masterdnsvpn-go`، فورک
  `github.com/hiddify/MasterDnsVPN`، شاخهٔ `hiddify`) کلاینت خروجی `masterdns` است و یک
  API کتابخانه‌ای در `lib/` دارد. **الزامی:** `go.mod` در hiddify-core (و در ray2sing) به
  `replace masterdnsvpn-go => ./hiddify-sing-box/replace/MasterDnsVPN` نیاز دارد، مثل بقیهٔ فورک‌های
  `replace/`. برچسب ساخت (build tag) لازم ندارد.
- **فورک sing-openvpn.‏** ‏`replace/sing-openvpn` (ماژول `github.com/sagernet/sing-openvpn`، فورک
  `github.com/hiddify/sing-openvpn`، شاخهٔ `main`) به endpoint ‏`openvpn-server` می‌گوید هر آدرس تونل مال کدام کاربر
  است، برای آمار هر کاربر و قاعده‌های `auth_user`. **الزامی:** `go.mod` در hiddify-core به
  `replace github.com/sagernet/sing-openvpn => ./hiddify-sing-box/replace/sing-openvpn` نیاز دارد،
  مثل فورک‌های دیگر. کلاینت یک سرور OpenVPN با نام کاربری auth-user-pass خودش شمرده می‌شود (`AuthenticatedUsername` در نسخهٔ بالادستی؛
  جایگزینی با common name گواهی که ساخت‌های قبلی هیدیفای داشتند دیگر نیست)؛ پنلی که به همهٔ کاربران یک گواهی مشترک می‌دهد باید
  `duplicate_cn` را تنظیم کند، وگرنه هر کلاینت تازه جای نشست دیگری را می‌گیرد.
- **فورک sing-sstp.‏** ‏`replace/sing-sstp` (ماژول `github.com/sagernet/sing-sstp`، فورک
  `github.com/hiddify/sing-sstp`، شاخهٔ `hiddify`) ‏`path` دلخواه و سرور بدون TLS را اضافه می‌کند.
  **الزامی:** `go.mod` در hiddify-core به
  `replace github.com/sagernet/sing-sstp => ./hiddify-sing-box/replace/sing-sstp` نیاز دارد، و ray2sing به
  `replace github.com/sagernet/sing-sstp => ../hiddify-sing-box/replace/sing-sstp`، در همان تغییری
  که این نسخه را می‌گیرد. بدون آن، ساخت با `with_sstp` با این خطا متوقف می‌شود:
  `unknown field Path in struct literal of type "github.com/sagernet/sing-sstp".ClientOptions`.
- **وضعیت کلاینت OpenVPN و گواهی‌های نامعتبر.** endpoint ‏`openvpn-client` که کلاینتش
  دست کشیده (رد شدن نام کاربری و رمز با `auth-retry none`، یا گواهی نامعتبر سرور) حالا وضعیت failed دارد
  و خطایش خطای وضعیت است؛ hiddify-core آن را به شکل `error` پروکسی نشان می‌دهد.
  خطای گواهی نامعتبر با `peer-fingerprint AB:CD:…` تمام می‌شود (SHA-256 گواهی leaf، با حروف
  بزرگ و دونقطه): اپ می‌تواند اعتماد به آن را پیشنهاد دهد، با گذاشتن آن در `tls.peer_fingerprint` (64
  رقم hex کوچک) و حذف `tls.certificate`، همان‌طور که OpenVPN 2.6 سرور را با
  `peer-fingerprint` به‌جای `--ca` ثابت می‌کند. "peer fingerprint mismatch" در خطا یعنی گواهی
  ثابت‌شده عوض شده است.
- **ورودهای ردشدهٔ OpenVPN.‏** ‏`auth_refused_grace` در `openvpn-client` (پیش‌فرض 150 s، مقدار منفی آن را خاموش می‌کند): وقتی نام کاربری و رمزی رد شود
  که کمتر از این مدت پیش در همین پروسه نشستی داشته، به‌جای شکست قطعی دوباره امتحان می‌شود، چون سرور شاید
  هنوز آن نشست را بشمارد. hiddify-core مقدار `explicit_exit_notify` را 1 می‌گذارد، پس سرور نشست قدیمی را فوراً رها می‌کند.
- **برچسب‌های ساخت.** `with_masque` حالا در Makefile هسته و در Makefile ‏hiddify-core هست
  (کامیت `6bea470` در hiddify-core). چهار قابلیت تازه پشت برچسب‌هایی هستند که به‌طور پیش‌فرض **خاموش**اند:
  `with_kcp` (mKCP)، `with_sudoku` (Sudoku)، `with_bond` (Bond) و `with_call` (تونل تماس). کانفیگی
  که از یکی از این‌ها استفاده کند، تا وقتی برچسبش گذاشته نشده، با خطای "… is not included in this build" شکست می‌خورد.
  برای هر پلتفرم جدا تصمیم بگیرید که این‌ها را همراه بسته عرضه کنید یا نه؛ `with_call` یک پشتهٔ بزرگ WebRTC را با خودش می‌آورد. rmux برچسب
  لازم ندارد.
- **XDRIVE و برچسب‌های پیش‌فرض.** قرار بود برچسب‌های پیش‌فرض Makefile هسته شامل
  `with_sudoku`، `with_call`، `with_bond` و `with_kcp` باشند، ولی با `/` به هم وصل شده بودند و برای همین هیچ‌کدام از
  این چهار ساخته نمی‌شد؛ حالا با ویرگول جدا شده‌اند و `with_xdrive` (ترنسپورت XDRIVE) هم
  اضافه شده است. `PROTOCOL_TAGS` در hiddify-core هم `with_xdrive` را دارد. پروفایلی با
  `"transport": {"type": "xdrive"}` بدون آن با خطای "XDRIVE is not included in this build" شکست می‌خورد.
- **Go 1.27 لازم است.** Xray-core v26.10.31، که finalmask و XDRIVE از آن استفاده می‌کنند، به Go 1.27 نیاز دارد، پس
  `go.mod` و `test/go.mod` حالا `go 1.27` می‌گویند. هر ساخت CI و gomobile باید از Go 1.27.3 یا
  جدیدتر استفاده کند. (باینری‌های دارای Psiphon که با Go 1.27 ساخته می‌شدند در شروع کرش می‌کردند؛ در `bb18926a9` درست شد.)
- **فورک uTLS.‏** ‏`github.com/metacubex/utls` در `go.mod` و `test/go.mod` با `github.com/Leadaxe/utls-lx` جایگزین
  شده است. اثر انگشت `firefox` حالا Firefox 148 است و `safari` ‏Safari 26.3؛‏ ‏`chrome` (و `hellochrome_auto` در Xray) ‏Chrome 155 است، مثل Xray از v26.11.9،
  که TSPU هنوز آن را هدف نگرفته است. در کانفیگ‌ها چیزی لازم نیست عوض شود.
- **مبهم‌سازی `webrtc` در Hysteria2.** پروفایل حالا می‌تواند `"obfs": {"type": "webrtc"}` داشته باشد، از یک لینک (`obfs=webrtc`)، کانفیگ Clash یا JSON ‏sing-box. در اپ چیزی
  برای تنظیم نیست. [Hysteria2 به شکل تماس WebRTC](features/protocols/hysteria2-webrtc.md) را ببینید.
- **Xray-core v26.12.31.‏** ‏finalmask و XDRIVE حالا از Xray v26.12.31 (`b1ed35bdafa1`) استفاده می‌کنند، با libxray v1.261231.0 در
  hiddify-core. ‏`replace` مربوط به `github.com/xtls/xray-core` در hiddify-core باید همان کامیت `hiddify/xray-core` را نام ببرد که این
  ماژول نام می‌برد. تازه‌ها: finalmask ‏`tsudoku`؛‏ ‏`endpoint`، سرویس `db` و `s3.prefix` در XDRIVE. ‏Xray ماسک `sudoku` را برداشته، این فورک نگهش می‌دارد.
  کانفیگ‌های قدیمی XDRIVE همان معنی قبل را دارند.
- **XHTTP روی HTTP/2 شبیه Firefox یا Safari می‌شود وقتی اثرانگشت uTLS مال آن‌هاست.** چیزی برای تنظیم نیست. `User-Agent` در `headers`
  نگه داشته می‌شود.
- **Xray-core v26.12.22.‏** ‏finalmask، KCP و XDRIVE حالا از Xray v26.12.22 (`cb0b20ee851d`) استفاده می‌کنند، با
  libxray v1.261222.0 در hiddify-core. ماسک‌های تازه: `turn` و `proxy-protocol`.
- **XHTTP روی HTTP/2 شبیه Chrome است.** همیشه، بدون چیزی برای تنظیم. بدون `User-Agent` در
  `headers`، درخواست‌ها همهٔ headerهای یک `fetch()` کروم را دارند. گزینهٔ تازهٔ `h2_params` (همان
  `h2Params` در Xray) که ray2sing آن را از `extra` لینک می‌خواند. پنجرهٔ 6 MB برای هر stream، مثل کروم،
  یک دانلود را سریع‌تر می‌کند، و وقتی برنامه‌ها کند می‌خوانند تا نصف بیشتر از 4 MB قبلی حافظه می‌گیرد؛
  نه در iOS، که آنجا پنجره‌ها تابع مقدار خوانده‌شده‌اند.
- **XDRIVE با Mux.Cool کار می‌کند.** همیشه، بدون چیزی برای تنظیم؛ خروجی VLESS با `flow` روی `xdrive`
  حالا خطای کانفیگ است. روی Google Drive، کلاینت و سروری که یکی قبل و دیگری بعد از این
  به‌روزرسانی است همدیگر را پیدا نمی‌کنند: هر دو را به‌روز کنید.
- **Xray-core v26.11.9.‏** ‏finalmask، KCP و XDRIVE از Xray v26.11.9 (`676eaf66f8f0`) استفاده می‌کردند.
  hiddify-core باید `github.com/xtls/libxray` را به نسخه‌ای ببرد که روی همان کامیت Xray ساخته شده، وگرنه
  `./v2/...` دیگر کامپایل نمی‌شود.
- **Tailscale.‏** ‏hiddify-core دوباره با `with_tailscale` ساخته می‌شود، با تگ‌های `ts_omit_*` بالادستی
  (hiddify-app#2839)، بعد از آنکه `573719dd5` آن را کنار گذاشته بود. hiddify-core ‏tailnet را به
  endpoint مسیریابی می‌کند، به‌جای اینکه آن را به‌عنوان پروکسی ارائه کند، مگر اینکه `exit_node` داشته باشد.

- **sing-box v1.15.0-beta.1.** فورک حالا روی v1.15.0-beta.1 بالادستی است، merge شده (نه rebase)
  با alpha.16 به‌عنوان پایهٔ ادغام، چون بالادستی تاریخچه‌اش را بعد از alpha.16 بازنویسی کرد. `sing`،
  `sing-tun`، `sing-openvpn` و `tailscale` زیر `replace/` نسخه‌های تازهٔ بالادستی را روی شاخه‌های
  `-beta1` ادغام کردند (`v5-beta1`، `dev-beta1`، `main-beta1`، `dev-beta1`)؛ `sing-mux`، `sing-vmess`،
  `wireguard-go`، `quic-go` و `gvisor` همان قبلی ماندند. آنچه hiddify-core و اپ باید تغییر دهند:
  - **الزامی:** `libbox.PlatformInterface` یک متد تازه دارد، `UnderAppStore() bool`
    (وقتی true باشد، sing-box ‏`loopback_address` در TUN را رد می‌کند). ‏`MobilePlatformInterface` در
    hiddify-core آن را منتقل می‌کند، و `PlatformInterfaceWrapper` اپ در اندروید
    و `ExtensionPlatformInterface` در iOS و macOS آن را پیاده می‌کنند، همراه کتابخانهٔ تازهٔ
    هسته.
  - پیدا کردن پروسه حالا سطح دارد (`process.FindLevel`): قاعده‌های مالک (`package_name`، `user`)
    دیگر مسیر پروسه‌ها را نمی‌خوانند. در لینوکس دسکتاپ هنوز می‌خوانند، چون شناسهٔ برنامهٔ Flatpak،
    که به‌عنوان نام بسته مطابقت داده می‌شود، از آن‌ها می‌آید (`hNeedProcessPaths`).
  - کلاینت‌های HTTP/2 (V2Ray HTTP، gRPC lite، پروکسی HTTP) حالا از HTTP/2 خود net/http استفاده می‌کنند و
    handshake ‏TLS را هنگام برقراری اتصال انجام می‌دهند: کلاینت و سروری که ALPN مشترک ندارند، همان هنگام برقراری شکست می‌خورند.
  - UoT سرآیندش را جلوی داده می‌نویسد: نویسندهٔ بسته باید فضای جلویی را که اتصال
    می‌خواهد خالی بگذارد (`N.CalculateFrontHeadroom`)، همان‌طور که `bufio.CopyPacket` می‌کند.
  - ماژول تازهٔ بالادستی: `github.com/sagernet/sing-ikev2`.

- **sing-box v1.15.0-alpha.16.** فورک حالا روی v1.15.0-alpha.16 بالادستی است، و فورک‌های
  زیر `replace/` روی نسخه‌های متناظر بالادستی‌اند (`sing`، `sing-tun`، `sing-mux`، `sing-vmess`،
  `wireguard-go`، `quic-go` و `tailscale` روی شاخه‌های تازهٔ `-alpha16`). آنچه hiddify-core باید
  تغییر دهد:
  - **الزامی:** sing-tun ‏`tun.Options.AutoRedirectTProxyMark` و
    `DefaultAutoRedirectTProxyMark` را حذف کرد؛ نشان TPROXY حالا از نشان‌های input،
    output و reset در auto_redirect به دست می‌آید. ‏`v2/hcore/leftovers.go` در hiddify-core این سه نشان را ثبت می‌کند
    (`input_mark`، `output_mark`، `reset_mark`)، به‌جای `tproxy_mark`.
  - `adapter.Referrer.References()` مقدار `(outbounds, dnsServers)` را برمی‌گرداند، و endpoint باید
    `IsEndpoint()` داشته باشد (`endpoint.Adapter` را embed کنید).
  - **الزامی:** `github.com/xchacha20-poly1305/sing-trusttunnel` حالا یک فورک است،
    `replace/sing-trusttunnel` (شاخهٔ `hiddify`، روی `3bafeabed757` بالادستی، که از
    API تازهٔ sing-quic پیروی می‌کند). بالادستی اطلاعات ورود را به `Authorization` برد و سرورهای 5.9.x
    آن را رد می‌کنند؛ فورک دوباره `Proxy-Authorization` می‌فرستد. hiddify-core به
    `replace github.com/xchacha20-poly1305/sing-trusttunnel => ./hiddify-sing-box/replace/sing-trusttunnel` نیاز دارد.
  - کانفیگ ECH یک خروجی اول از راه resolver مستقیم جستجو می‌شود:
    `domain_resolver` خودش، وگرنه `route.default_domain_resolver` (در بالادستی، جستجو با قاعده‌های DNS
    ممکن بود منتظر همان پروکسی‌ای بماند که به آن نیاز دارد). وقتی آن شکست بخورد یا بدون کانفیگ ECH جواب دهد،
    از سرور نهایی DNS (همان DNS ‏remote در hiddify-core) پرسیده می‌شود. هنوز هیچ‌وقت از cache ‏DNS خوانده نمی‌شود،
    و حداکثر 10 دقیقه نگه داشته می‌شود.

## کانفیگی که اپ می‌سازد

- **الزامی: WARP با id و auth_token.** پروفایل `warp` که با `id` و `auth_token` داده شده، حالا
  به `private_key` (کلید خود دستگاه) نیاز دارد؛ بدون آن، endpoint هنگام شروع شکست می‌خورد. قبلاً
  بدون کلید شروع می‌شد و هیچ‌وقت کار نمی‌کرد.
- **پروفایل ناقص وارپ کنار گذاشته می‌شود.** endpoint ‏`warp` که پروفایل WireGuard خودش
  (`private_key`، `interface`، `peers`) نمی‌تواند تونلی اجرا کند، باز هم بار می‌شود. چنین پروفایلی
  کلید خصوصی، peer، کلید عمومی peer، آدرس تونل، یا آدرس و پورت peer ندارد (از
  پروفایل یا از `server` و `server_port`).‏ ‏endpoint هشداری در لاگ می‌نویسد که می‌گوید چه چیزی
  کم است ("WARP:‏ ‏the profile in the config is incomplete and is not used (…)")، از آن
  پروفایل استفاده نمی‌کند، و مثل endpoint ‏`warp` بدون پروفایل ادامه می‌دهد: دستگاه ذخیره‌شده‌ای از
  مجموعه برمی‌دارد، یا دستگاه تازه‌ای ثبت می‌کند. پس کلیدی که در چنین پروفایلی نوشته شده، کلید در حال استفاده نیست.
  از hiddify-core چیزی لازم نیست. هر جا بتواند تشخیص دهد پروفایلی که می‌سازد ناقص است
  (کانفیگ WireGuard به وارپ بدون `address`)، کنار گذاشتن پروفایل همان نتیجه را بدون
  هشدار می‌دهد.
- **الزامی: AmneziaWG روی endpoint ‏wireguard.‏** ‏endpoint ‏`wireguard` که بلوک `awg` دارد، حالا
  بارگذاری نمی‌شود ("use type awg")؛ قبلاً این بلوک نادیده گرفته می‌شد و اتصال WireGuard ساده بود.
  برای AmneziaWG، ‏`"type": "awg"` بسازید، یا یک endpoint ‏`warp` با بلوک `awg`.
- **الزامی: stampهای sdns.** سرور `sdns` فقط stampهای DNSCrypt را می‌پذیرد و حالا هنگام بارگذاری کانفیگ،
  stamp از نوع DoH، DoT یا ساده را رد می‌کند. آن stampها را به سرورهای `https`، `tls` یا `udp`
  تبدیل کنید.
- **SSH و UDP.** خروجی SSH فقط با `udp_over_tcp` ‏UDP را ارائه می‌کند؛ بدون آن، UDP به
  خروجی دیگری می‌رود. اگر UDP باید از SSH برود، `udp_over_tcp` را بگذارید. در ورودی SSH،
  `host_key_algorithms` و `network` حالا اثر دارند.
- **حالت XHTTP.** حالت خالی یا `auto` حالا مثل کلاینت Xray رفتار می‌کند: `stream-one` روی REALITY،
  `stream-up` روی REALITY با `download` جدا، و در بقیهٔ موارد `packet-up`. قبلاً کلاینت
  همیشه از `packet-up` استفاده می‌کرد و حالت خالی خطا بود. کانفیگ‌هایی که به `packet-up` روی
  REALITY تکیه داشتند، باید آن را صریح بنویسند.
- **tls_fragment در بلوک tls.** هسته حالا `tls_fragment` ای را که داخل بلوک `tls` یک
  خروجی نوشته شده، به dialer منتقل می‌کند (مگر اینکه dialer خودش یکی داشته باشد). وصله‌ای که hiddify-core روی کانفیگ
  می‌زند و همین کار را می‌کند، می‌تواند بماند یا حذف شود.
- **REALITY و ML-DSA-65.** خروجی‌ها `tls.reality.mldsa65_verify` دارند (`pqv` در لینک‌های Xray)، و ورودی‌ها
  `tls.reality.mldsa65_seed`. صفحهٔ یک سرور می‌تواند بگوید که در این حالت سایت استتار باید گواهی‌هایی بزرگ‌تر
  از 3500 بایت داشته باشد.
- **REALITY و تکه‌تکه کردن.** `tls.fragment` و `tls.record_fragment` حالا با REALITY کار می‌کنند.
  hiddify-core تکه‌تکه کردن را برای نودهای REALITY رد می‌کند؛ این رد کردن می‌تواند حذف شود. گزینهٔ تازهٔ
  `tls.reality.key_share` (`""`، `hybrid`، `classical`) در دسترس است؛ سرورهای Xray 26.9.8 و جدیدتر
  `classical` را رد می‌کنند. `auto` وقتی handshakeهای hybrid
  جوابی نمی‌گیرند، برای هر سرور یک بار classical را امتحان می‌کند و نتیجه را در به‌روزرسانی‌های اشتراک و (با فایل cache)
  بعد از راه‌اندازی دوباره نگه می‌دارد. `key_share` تنظیم‌نشده تا 2027-03-15 برابر `auto` است و از آن به بعد `hybrid` (تغییر غروب‌دار
  `reality_classical_key_share`، پایین‌تر)؛ لینک‌ها هنوز می‌توانند `keyshare=` داشته باشند. دو
  اتصال اول به یک سرور در شبکه‌ای که ClientHello بزرگ را دور می‌ریزد هنوز شکست می‌خورند، پس یک URL test
  یا تلاش دوباره کمک می‌کند این آزمون پیش از آنکه کاربر متوجه شود انجام شود.
- **تغییرهای غروب‌دار.** ‏`adapter.SunsetWarnings(box.Outbound(), tag, now)` فهرست
  [تغییرهای غروب‌داری](features/sunset.md) را می‌دهد که یک خروجی الان از آن‌ها استفاده می‌کند و هشدارشان شروع شده است (id،
  `WarnFrom`، `RemoveAt`).‏ ‏hiddify-core آن‌ها را در `OutboundInfo.needs_upgrade` می‌فرستد؛ اپ هشدار می‌دهد
  که سرور آن پروکسی باید به‌روز شود، برای هر id شناخته‌شده متن خودش را دارد، و هر id دیگر را با
  یک متن کلی و `RemoveAt` آن نشان می‌دهد.
- **ترفندهای TLS.‏** ‏`tls.tls_tricks` (SNI با حروف بزرگ و کوچک درهم، افزونهٔ padding) حالا برای کلاینت‌های uTLS کار می‌کند؛
  padding همراه اثر انگشت `random` خطای کانفیگ است.
- **Balancer.** وقتی `delay_acceptable_ratio` تنظیم نشده یا 0 باشد، حالا پیش‌فرضش 2 است (اپ همین حالا هم 2
  می‌فرستد). با `interrupt_exist_connections`، استراتژی‌های hashing فقط وقتی اتصال‌ها را قطع می‌کنند که
  مجموعهٔ اعضای قابل استفاده عوض شود، نه در هر دور آزمون.
- **اتصال‌های Balancer پایدارند.** `lowest-delay` حالا به `tolerance` (اگر تنظیم نشده باشد 50 ms؛
  hiddify-core مقدار 20 را می‌فرستد، با `tolerance_ratio` 0.3، پس قاعده بیشتر نسبی است) و
  `tolerance_ratio` (اگر تنظیم نشده باشد یک‌دهم تأخیر عضو انتخاب‌شده) احترام می‌گذارد،
  و عضوش را نگه می‌دارد تا وقتی که عضو دیگری بیش از بزرگ‌ترِ این دو سریع‌تر باشد، یا خودش در یک
  آزمون شکست بخورد. اتصال‌ها فقط برای عضوی که از کار افتاده بسته می‌شوند (اتصال‌های خود آن عضو)، و یک بار، 30
  ثانیه بعد از شروع، برای اعضایی که آزمون‌های اول کنارشان گذاشتند. عضو سریع‌تر فقط اتصال‌های
  تازه را می‌گیرد، پس `interrupt_exist_connections:‏ ‏true` دیگر در هر دور آزمون تماس‌ها یا دانلودها را قطع
  نمی‌کند. balancer از نتیجه‌های cache شروع می‌کند، و دور اول، سریع‌ترین عضو
  cache را اول آزمون می‌کند.
- **`failover_delay` در متعادل‌کننده.** اتصالی که عضو انتخاب‌شده در این مدت باز نکند، یا نتواند باز کند،
  از راه بهترین عضو دیگر هم باز می‌شود. اگر تنظیم نشود خاموش است؛ hiddify-core مقدار 4 s می‌فرستد، برای حداکثر 3
  عضو (`failover_members`)، و عضوی که 5 اتصال پشت سر هم را از دست بدهد که دیگران حمل کردند
  (`failover_invalid_after`)، در پس‌زمینه با همان سایت‌های ناموفق آزمون می‌شود، و فقط اگر این آزمون شکست بخورد 10 دقیقه کنار گذاشته می‌شود؛ ping آن همچنان همان‌طور که اندازه گرفته شده نشان داده می‌شود. عضوی
  که گاه‌به‌گاه 5 اتصال از 20 اتصال آخرش را از دست داده هم 10 دقیقه کنار گذاشته می‌شود، هرچند ping آن جواب بدهد. در حالت‌های خودکار،
  hiddify-core دست‌کم 3 پروکسی را در حال استفاده نگه می‌دارد، حتی با `keep-top` برابر 1 یا 2. با
  `site_failures` (در hiddify-core برابر 2)، سایتی که مدام از راه عضو خودش شکست می‌خورد، به مدت `site_retry_after`
  از راه عضو دیگری می‌رود. در اپ چیزی برای تغییر نیست.
- **استراتژی `pool` در Balancer.‏** ‏`strategy: "pool"` همراه `pool` و `sticky_hash` مجموعهٔ ثابتی از
  جایگاه‌ها با کلیدهای چسبنده می‌دهد که وقتی عضو دیگری از کار بیفتد جابه‌جا نمی‌شوند (`round_robin` در lx).
  `tolerance` و `tolerance_ratio` اجازه می‌دهند عضو سریع‌تری از بیرون یک جایگاه را بگیرد، مثل lowest-delay؛
  اگر تنظیم نشده باشند، اولین اعضای سالم جایگاه‌هایشان را نگه می‌دارند، برای همین hiddify-core آن‌ها را فقط برای
  گروه lowest-delay می‌فرستد. `sticky_hash` کلید `sticky-sessions` هم هست.
- **failover در URL test.** عضو failover که دو بار پشت سر هم بیش از 2 برابر کندتر از سریع‌ترین
  عضو دیگر باشد، حالا به نفع عضوی که بیش از 1.5 برابر سریع‌تر است کنار گذاشته می‌شود.
- **پروکسی‌ای که لمس یا انتخاب شده فوراً جواب می‌دهد.** خروجی‌ای که انتخابِ یک گروه به آن می‌رسد،
  پیش از دور اول و دوباره وقتی انتخاب جابه‌جا می‌شود آزمون می‌شود؛ آزمونی که درخواست شده، فوراً کنار
  دور اجرا می‌شود، در یک تلاش با چند نشانهٔ زمانی (`experimental.monitoring.on_demand_timeouts`،
  به‌طور پیش‌فرض 2 s، 4 s، 10 s): اگر جوابی نیاید، اپ پروکسی را در 2 s در حال آزمون می‌بیند
  (`url_test_delay` برابر 0، همان ظاهر آزمون‌نشده) و دوباره در 4 s، و بعد جواب را،
  هر قدر هم دیر برسد؛ 10 s مهلت نهایی است. هر دو خبر در `OutboundsHistory("")` با نشان `Tentative`
  می‌آیند: آزمون هنوز در حال اجراست، پس وضعیت اتصال hiddify-core آن‌ها را
  در انتظار (WAITING) می‌گیرد، نه پروکسی شکست‌خورده. یک پروکسی یک بار
  ping می‌شود و تلاش ناموفق دوباره امتحان نمی‌شود. لمس در حالی که پروکسی در حال آزمون است، به‌جای ping دوم به همان آزمون می‌پیوندد،
  و انتخابی که در 30 ثانیهٔ اخیر (`retest_gap`) اندازه گرفته شده، دوباره آزمون نمی‌شود. pingی که از
  اجرای قبلی cache شده، چیزی را تعیین نمی‌کند و نمایش داده نمی‌شود: فقط اعضا را تا رسیدن pingهای واقعی
  مرتب می‌کند، و فهرست پروکسی‌های اپ بر اساس `sort_delay` مرتب می‌شود که آن را دارد، در حالی که
  `url_test_delay` برای آن 0 می‌ماند. hiddify-core ‏`tolerance` گروه‌های
  lowest-delay را 20 ms و `tolerance_ratio` را 0.3 می‌گذارد: مقدار مطلق 100 ms
  عضوی با 59 ms را به عضوی با 25 ms ترجیح می‌داد. خط‌های لاگ `MONITORING` و `LOWEST` می‌گویند هر
  آزمون چرا اجرا شد و گروه چه تصمیمی گرفت. hiddify-core تگ‌های پروکسی یک پروفایل را در
  به‌روزرسانی‌هایش ثابت نگه می‌دارد (پروکسی تغییرنکرده تگ قبلی‌اش را نگه می‌دارد، هر جای فهرست که باشد)،
  پس hot reload بعد از به‌روزرسانی اشتراک، پروکسی‌های تغییرنکرده و pingهایشان را نگه می‌دارد و
  فقط آنچه عوض شده را آزمون می‌کند؛ keep top انتخابش را تا وقتی همهٔ پروکسی‌های نگه‌داشته‌شده تغییر نکرده‌اند و هیچ‌کدام
  timeout نشده‌اند نگه می‌دارد. پروکسی‌ای که در این اجرا کار کرده، از نشانهٔ اول رد می‌شود: در جواب کند،
  pingش را نگه می‌دارد، به‌جای اینکه بعد از یک ثانیه چشمک بزند و در دسترس‌نبودن نشان داده شود. پروکسی‌ای که فقط
  ping اجرای قبلی را دارد و به نشانهٔ اول نمی‌رسد، شاید اتصال‌های تازه را به دیگری واگذار کند، ولی
  متعادل‌کننده اتصال‌های بازش را فقط وقتی می‌بندد که آزمونش با شکست تمام شود. تأخیر پیش از جستجوی IP
  منتشر می‌شود،
  پس IP بعد از ping می‌رسد. چیزی برای تنظیم نیست؛ پیش‌فرض‌های هسته همین‌هاست.
- **OOM killer در network extension ‏iOS.** هسته‌ای که سرویس خودش را می‌سازد (نه
  command server)، ‏`libbox.OOMKillerOptions()` را به `daemon.ServiceOptions` می‌دهد، در context هر شروع یک
  `oomkiller.NewRecorder(libbox.OOMRecorderOptionsFor(...))` برای هر پروسه ثبت می‌کند،
  و بعد از Setup، ‏`libbox.PromoteOOMDraft()` را صدا می‌زند؛ hiddify-core این کار را در iOS می‌کند، با
  `OomKillerEnabled` و نسخهٔ اپ در `SetupOptions`. بعد از آن `SetMemoryLimit` سقف OOM
  killer را نگه می‌دارد (40 MB از 50). ‏`oom_reports/` در zip عیب‌یابی می‌رود. در ساخت‌های کم‌حافظه
  (iOS)، اتصال رله‌شدهٔ پرکار دیگر به دسته‌های بافر 64 KB نمی‌رود، و اتصال بیکار
  هیچ بافری نگه نمی‌دارد. OOM killer تا وقتی حافظه کافی است هر 10 s به آن نگاه می‌کند، و وقتی dynbuf، که
  هنگام جابه‌جایی داده آن را می‌خواند، یا هشداری از iOS ببیند حافظه تقریباً پر است، فوراً. از 40 MB به بالا، تا وقتی
  حافظه رشد می‌کند ده بار در ثانیه و وقتی رشد نمی‌کند دو بار در ثانیه نگاه می‌کند. runtime زبان Go همیشه آنجا 2 MB جا برای garbage دارد، پس
  پروسه ممکن است تا 47.5 MB نگه دارد.
- **پنجره‌های دریافت HTTP/2 در iOS و دستگاه‌هایی با حداکثر 512 MB حافظه (روترها، containerها).** تابع مقدار
  خوانده‌شده و فشار حافظهٔ OOM killer هستند (`hiddify/h2window`)، برای gRPC هم. چیزی برای تنظیم نیست.
- **دانلودهای متوقف‌مانده وقتی جلوی بقیه را بگیرند بسته می‌شوند.** در iOS و دستگاه‌هایی با حداکثر 512 MB، پنجره‌های
  پروتکل‌های QUIC، ‏yamux و WireGuard هم تابع مقدار خوانده‌شده‌اند. streamی که کسی نمی‌خواند، وقتی حافظه کم
  است بعد از 1 s بسته می‌شود، و وقتی فقط جلوی بقیه را گرفته بعد از 5 s (در smux روی همهٔ دستگاه‌ها). اپ یک اتصال بسته‌شده می‌بیند، و پخش‌کننده‌ها
  اتصال تازه‌ای باز می‌کنند. چیزی برای تنظیم نیست.
- **آپلود روی QUIC تابع حافظه است.** روی همان دستگاه‌ها، آنچه کلاینت QUIC فرستاده و سرور هنوز تأیید نکرده، پنجره‌ای
  در dynbuf دارد (`hiddify/quicsend`): از 512 KB، و تا وقتی آپلود را سریع‌تر کند هر بار دو برابر، حداکثر 8 MB. پس
  `up_mbps` در Hysteria2 که خیلی بیشتر از توان خط باشد دیگر حافظه را پر نمی‌کند. ShadowQUIC، Naive و Psiphon ‏QUIC خودشان را
  دارند و تغییری نکرده‌اند. چیزی برای تنظیم نیست.
- **بافرها تابع حافظهٔ آزادند.** بافرهایی که از [dynbuf](https://github.com/hiddify/dynbuf) استفاده می‌کنند از 256 KB شروع می‌شوند، یا از 64 KB وقتی تعداد زیادی
  حافظه را شریک‌اند؛ تا وقتی جلوی اتصال را می‌گیرند دو برابر می‌شوند، در شبکهٔ کند نصف می‌شوند، و نیمی از
  حافظهٔ آزاد را شریک‌اند (حداکثر 64 MB). وقتی یک‌چهارم از آن بگذرند، همه نصف می‌شوند؛ وقتی تقریباً چیزی آزاد نیست
  (5 MB، یا یک‌دهم سقف پروسه اگر کمتر باشد) همه به 64 KB برمی‌گردند. با سرویس `oom-killer`
  که `memory_limit` دارد، همان سقف حساب می‌شود، یا سقف خود Go اگر پایین‌تر باشد، بدون garbage؛ تا یک‌سوم
  آن مال بافرهاست، تا وقتی بقیه جای کافی بگذارند. بدون آن، حافظهٔ آزاد سیستم یا container حساب می‌شود. چیزی
  برای تنظیم نیست؛ بافر تازه فقط به `dynbuf.Shared.NewSize` نیاز دارد.
- **اتصال‌های گیرکرده زیر فشار حافظه.** در ساخت‌های کم‌حافظه، OOM killer پیش از بازنشانی شبکه،
  اتصال‌هایی را می‌بندد که برنامه‌شان چیزی برنمی‌دارد (ویدیوی متوقف‌شده). گزینهٔ
  `stalled_timeout` سرویس `oom-killer` (10s) می‌گوید بعد از چه مدت؛ مقدار منفی آن را خاموش می‌کند.
- **سطح لاگ تازه hot reload می‌شود.** کانفیگی که فقط `log.level` را تغییر می‌دهد حالا hot reload می‌شود
  (`HotReloadResult.LogLevel`): سطح پرجزئیات «گزارش مشکل»، پایان آن، یا سطحی که در
  صفحهٔ لاگ‌ها انتخاب شود، دیگر هسته و VPN را دوباره راه‌اندازی نمی‌کند. بقیهٔ `log` (output، timestamp،
  disabled) هنوز راه‌اندازی دوباره لازم دارد.
- **کاربران بدون قطع بقیه hot reload می‌شوند.** کانفیگی که فقط `users` یک
  ورودی یا `openvpn-server`، یا `peers` یک سرور `wireguard` یا `awg` را تغییر دهد، آن را در حال اجرا نگه می‌دارد
  (`HotReloadResult.Users`؛ قبلاً در `Inbounds.Replaced` یا `Outbounds.Replaced` بود). برای
  سرور: همهٔ کانفیگ را دوباره با `HotReload` بفرستید، یا به `srun` ‏`SIGHUP` بدهید، و
  `experimental.v2ray_api.stats.all_users` را تنظیم کنید، چون تغییر `stats.users` هنوز راه‌اندازی دوباره لازم دارد. اینکه
  کدام پروتکل‌ها می‌توانند و کدام‌ها جایگزین می‌شوند: [کاربران زنده](features/live-users.md). کلاینت‌ها
  کاری ندارند.
- **خط‌های لاگ با سطحشان، در هر سطح.** ‏`daemon.PlatformHandler` که
  `WriteMessage(level log.Level, message string)` را هم دارد (`daemon.LevelMessageWriter`)، همهٔ خط‌های
  لاگ را می‌گیرد، در هر سطح و بیرون از حالت debug هم، همراه سطحشان؛ handler بدون آن،
  مثل قبل، فقط در حالت debug و از راه `WriteDebugMessage` می‌گیرد. handler خودش آن‌ها را
  بر اساس سطح فیلتر می‌کند. خطی که با `log.ContextWithoutPlatformWriters(ctx)` ثبت شود به فایل و
  کنسول می‌رود ولی به پلتفرم نه: برای خط‌های خود پلتفرم، که از پیش نشانشان می‌دهد.
  hiddify-core این خط‌ها را با `LogType.SINGBOX` به اپ می‌فرستد (hiddify-app#2732).
- **چرخش لاگ.** ‏`log.output_max_size` (با `output_keep`، پیش‌فرض 3) به هر اجرا فایل خودش را
  می‌دهد و فایل‌های قبلی را zipشده کنار آن نگه می‌دارد، `box-<UTC time>.zip`، همه با هم زیر این
  اندازه. بدون آن، فایل مثل بالادستی بی‌پایان بزرگ می‌شود: hiddify-core آن را تنظیم می‌کند، و zipها را
  برای گزارش عیب‌یابی می‌خواند. [چرخش لاگ](features/log-rotation.md) را ببینید.
- **گزارش‌های crash جای کمتری می‌گیرند.** ‏`go.log` هر crash تا 2 MB نگه داشته می‌شود، از ابتدایش (علت
  اول می‌آید، بعد همهٔ goroutineها)، و هر نوع گزارش در مجموع تا 10 MB، نه 64.
- **فاصله، مهلت بیکاری و اندازه‌گیری jitter در پایش hot reload می‌شوند.** کانفیگی
  که `experimental.monitoring.interval`، `idle_timeout` یا `measure_jitter` را تغییر دهد hot reload می‌شود
  (`HotReloadResult.MonitoringSchedule`) و روی پایشِ در حال اجرا تنظیم می‌شود
  (`OutboundMonitoring.SetSchedule`): عوض کردن هدف انتخاب خودکار (از سریع‌ترین به بازی، فاصلهٔ
  1 دقیقه و jitter می‌گذارد) دیگر هسته را دوباره راه‌اندازی نمی‌کند و اتصال‌هایش را نمی‌اندازد
  (hiddify-app #2522). روشن کردن jitter همهٔ خروجی‌ها را فوراً دوباره آزمون می‌کند. گزینه‌های دیگر
  پایش هنوز راه‌اندازی دوباره لازم دارند، جز `transfer_check` که به همین شکل hot reload می‌شود.
- **بررسی انتقال یک گزینهٔ پایش است، و تا فرستاده نشود خاموش است.** ‏`experimental.monitoring.
  transfer_check` با `endpoints` و `upload_bytes`، `download_bytes` یا هر دو، باعث می‌شود سریع‌ترین
  اعضای هر گروه بعد از هر دور این حجم‌ها را حمل کنند (حجم‌ها پیش‌فرض ندارند: 0 آن
  جهت را رد می‌کند، هر دو 0 یعنی خاموش)؛ بعد متعادل‌کننده، همین که یک عضو موفق شد، عضوی را که شکست خورده
  پشت بقیه می‌گذارد. این کار در هر دور داده مصرف می‌کند، پس اپ باید آن را به انتخاب
  کاربر بگذارد. نتیجه در `URLTestHistory.Transfer` و زمانش در `TransferAt` است (ذخیره نمی‌شود، در
  clash API نیست)؛‏ ‏hiddify-core هر دو را در `OutboundInfo.transfer_check` به اپ می‌فرستد.
- **رتبه‌بندی با سرعت انتقال.** با `concurrency: 1` در بررسی انتقال و `transfer_weight` در
  متعادل‌کننده، عضوی انتخاب می‌شود که حجم‌های بررسی را سریع‌تر جابه‌جا کند؛ زمانش در
  `URLTestHistory.TransferTime` است (ms، ذخیره نمی‌شود). حجم‌ها باید برای اندازه‌گیری به قدر کافی بزرگ باشند (حدود
  512 KiB دانلود)، که در هر دور برای هر نامزد همین قدر داده مصرف می‌کند (hiddify-app #2939). با `rest`، بین دو بررسی
  خط برای کاربر خالی می‌ماند؛ hiddify-core برای هدف سرعتش `2` می‌فرستد، در اپ چیزی برای تغییر نیست
  (hiddify-app #3178).
- **بررسی شکست یک گزینهٔ پایش است، و تا فرستاده نشود خاموش است.** ‏`experimental.monitoring.
  failure_check` (`failures`، `window`، `min_interval`؛ وقتی 0 باشند 5، 30s، 30s) باعث می‌شود مسیریاب
  سرنوشت هر اتصال از راه یک خروجی را به پایش گزارش کند (`adapter.DialObserver`):
  با اولین بایت مقصد «جواب‌گرفته»، و وقتی باز نشد یا پیش از هر
  جوابی بسته شد در حالی که برنامه منتظر بود، «شکست‌خورده». خروجی‌ای که آزمون آخرش جواب داده ولی اتصال‌هایش به این
  تعداد میزبان متفاوت، که هر کدام قبلاً از راه خروجی‌ای جواب داده‌اند، در این پنجره شکست بخورند،
  در پس‌زمینه آزمون می‌شود، دست‌کم `retest_gap` (30 s) بعد از آزمون آخرش (نتیجهٔ آخر و اتصال‌هایش را نگه می‌دارد): اول URL test،
  بعد یک handshake ‏TLS به چند تا از سایت‌هایی که شکست خوردند (ping به‌تنهایی سروری را که
  همهٔ اتصال‌ها را بی‌جواب می‌بندد قبول می‌کند، hiddify-app #2991). فقط وقتی این آزمون شکست بخورد شکست‌خورده علامت می‌خورد،
  پس گروه‌ها سرور مرده را در چند ثانیه رها می‌کنند. فهرست پروکسی‌ها دلیل را به‌عنوان خطایش نشان می‌دهد.
  hiddify-core آن را در هر ساخت می‌فرستد. مثل `transfer_check` ‏hot reload می‌شود.
  سایت‌هایی که هیچ‌وقت جواب نداده‌اند، از راه حداکثر سه خروجی دیگر هم امتحان می‌شوند، ولی فقط خروجی‌هایی که قاعده‌های مسیریابی
  برای آن سایت اجازه می‌دهند: خروجی‌ای که به آن مسیریابی شده، یا آنچه آن گروه می‌تواند انتخاب کند. در اپ کاری لازم نیست.
  `disable_comparison:‏ ‏true` مقایسه را خاموش می‌کند، برای نام‌هایی که حتی اعضای دیگر
  گروه هم نباید ببینند؛ در آن صورت خروجی‌ای که به ping جواب می‌دهد و هیچ‌وقت سایتی را حمل نکرده،
  پیدا نمی‌شود. این فقط بررسی شکست را دربر می‌گیرد: URLهای آزمون هنوز از همهٔ خروجی‌ها می‌گذرند.
  hiddify-core گزینه‌های `monitoring` را خودش می‌سازد و این یکی را از پروفایل نمی‌گیرد، پس
  تا وقتی hiddify-core آن را نفرستد در اپ اثری ندارد.
- **IPv6 برای برنامه‌ها به‌طور پیش‌فرض خاموش است، و وقتی روشن است برای هر پروکسی بررسی می‌شود.** hiddify-core
  به برنامه‌ها با قاعده‌های DNS ‏`ipv4_only` جواب می‌دهد و هر مقصد IPv6 را پیش از قاعدهٔ sniff
  (پس پیش از handshake) رد می‌کند، مگر اینکه حالت IPv6 آن را روشن کند؛ صفحهٔ مسیریابی اپ دلیلش را می‌گوید
  (بیشتر خروجی‌ها IPv6 ندارند، و اتصالی که پروکسی نمی‌تواند حمل کند بعد از باز شدن می‌میرد، و
  مرورگرها هیچ‌وقت دوباره امتحانش نمی‌کنند). وقتی روشن است، هسته `verify_ipv6` را می‌گذارد (بعد از URL test هر پروکسی،
  در هر اجرا یک بار همان URL روی IPv6 امتحان می‌شود و برای هر پروکسی cache می‌شود)، `route.ipv6_fallback` را (اتصال
  IPv6 از راه پروکسی‌ای که هنوز شناخته نشده، داخل اتصال روی IPv4 حمل می‌شود و
  IPv6 پروکسی را یاد می‌دهد)، `ipv6_by_outbound` را روی قاعده‌های DNS که به برنامه‌ها جواب می‌دهند، و یک
  قاعدهٔ رد `ipv6_unavailable_via` ‏(`no_drop`) را روی selector اصلی؛ قاعدهٔ DNS در صورت خطا
  باز می‌ماند (fail-open)، قاعدهٔ رد نه: تا وقتی معلوم نشود پروکسی IPv6 را حمل می‌کند، آن را رد می‌کند
  (hiddify-app #2861)، پس مقصدی که فقط IPv6 دارد منتظر بررسی پروکسی می‌ماند؛
  قاعدهٔ رد فقط IPv6ی را رد می‌کند که قاعده‌های مسیریابی به selector می‌فرستند، پس قاعده‌های direct
  ‏IPv6 خود دستگاه را نگه می‌دارند (hiddify-app #2641). یک اشتراک با
  هدر `ipv6-mode:‏ ‏prefer_ipv4` (فهرست override اپ) IPv6 را برای پروفایل خودش روشن می‌کند، و
  یک لینک اشتراک‌گذاری، پروکسی‌اش را با `ipv6=1` یا `ipv6=0` معرفی می‌کند (ray2sing، ‏`ipv6_declared`). هیچ
  آزمونی به یک آدرس عمومی انجام نمی‌شود (`ipv6_probe` بازنشسته شده): بررسی از URL آزمون خود
  کاربر استفاده می‌کند. [IPv6 بر اساس خروجی](features/dns/ipv6-by-outbound.md) را ببینید.
- **خروجی MasterDNS.‏** ‏`"type": "masterdns"` (نام نمایشی `MasterDNS`) یک نوع خروجی تازه
  برای سرورهای MasterDnsVPN است: فیلدهای `domains`، `resolvers`، `encryption`، `key`، `mode` و فیلدهای تنظیم
  دقیق؛ ببینید [MasterDNS](features/protocols/masterdns.md). فقط TCP؛ در حالت `socks5` به خروجی دیگری پشت سرش
  نیاز ندارد، در حالت `tcp` اپ یک خروجی `socks` یا `ssh` را با `detour` زنجیر می‌کند،
  مثل DNSTT. وضعیتش تا وقتی resolverها آزمون نشده‌اند و نشست باز نشده CONNECTING است،
  که می‌تواند چند ثانیه طول بکشد؛ اپ باید همین را نشان دهد، نه خطا. ray2sing
  لینک‌های `masterdns://` را می‌خواند، لینک‌های `slipnet://` را (پروفایل‌های SlipNet برای DNSTT، NoizDNS و VayDNS) به‌صورت
  خروجی‌های `dnstt` با یک خروجی `socks` یا `ssh` جلویشان، و لینک‌های `dnst://` را (مشخصات URL ‏dnst،
  github.com/net2share/dnst-url-spec) برای ترنسپورت‌های dnstt، vaydns و masterdns.
- **خروجی Soar.‏** ‏`"type": "soar"` (نام نمایشی `Soar`) یک نوع خروجی تازه برای سرورهای Soar
  است (`github.com/getlantern/soar`): فیلدهای `domain`، `public_key`، `resolvers` و فیلدهای تنظیم دقیق؛
  ببینید [Soar](features/protocols/soar.md). فقط TCP، بدون خروجی پشت سرش. resolverهایی که
  نوشته می‌شوند از smart pool خودش می‌گذرند که به‌طور پیش‌فرض روشن است؛ `auto` یا نبودن resolver، کشف خود Soar را
  اجرا می‌کند. نشست
  با اولین اتصال باز می‌شود، پس وضعیت تا آن موقع CONNECTING است. ray2sing لینک‌های
  `soar://` را می‌خواند: لینک پروفایل WhiteDNS (JSON به‌صورت base64url، با schema ‏`whitedns.profile`) و یک شکل
  URL. ویرایشگر JSON یک قالب `soar` پیشنهاد می‌کند.
- **لینک‌ها smart pool ‏masterdns را روشن می‌کنند.** ray2sing به خروجی masterdns که از `masterdns://` یا `dnst://` ساخته می‌شود،
  `smart_pool` می‌دهد، مگر اینکه لینک `smart_pool=0` بگوید یا یک محدودهٔ آدرس فهرست کند،
  و لینکی که resolver ندارد `auto` می‌گیرد. لینک پروفایل `masterdns://` ‏WhiteDNS را هم می‌خواند.
- **کشف مشترک resolver.‏** ‏`smart_pool.discovery` (`country`، `sample_ranges`، `want`،
  `concurrency`، `pace`) برای `dnstt`، `masterdns` و `soar` همان بلوک است: `auto` آن‌ها
  با نامزدهای کشف Soar شروع می‌کند (resolverهای دستگاه، فهرست همراهِ کشور،
  resolverهای جهانی)، و بعد فهرست داخلی. hiddify-core وقتی `discovery.country` خالی است، آن را از
  منطقهٔ اپ پر می‌کند. لینک‌ها `country`، `sample_ranges`، `discovery_want`،
  `discovery_concurrency` و `discovery_pace` را می‌پذیرند.
- **فورک Soar.‏** ‏`replace/soar` (ماژول `github.com/getlantern/soar`، که قرار است به‌صورت
  `github.com/hiddify/soar` با شاخهٔ `hiddify` فورک شود) `Discovery.List()` را اضافه می‌کند تا pool نامزدهای
  کشف Soar را از کد خود Soar بگیرد. `go.mod` در hiddify-core به
  `replace github.com/getlantern/soar => ./hiddify-sing-box/replace/soar` نیاز دارد، مثل بقیهٔ فورک‌ها.
- **resolver pool هوشمند، برای هر خروجی.** `dnstt`، `masterdns` و `soar`، ‏`smart_pool` را می‌پذیرند، `true` یا یک
  شیء (`load_balance`، `deadline`، `per_attempt`، `probe_interval`، `down_after`)؛
  فهرست resolver، امتیازها، probe و pool همهٔ تونل‌های DNS یک بستهٔ مشترک است،
  `common/dnspool`، و هر خروجی pool خودش را اجرا می‌کند. با آن، resolverهای `auto`، DoT و DoH
  برای هر دو تونل کار می‌کنند. ببینید [Smart resolver pool](features/dns/smart-dns-pool.md).
  **الزامی:** سرویس `smart_dns_pool` حذف شده؛ کانفیگی که آن را دارد بارگذاری نمی‌شود. به‌جایش
  `smart_pool` را روی خروجی بگذارید.
- **گزینه‌های تازه‌ای که ارزش نمایش در اپ را دارند:**
  - گروه DNS:‏ ‏`mode` با `stable` و `fastest`، `error_ttl`، `win_ttl`.
  - URL test: ‏`urls` (URLهای آزمون بیشتر) و `mode: "failover"`.
  - WARP: ‏`scanner` (اسکنر endpoint با امتیاز جدا برای هر شبکه) همراه `search_noise` (که
    دنبال پیش‌تنظیم noise‌ای هم می‌گردد که عبور کند؛ صفحهٔ WARP را ببینید؛ برای MASQUE، نام سرور
    TLS ‏`www.speedtest.net` را کنار نام تنظیم‌شده امتحان می‌کند) و `noise_presets` (نام پیش‌تنظیم‌های WireGuard
    و MASQUE، مثل `speedtest`، در یک فهرست)؛
    `noise.fake_packet.mode` با `"quic"` و `"raw"`، `noise.fake_packet.packets` (قالب‌هایی به سبک AmneziaWG،
    برای کانفیگ‌های "WG Mimic" ‏DNS، QUIC و SIP)؛ بلوک `awg`
    با تنظیمات AmneziaWG 3.x و پوشش QUIC (`ip`، `id`، `ib`).
  - MASQUE: ‏`vhttp` (`h3`، `h2`، `auto`)، `server_name`، `scanner`، `mtu`، `unique_identifier`.
  - Psiphon: ‏`scanner` (اسکنر لبه‌های CDN، به‌طور پیش‌فرض در نقش گام اول روشن) با `sets`.
  - Psiphon: ‏`protocol_mode` (`auto`، `direct`، `cdn`، `inproxy`)، `inproxy_personal_compartment_id`
    (Conduit شخصی) و `obfuscated_server_list_root_url`. ‏`inproxy` فقط در نقش گام اول کار می‌کند
    (گام رفع مسدودی)، نه پشت detour (امنیت بیشتر)؛ اپ نباید آنجا ارائه‌اش کند.
    ریشهٔ OSL که مال خود Psiphon نباشد، خروجی را ModPsiphon می‌کند.
  - Psiphon: ‏`server_affinity_grace_period`، فرصت اولیهٔ بیشتر برای سرور تونل قبلی، تا
    بعد از اتصال دوباره، IP خروجی همان بماند تا وقتی آن سرور جواب می‌دهد (hiddify-app#2935). صفر
    همان 1s هستهٔ تونل را نگه می‌دارد؛ hiddify-core وقتی کاربر IP خروجی ثابت بخواهد آن را تنظیم می‌کند.
  - AmneziaWG: تنظیمات 3.x (`header_protection_key`، `content_padding_addition`، تایمرها،
    `random_trailers`، `disable_cookies`)؛ محدوده‌های `s3`/`s4` و `h1` تا `h4` حالا کار می‌کنند.
  - Multiplex: ‏`protocol: "rmux"`.
  - نوع‌های تازه (با برچسب ساخت): ترنسپورت `mkcp`، `sudoku`، `bond`، `call`؛ گروه تازهٔ `fallback`.
- **Juicity.** خروجی و ورودی `juicity` وجود دارد ([Juicity](features/protocols/juicity.md))،
  زیر `with_quic`، بدون وابستگی تازه به Go.
  - hiddify-core (ray2sing) لینک‌های `juicity://` را به خروجی تبدیل می‌کند (`JuicitySingbox`). فقط
    وقتی لینک `pinned_certchain_sha256` ندارد، برای `allow_insecure=1` مقدار `tls.insecure:‏ ‏true` می‌نویسد،
    پس پروکسیِ ثابت‌شده همچنان امن علامت می‌خورد (`InsecureReason` برابر "" است).
    `underlay=1` مقدار `underlay` را تنظیم می‌کند.
  - نام نمایشی این نوع `Juicity` است (`C.ProxyDisplayName`). یک پروتکل QUIC است مثل
    `tuic` و `hysteria2` (UDP تا سرور، پس بدون تکه‌تکه کردن TLS، بدون گزینه‌های TCP، بدون uTLS)، و
    هر جا آن دو بروند می‌رود: ECH، ‏`detour`، ‏URL test، ‏keep top.
  - `underlay` (UDP به شکل datagram کنار QUIC) به‌طور پیش‌فرض خاموش است. در خطی که بسته گم می‌کند به بازی و تماس
    کمک می‌کند، ولی این datagramها شبیه QUIC نیستند، پس فیلتری که فهرست سفید دارد
    آن‌ها را می‌بندد در حالی که QUIC رد می‌شود. اپ می‌تواند آن را به‌عنوان کلیدی برای هر پروفایل ارائه کند و خاموش بگذارد.
  - مالتی‌پلکس (بلوک `multiplex`) اینجا کاربرد ندارد: Juicity همین حالا هر اتصال را یک
    stream از یک اتصال QUIC اجرا می‌کند.
- **ShadowQUIC.** خروجی و ورودی `shadowquic` وجود دارد
  ([ShadowQUIC](features/protocols/shadowquic.md))، زیر `with_shadowquic`، در
  `transport/shadowquic` بر پایهٔ metacubex/jls-quic-go (کتابخانهٔ دوم QUIC در فایل اجرایی).
  hiddify-core این تگ را روشن می‌کند.
  - hiddify-core (ray2sing) لینک‌های `sq://` و `shadowquic://` را به خروجی تبدیل می‌کند
    (`ShadowQUICSingbox`).
  - نام نمایشی این نوع `ShadowQUIC` است. یک پروتکل QUIC است (UDP تا سرور، پس بدون تکه‌تکه کردن
    TLS، بدون گزینه‌های TCP، بدون uTLS) و بلوک `tls` ندارد: handshake ‏JLS سرور را
    با رمز احراز می‌کند، پس `InsecureReason` برابر "" است. می‌تواند تنبل (lazy) باشد و در keep top برود.
  - در حالت datagram (پیش‌فرض کانفیگ JSON، نه لینک `sq://`) بستهٔ UDP بزرگ‌تر از حدود
    1200 بایت دور ریخته می‌شود: ShadowQUIC ‏datagramها را تکه‌تکه نمی‌کند.
  - ویرایشگر کانفیگ اپ برای آن بخش TLS ندارد، و فیلدهایی که باید نشان دهد این‌هاست: `username`،
    `password`، `server_name`، `alpn`، `udp_over_stream`، `zero_rtt_handshake`،
    `congestion_control`.
- **حالت WARP.‏** ‏endpoint ‏`warp` گزینهٔ `mode` را می‌پذیرد: `wg`، `awg`، `masque` یا `auto`. `auto`
  برای هر تونل یک handshake را هم‌زمان امتحان می‌کند و سریع‌ترین را اجرا می‌کند؛ برای بخش MASQUE به `with_masque` نیاز دارد. اپ
  می‌تواند `auto` را به‌عنوان انتخاب پیش‌فرض WARP ارائه کند. نوع نمایشی‌اش تا وقتی انتخاب نکرده `WARP · Auto` است،
  و بعد نوع تونل انتخاب‌شده.
- **WARP پشت یک detour.** جستجوی راه ورود از طریق یک detour فقط خود detour را اندازه می‌گیرد، پس
  hiddify-core برای هر endpoint ‏`warp` که `detour` دارد (هاپ امنیت بیشتر، WARP داخل WARP)
  `rotate_ports:‏ ‏false` را می‌گذارد، اسکنر را خاموش می‌کند و یک آدرس IPv6 ‏WARP را به‌عنوان
  `fallback_address` می‌دهد: endpoint اول آدرس IPv4 پروفایل را امتحان می‌کند، بعد همان IPv6 را. اسکنر
  خروجی `masque` ای را هم که `detour` دارد خاموش می‌کند. کشف MTU برای هر تونل
  WireGuard و AmneziaWG روشن است؛ کانفیگ می‌تواند با `"mtu_discovery": false` خاموشش کند.
- **Psiphon از فورکی از هستهٔ تونل استفاده می‌کند، و در نقش گام اول لبه‌های CDN را اسکن می‌کند.** هستهٔ
  تونل فورک `shirokhorshid` است (پروتکل‌های fronting روی CDN و اسکن fronting آن، همگام با
  Psiphon بالادستی)، به‌علاوهٔ کلاینت UDP ‏udpgw و انتخاب مجموعه‌های CDN، که روی شاخهٔ `hiddify`
  در `github.com/hiddify/psiphon-tunnel-core` نگه داشته می‌شود و با خط
  `replace github.com/Psiphon-Labs/psiphon-tunnel-core => github.com/hiddify/psiphon-tunnel-core`
  وارد می‌شود. hiddify-core همین خط `replace` را در `go.mod` خودش لازم دارد: خط‌های replace فقط
  در ماژول اصلی اثر دارند، و بدون آن، ساخت از هستهٔ بالادستی استفاده می‌کند و گزینه‌های CDN بار
  نمی‌شوند. خروجی `psiphon` بدون `detour` و بدون `upstream_proxy_url` (گام رفع مسدودی)
  [اسکنر](features/protocols/psiphon.md) را به‌طور پیش‌فرض اجرا می‌کند؛ پشت یک `detour` (گام
  امنیت بیشتر) اجرا نمی‌کند، و پروتکل‌های TCP را با tactics خاموش امتحان می‌کند، پس اپ برای
  هیچ‌کدام چیزی تنظیم نمی‌کند. `scanner.enabled` هر دو را کنار می‌زند. امتیازهایش در انبارهٔ مشترک اسکن است
  (پایین را ببینید).‏ ‏`client_platform` پیش‌فرض حالا `<system>_hiddify` است و
  `establish_tunnel_timeout` برابر 3 دقیقه. خروجی، UDP را (جز QUIC) با کلاینت udpgw
  فورک حمل می‌کند (`Controller.DialUDP`)، که Psiphon بالادستی ندارد: برای برگشتن به
  هستهٔ بالادستی باید آن کلاینت اینجا نگه داشته شود.
- **ModPsiphon.** خروجی `psiphon` که فهرست سرور، کلید فهرست، کلید server entry یا سرور هدفش
  مال خود Psiphon نیست (یعنی نه پیش‌فرض‌ها و نه کانفیگ درونی `"hiddify"`)، مثل آنچه یک لینک
  `psiphon://` با `remote_server_list_url` یا `remote_server_list_signature_public_key`
  می‌سازد، نوع نمایشی `ModPsiphon` دارد (که با `OutboundInfo.type` فرستاده می‌شود) و فایل‌هایش را در
  `data/psiphon-mod/<id>/<tag>` نگه می‌دارد. اپ نوع را همان‌طور که می‌آید نشان می‌دهد؛ نباید آن را به
  "Psiphon" برگرداند. [ModPsiphon](features/protocols/psiphon.md#modpsiphon-servers-or-keys-that-are-not-psiphons-own) را ببینید.
- **جستجوی عمیق: از کاربر بپرسید.** وارپ (روی WireGuard، AmneziaWG یا MASQUE) و Psiphonِ گام رفع مسدودی
  `adapter.DeepSearcher` را پیاده می‌کنند: وقتی جستجویشان در مدت `search_timeout`
  (1 دقیقه) چیزی پیدا نکند، `DeepSearchAvailable()` برابر true می‌شود و hiddify-core آن را به شکل
  `OutboundInfo.deep_search_available` می‌فرستد. آمدن یا رفتن این پیشنهاد
  `adapter.DeepSearchChanged()` را صدا می‌زند؛ hiddify-core با `adapter.SubscribeDeepSearch()` گوش می‌دهد و
  فهرست پروکسی‌ها را فوراً دوباره می‌فرستد، چون پایش ممکن است تا چند دقیقه دوباره آزمون نکند. اپ از کاربر می‌پرسد (ممکن است ساعت‌ها طول بکشد و باتری و
  CPU زیادی مصرف کند) و RPC ‏`StartDeepSearch` را با تگ صدا می‌زند. گزینه‌های جستجو
  (`search_timeout`، که تنظیم جستجوی عمیق هم هست: کمتر از صفر یعنی جستجوی عمیق از همان
  ابتدا، بیشتر از 3 دقیقه یعنی جستجوی عمیق با همان سقف؛ `deep_concurrency`، `block_bits_ipv4`،
  `block_bits_ipv6`) در شیءهای scanner در `warp` و `psiphon` هستند؛ hiddify-core
  آن‌ها را فقط روی گام رفع مسدودی تنظیم می‌کند. اسکن‌ها در گوشی هم‌زمان 8 آزمون (وارپ) یا 16 آزمون (Psiphon)
  و در دسکتاپ 32 یا 48 آزمون اجرا می‌کنند، و برای کل پروسه حداکثر 32 یا 128؛ اسکن‌های MASQUE در هر نسخهٔ HTTP هم‌زمان 4 آزمون اجرا می‌کنند، همهٔ خروجی‌ها
  با هم، مگر `concurrency` تنظیم شده باشد: آن را تنظیم نکنید، چون تعداد بیشتر ممکن است مسیر را مسدود کند. اسکنرهایی که
  مستقیم به شبکه می‌رسند (بدون detour، یا با detour مستقیم) یک انبارهٔ مشترک برای کل پروسه دارند،
  زیر کلید cache ‏`edge-scanner`؛ 30 روز نگه داشته می‌شود، به شکل فشرده‌ای که هستهٔ قدیمی‌تر
  نمی‌تواند بخواند (از نو شروع می‌کند). خروجی Psiphon با detour ‏`direct` هم گام اول است.
  جستجوها و تلاش‌های Psiphon تا وقتی دستگاه شبکه ندارد منتظر می‌مانند (بدون رابط پیش‌فرض، یا وقتی
  شبکه یا دستگاه با فراخوانی‌های pause پلتفرم متوقف شده)، پس callbackهای شبکه و خواب اپ
  مهم‌اند: همان‌ها هستند که آزمون‌ها را متوقف می‌کنند.
- **دستگاه‌های WARP نگه داشته می‌شوند، در یک pool.** دستگاه‌های ثبت‌شده در یک pool در فایل cache
  نگه داشته می‌شوند (کلید `warp-profiles`) که بین همهٔ endpointهای warp مشترک است؛ هر endpoint دستگاه‌های خودش را اجاره می‌کند،
  پس چند endpoint ‏warp در یک کانفیگ هیچ‌وقت یک دستگاه مشترک ندارند. دستگاه فقط وقتی جایگزین می‌شود که
  کلادفلر بگوید از بین رفته، غیرفعال شده یا سهمیه‌اش تمام شده، نه وقتی شبکه آن را مسدود می‌کند.
  `store_warp_config` را روشن نگه دارید، و برای هر endpoint یک `unique_identifier` ثابت (تا اول دستگاه خودش را
  پس بگیرد)، وگرنه هر شروع دوباره ثبت‌نام می‌کند (و کلادفلر تعداد ثبت‌نام را محدود می‌کند).
- **وضعیت در OutboundInfo.‏** ‏`OutboundInfo.status` (فیلد 18، enum ‏`Status`: READY، CONNECTING،
  RECONNECTING، SEARCHING، FAILED، REGISTERING) بازتاب `adapter.Status` است، پس اپ می‌تواند
  وضعیت را بدون تجزیهٔ برچسب نشان دهد (در hiddify-core؛ هنگام نوشتن این متن هنوز کامیت نشده بود).
- **اطلاعات IP از cache.** در شروع، هر خروجی IP خروجی و کشورِ
  اجرای قبلی را از cache نشان می‌دهد، تا وقتی آزمونی موفق در این اجرا دوباره آن‌ها را بخواند (آزمون ناموفق
  آن‌ها را همان‌طور می‌گذارد).‏ ‏IP خروجی WARP، Psiphon یا پروکسی چرخشی ممکن است بین اجراها
  عوض شود، پس `URLTestHistory.IpInfoFromCache` می‌گوید کدام‌اند، و hiddify-core آن را
  به‌صورت `IpInfo.from_cache` می‌فرستد. چنین IPای را هنوز تأییدنشده نشان دهید (کم‌رنگ، یا با یک علامت).
- **جای سرور، کنار خروجی.** ‏`URLTestHistory.ServerIpInfo` اطلاعات IP
  سروری است که یک خروجی به آن وصل می‌شود، یعنی ورودی مسیر؛ `IpInfo` همچنان خروجی مسیر است. یک رله یا تونلی
  از راه CDN دو کشور دارد، و نامش معمولاً کشور سرور را می‌گوید (hiddify-app #2837).
  مدتی بعد از آزمون می‌رسد، برای خروجی‌ای که یک سرور مشخص ندارد nil است، و
  `ServerIpInfoFromCache` مقدار اجرای قبلی را علامت می‌زند. hiddify-core آن را به شکل
  `OutboundInfo.server_ipinfo` می‌فرستد. [پایش](features/groups/monitoring.md#where-the-server-is) را ببینید.
- **STARTED شدن هسته و پروکسی تنها.** hiddify-core وقتی پروفایل 2 پروکسی یا بیشتر دارد، با ping
  balancer ‏`lowest` (lowest-delay) از WAITING به STARTED می‌رود. با فقط یک پروکسی، `lowest`
  ساخته نمی‌شود؛ آن‌وقت اتصال از ping خود همان پروکسی (برگ select) استفاده می‌کند تا هسته
  برای همیشه در WAITING ("Connecting") نماند.
- **دستگاه‌های MASQUE از لینک‌ها.** خروجی `masque` هیچ‌وقت دستگاه WARP ثبت نمی‌کند: به
  `device` نیاز دارد، و کانفیگ بدون آن بارگذاری نمی‌شود ("use the warp endpoint with mode masque").
  دستگاه به `endpoint_public_key` نیاز ندارد: کلید ثابت لبهٔ کلادفلر در کد هست. پورتِ
  endpoint که به شکل `ip:port` نوشته شده استفاده می‌شود. لینک `masque://` به WARP (یک endpoint در محدوده‌های WARP
  یا زیر `cloudflareclient.com`، یا نام سرور کلادفلر، یا هیچ‌کدام) یک endpoint ‏`warp` با
  `mode` برابر `masque` است (ray2sing): کلید لینک به `masque.device` می‌رود، و لینکی که کلید ندارد
  یک دستگاه ذخیره‌شده یا ثبت‌شده از pool ‏WARP می‌گیرد. وقتی کلادفلر `masque.device` را رد کند، WARP
  آن را در فایل cache به خاطر می‌سپارد (`<unique_identifier>/refused-masque-device`) و یک دستگاه از pool
  می‌گیرد، پس فایل cache برای چنین کانفیگ‌هایی هم مهم است. ray2sing ‏`unique_identifier` را از
  شناسهٔ دستگاه لینک می‌گذارد، وگرنه از hash کلید یا endpointهایش، پس تغییر نام پروفایل
  دستگاه‌هایش را نگه می‌دارد. فقط لینکی که به یک سرور MASQUE دیگر است خروجی `masque` می‌ماند، و به کلیدش نیاز دارد.
- **WARP روی MASQUE در endpoint ‏warp.‏** ‏endpoint ‏`warp` حالا می‌تواند به‌جای
  WireGuard، MASQUE اجرا کند: `"masque": {"enabled": true}`، یا هر تنظیم MASQUE (`vhttp`، `server_name`،
  `use_ipv6`، `tls`، …). این را به خروجی جداگانهٔ `masque` ترجیح دهید: یک endpoint ثبت‌نام،
  اسکنر و failover را برای هر سه تونل انجام می‌دهد. ‏`"masque": {}` خالی را
  parser کانفیگ دور می‌ریزد و WireGuard می‌دهد، پس همیشه `enabled` یا یک تنظیم بنویسید.
  `awg` و `masque` با هم کانفیگ را خراب می‌کنند. MASQUE به برچسب `with_masque` نیاز دارد. دستگاه
  MASQUE جدا از دستگاه WireGuard ذخیره می‌شود (`<unique_identifier>/masque`)، پس جابه‌جا کردن یک
  endpoint بین این دو، هیچ‌کدام را خراب نمی‌کند.
- **دستگاه‌های MASQUE ثبت‌شده (`device`).** خروجی `masque` می‌تواند از دستگاهی استفاده کند که جای دیگری
  ثبت شده، همان‌طور که لینک‌های اشتراک‌گذاری `masque://` آن را حمل می‌کنند، به‌جای ثبت یکی از راه API
  کلادفلر (که اغلب مسدود است).‏ ‏ray2sing لینک‌های `masque://` را در این گزینه می‌نویسد، و لینک `inner=` آن‌ها را به‌صورت
  خروجی دومی که detourش اولی است.
- **MASQUE روی سرور خودتان.** از `masque-client` (و `masque-server`) در نسخهٔ اصلی استفاده کنید. نوع
  `masque` در هیدیفای برای WARP است، و برای `masque-server`ی که کاربرانش `public_key` دارند.
- **نوع‌های نمایشی.** WARP، ‏`WARP · WG`، `WARP · AWG` یا `WARP · MASQUE` را نشان می‌دهد؛ خروجی `masque`
  ‏`WARP · MASQUE` را نشان می‌دهد. بعد از آن‌ها endpoint ای می‌آید که اسکنر انتخاب کرده
  (` · 🔍 <address:port>`، یا ` · 🔍 Not found`). اگر اپ نوع‌های نمایشی را به آیکون یا
  برچسب نگاشت می‌کند، روی پیشوند تطبیق دهد.
- **وضعیت، برای هر خروجی و endpoint.‏** ‏`IsReady() bool` جایش را به
  `Status() adapter.Status` داده است: `StatusReady`، `StatusConnecting`، `StatusReconnecting`،
  `StatusSearching`، `StatusFailed` و `StatusRegistering`؛‏ ‏`adapter.IsReady(o)` جواب بله/نه است.
  `adapter.DisplayType(o)` نوع است و آنچه وضعیت نمی‌تواند بگوید، نه بیشتر: resolverهایی که
  یک تونل DNS استفاده می‌کند (`MasterDNS · 3 resolvers`)، endpoint ای که اسکنر WARP انتخاب کرده.
  علامت وضعیت ندارد (نه ` ⏳ Connecting...`، نه `✔️`):‏ ‏hiddify-core وضعیت را جداگانه می‌فرستد
  (`OutboundInfo.status`) و اپ آن را نشان می‌دهد. خروجی ناموفق دلیل شکستش را اضافه می‌کند،
  `adapter.StatusError(o)`: ‏`Invalid:‏ ‏bad uuid`، `WARP · WG: <error>`. تا وقتی فقط در حال
  اتصال است، خطای آخرین تلاشش به `OutboundInfo.error` می‌رود و نه به نوع
  (مثلاً آخرین خطای اتصال SSH، یا آخرین خطای ثبت یا شروع یک endpoint ‏WARP).‏ ‏`typeWithoutStatus` در اپ هنوز علامت‌هایی را
  که یک هستهٔ قدیمی‌تر می‌فرستد پاک می‌کند.
- **مسیر جایگزین ثبت‌نام WARP.** وقتی ثبت‌نام از راه `profile.detour` شکست بخورد، WARP (هر سه
  تونل) دوباره از راه هر خروجی دیگر، از جمله direct، امتحان می‌کند. این برای WireGuard از قبل همین‌طور بود و
  نگه داشته شده؛ باعث می‌شود یک گروه detour سرد ثبت‌نام را متوقف نکند، ولی یعنی
  API کلادفلر می‌تواند بیرون از detour هم در دسترس قرار گیرد. اگر اپ هرگز نباید چنین کند،
  نباید فقط به `profile.detour` تکیه کند، یا گزینه‌ای برای خاموش کردن این مسیر جایگزین بخواهد. خروجی `masque`
  فقط از `profile.detour` خودش استفاده می‌کند.
- **کلید پروفایل MASQUE.** پروفایل ذخیره‌شدهٔ MASQUE هنوز با برچسب کلید می‌خورد، مگر اینکه
  `unique_identifier` تنظیم شده باشد. اگر اپ نام خروجی‌ها را عوض می‌کند، `unique_identifier` را بگذارد تا دستگاه
  دوباره ثبت نشود.
- **Schema.‏** ‏`docs/schema.json` دوباره ساخته شده (`make schema`) و حالا گزینه‌های هیدیفای را هم
  پوشش می‌دهد. ویرایشگرها یا اعتبارسنج‌هایی که از آن استفاده می‌کنند باید فایل تازه را بگیرند.
- **فیلدهای حساس.** ویژگی‌هایی که آدرس، اطلاعات ورود، کلید یا گواهی نگه می‌دارند، در schema
  `x-sensitive:‏ ‏true` دارند ([فیلدهای حساس](features/sensitive-fields.md)).
  hiddify-core در کانفیگی که فیلدبه‌فیلد رمز شده، این مقدارها را به شکل رشته‌های `"enc:..."` رمز می‌کند؛
  ویرایشگر چنین مقداری را قفل‌شده نشان می‌دهد و می‌گذارد کاربر آن را جایگزین کند، ولی هیچ‌وقت بازش نمی‌کند.

## امنیت

- **MPTCP خاموش است مگر اینکه خواسته شود.** ورودی‌ها و خروجی‌ها فقط با
  `tcp_multi_path:‏ ‏true` از Multipath TCP استفاده می‌کنند؛ پیش‌فرض Go (برای listenerها روشن، از Go 1.24) در
  کد و با `godebug multipathtcp=0` در `go.mod` لغو شده است. ماژول اصلی‌ای که sing-box را
  داخل باینری خودش می‌سازد، به همان خط `godebug` در `go.mod` خودش نیاز دارد، مثل hiddify-core، یا
  `-X runtime.godebugDefault=multipathtcp=0` در link flagهایش؛ `internal/godebug.defaultGODEBUG`
  یک symbol نیست و کاری نمی‌کند. ورودی‌ها را روی `127.0.0.1` نگه دارید مگر اینکه شبکهٔ محلی واقعاً به
  آن‌ها نیاز داشته باشد، و هستهٔ لینوکس را به‌روز نگه دارید.

- **پروکسی‌های ناامن.** ‏`adapter.InsecureReason(box.Outbound(), tag)` می‌گوید چرا یک خروجی یا
  endpoint در راه رسیدن به سرورش می‌تواند خوانده یا دستکاری شود: `plaintext`، `no_cipher`،
  `weak_cipher` یا `tls_insecure` (`C.Insecure*`)، یا "" وقتی امن یا گروه است
  ([امنیت پروکسی](features/proxy-security.md)).‏ ‏hiddify-core آن را در
  `OutboundInfo.is_secure` و `insecure_reason` می‌فرستد؛ اپ این پروکسی‌ها را در فهرستش علامت می‌زند و
  وقتی یکی لمس شود دلیل را توضیح می‌دهد.

## تغییر شبکه و cacheها

- **callbackهای تغییر شبکه.** WARP و MASQUE حالا به تغییر شبکه واکنش نشان می‌دهند: endpoint
  فعلی را بررسی می‌کنند و فقط وقتی شکست بخورد دوباره اسکن می‌کنند، و شبکه را با پرسیدن از
  `cloudflare.com/cdn-cgi/trace` (یا `speedtest.net`) نام‌گذاری می‌کنند، نه با SSID، پس اجازهٔ دسترسی به مکان
  لازم نیست. گروه DNS سابقهٔ سرورهای ناموفقش را پاک می‌کند. همهٔ این‌ها به اینکه پلتفرم
  تغییر رابط شبکه را مثل امروز گزارش کند تکیه دارد؛ آن را سالم نگه دارید.
- **فایل cache.** امتیازهای اسکنر (endpointها، noiseها، و تونل‌های حالت خودکار WARP، زیر
  `<unique id>/tunnels/warp-scanner`)، کانفیگ WARP و پروفایل MASQUE در فایل cache
  نگه داشته می‌شوند. `experimental.cache_file` را روشن نگه دارید، همراه `store_warp_config` و `store_masque_config`
  هر جا که لازم است؛ بدون فایل cache، هر شروع یک دستگاه WARP/MASQUE تازه ثبت می‌کند و از
  صفر اسکن می‌کند.
- **خواب و بیداری در لینوکس.** در لینوکس دسکتاپ، هسته حالا خودش شبکه را دور خواب دستگاه متوقف و بازنشانی
  می‌کند، با `PrepareForSleep` در systemd-logind روی D-Bus سیستم، همان‌طور که در
  ویندوز می‌کند. لازم نیست اپ بعد از بیداری هسته را دوباره راه‌اندازی کند؛ هسته‌ای که به bus سیستم نمی‌رسد
  (sandbox بدون دسترسی D-Bus) فقط آن را در سطح debug ثبت می‌کند و بدون آن ادامه می‌دهد.
- **قاعده‌های وای‌فای و hot reload.** قاعدهٔ `wifi_ssid` یا `wifi_bssid` (مسیریابی یا DNS) که با hot
  reload اضافه شود، حالا پایشگر وای‌فای را راه می‌اندازد و SSID را فوراً می‌خواند، پس hiddify-core می‌تواند چنین قاعده‌ای را
  در حال اتصال اضافه یا روشن و خاموش کند (مثلاً اشتراک در شبکهٔ محلی فقط روی وای‌فای مورد اعتماد).
  `NeedWIFIState()` بعد از چنین بارگذاری‌ای true می‌شود: اپ اندرویدی که فقط وقتی `NeedWIFIState()` در شروع true باشد
  اجازهٔ موقعیت مکانی می‌خواهد، باید بعد از hot reload دوباره آن را بررسی کند،
  وگرنه پلتفرم SSID خالی می‌خواند.
  [خواب، بیداری و قانون‌های وای‌فای](features/sleep-wake-wifi.md) را ببینید.

## گزارش‌ها

- **گزارش‌های کرش، OOM و مصرف انرژی رمزگذاری نمی‌شوند.** درخواست `encrypt` پذیرفته و
  نادیده گرفته می‌شود، و نام آرشیوها همیشه `.zip` است (دیگر `.age` نیست). به‌جایش آرشیو
  کانفیگ و فهرست اتصال‌های باز را کنار می‌گذارد، و از لاگ‌ها و متن‌های دیگر آدرس‌های IP،
  لینک‌های پروکسی و stampهای DNS، مسیرها و query‌های URL، UUIDها، ایمیل‌ها و رازهای key=value را پاک می‌کند.
  گزینهٔ «include configuration» اپ دیگر کانفیگ را اضافه نمی‌کند. اپ
  باید دیگر حالت «رمزگذاری‌شده» را برای گزارش‌ها نشان ندهد.

## رفتارهایی که اپ باید بداند

- **OOM killer داخل یک پروسهٔ بزرگ‌تر.** ‏`oomkiller.CountGoMemoryOnly()` باعث می‌شود killer، گزارش‌هایش و `oomkiller.MemoryUsage()` به‌جای کل حافظهٔ پروسه، حافظهٔ runtime زبان Go را بشمارند. hiddify-core آن را در شبیه‌ساز iOS صدا می‌زند، که آنجا موتور داخل پروسهٔ اپ و زیر سقف 50 MB ‏network extension اجرا می‌شود. حافظهٔ بیرون از Go (‏cronet، صفحه‌های خود فایل اجرایی) آنجا شمرده نمی‌شود.
- **شروع قطع‌شده این را می‌گوید.** ‏`StartedService.StartOrReloadService` وقتی یک stop، شروعی دیگر یا
  `InterruptStart` آن را لغو کند، ‏`daemon.ErrStartInterrupted` (یک `context.Canceled`) را
  برمی‌گرداند و وضعیت را IDLE می‌گذارد؛ قبلاً مثل شروع موفق nil
  برمی‌گرداند. hiddify-core می‌تواند شروع لغوشده را با `errors.Is(err, daemon.ErrStartInterrupted)` تشخیص دهد،
  به‌جای خواندن context خودش (`contextErr`) بعد از nil.
- **آزمایش مسیر (hiddify-app#2792).‏** ‏`Router().(adapter.RouteProber).ProbeRoute` قاعده‌های مسیریابی را
  برای یک مقصد بدون باز کردن اتصال طی می‌کند، و `adapter.ContextWithDNSTrace` ثبت می‌کند
  پرس‌وجوهای آن از کدام قاعده‌ها و سرورهای DNS استفاده کردند. اقدام‌های sniff رد می‌شوند (دامنهٔ مورد انتظار را
  در `metadata.Domain` بدهید)؛ اقدام `resolve` پرس‌وجوی DNS واقعی می‌کند.
  [آزمایش مسیر](features/route-probe.md) را ببینید.
- **گزینه‌های MASQUE و WARP پروژهٔ Aether (hiddify-core#232، #233).** فورک افزوده‌های Aether 2.5 را
  به شکل گزینه دارد، که جز موارد گفته‌شده به‌طور پیش‌فرض خاموش‌اند؛ [WARP](features/protocols/warp.md)،
  [WARP روی MASQUE](features/protocols/warp-masque.md) و
  [اسکنر](features/protocols/warp-scanner.md) را ببینید:
  - MASQUE (خروجی، و `masque` در endpoint ‏warp): ‏`server_names` (نام‌های سرور بیشتر،
    که مثل پیش‌تنظیم‌های noise جستجو می‌شوند؛ `*.domain` یک برچسب تصادفی می‌گیرد)، `tls.disable_sni`، `opener`
    (بسته‌های STUN و QUIC v2 پیش از HTTP/3)، `data_check` (پرس‌وجوهای DNS و دانلود 100 KB
    از راه تونل، پیش از آنکه وصل‌شده حساب شود)، `stall_timeout` که فقط در endpoint ‏warp **به‌طور پیش‌فرض روشن است**
    (6 s): اتصالی که می‌فرستد و چیزی پس نمی‌گیرد، به نفع endpoint دیگری رها می‌شود، و `refused_retries` که **به‌طور پیش‌فرض روشن است** (3):
    سروری که به CONNECT-IP با 400 جواب می‌دهد، فوراً با اتصالی تازه دوباره امتحان می‌شود.
    اتصال‌های HTTP/3 حالا connection ID ‏QUIC هم دارند؛ `disable_connection_id` آن را خاموش می‌کند.
  - endpoint ‏warp: ‏`nat64` (تماس با peer ‏WireGuard از راه یک NAT64 عمومی پشت یک detour، تا
    خروجی در خارج باشد)، `persistent_keepalive_interval`، `peer_outside_ranges` (پیش‌فرض `last`،
    که تغییر رفتار است: peerی از API که بیرون از محدوده‌های WARP باشد آخر از همه امتحان می‌شود) و
    `profile.check_on_reject` (به‌طور پیش‌فرض روشن).
  - اسکنر: `mode: stealth`، `probe_interval`، `probe_jitter`، `enough`، `port_order`،
    `exclude_addresses`، `colos` و `exclude_colos` (ماندن در مرکزهای دادهٔ Cloudflare با کد
    فرودگاه، یا دوری از آن‌ها؛ تنظیمات اسکنر اپ هر دو را دارد).
  درگاه‌های NAT64 را دیگران اداره می‌کنند، و زمان‌بندی و حجم تونل را می‌بینند: برای همین
  `nat64` خاموش می‌ماند مگر کانفیگ آن را بخواهد. hiddify-core ‏`opener`
  و `nat64` را فقط برای لینک‌های `aether://` روشن می‌کند، همان‌طور که Aether به‌طور پیش‌فرض می‌کند، و `data_check` را برای هر
  endpoint ‏WARP که بتواند MASQUE اجرا کند، مگر لینک بگوید `data_check=0`.
- **خروجی در خارج برای MASQUE (`handshake_detour`، همان handoff در Aether).‏** ‏handshake ‏HTTP/3 در MASQUE
  از راه خروجی‌ای که آنجا نام برده شده می‌گذرد (مثلاً خروجی Psiphon با `egress_region`)، بعد
  اتصال QUIC به یک سوکت مستقیم جابه‌جا می‌شود، پس خروجی از detour پیروی می‌کند و ترافیک مستقیم
  می‌رود. فقط HTTP/3 (`vhttp:‏ ‏h3` بهتر است؛ `auto` اغلب اول به HTTP/2 می‌رسد). اگر Cloudflare
  این جابه‌جایی را نپذیرد، اتصال با ذکر دلیل شکست می‌خورد و دوباره امتحان می‌شود. یک تنظیم «کشور خروجی»
  در اپ می‌تواند آن را بسازد: یک خروجی Psiphon با آن منطقه، که در `handshake_detour` گذاشته شود.
- **`protocol_mode` و `server_entries_file` در Psiphon.** مقدارهای `direct` و `cdn` در `protocol_mode` حالا
  tactics را هم خاموش می‌کنند (تجربهٔ Aether)، که در شبکه‌های مسدود ارزش ارائه دارد؛ گام Psiphon در زنجیرهٔ
  hiddify-core ‏`mode` را می‌خواند و `protocol_mode` را تنظیم می‌کند. `egress_region`ی که کد دوحرفی نباشد حالا هنگام بارگذاری رد می‌شود (هیچ‌وقت وصل نمی‌شد)، و
  شروع ناموفق علت و آخرین پیام‌های هسته را گزارش می‌کند، که می‌شود به کاربر نشان داد.

- **برنامه‌های Flatpak و AppImage در قاعده‌های مسیریابی (لینوکس دسکتاپ، #50).** جستجوی پروسه شناسهٔ
  برنامهٔ Flatpak را به‌عنوان نام بسته و فایل `.AppImage` یک AppImage را به‌عنوان مسیر پروسه گزارش می‌کند؛
  [Flatpak و AppImage در قانون‌های پروسه](features/linux-app-rules.md) را ببینید. ویرایشگر قاعدهٔ برنامه در
  لینوکس می‌تواند برای برنامه‌های Flatpak ‏`package_name` را ارائه کند؛ در اندروید چیزی عوض نمی‌شود.
- **جستجوی ناموفق `resolve` اتصال را شکست نمی‌دهد (hiddify-app #2687).** به‌عنوان هشدار
  در لاگ ثبت می‌شود و اتصال با دامنه‌اش مسیریابی می‌شود، انگار آن قاعده نبوده. این قاعده آدرس‌هایی را که پیدا کرده
  به هر خروجی می‌دهد، پروکسی هم شامل آن است: پروکسی IP را می‌گیرد، نه دامنه را.
- **jitter، برای هدف‌های بازی و پخش ویدیو (hiddify-app #2522).** با `measure_jitter` در
  پایش، آزمون هر خروجی jitter آن را هم اندازه می‌گیرد
  (`URLTestHistory.jitter`، به ms)، و متعادل‌کنندهٔ `lowest-delay` با `jitter_weight` بر اساس
  تأخیر به‌علاوهٔ این وزن ضرب‌در jitter رتبه می‌دهد؛ [متعادل‌کننده](features/groups/balancer.md) را ببینید.
  hiddify-core هر دو را فقط برای هدف‌های بازی و پخش ویدیو (`default-proxy`) روشن می‌کند، چون
  این اندازه‌گیری در هر آزمون هر پروکسی یک اتصال و چند درخواست هزینه دارد. مجموعهٔ یک‌جایی
  (first-alive) همه‌چیز را از راه یک عضو می‌فرستد: `Balancer.SendsThroughOne` به هسته می‌گوید
  آن را به‌عنوان عضو در حال استفاده نشان دهد.

- **پروکسی‌های یک گام زنجیره keep top خودشان را دارند (hiddify-app#3166).‏** ‏hiddify-core پروکسی‌هایی را که یک
  گام از پروفایل دیگری می‌گیرد در `keep_top.separate` می‌گذارد، بر اساس فیلتر همان گام (`profile.filter` در `unblocker` و
  `extra-security`، با همان نام‌های فیلتر پروفایل: `keep-top`، `keep-tags`، `keep-names`، ...). اپ آن را از
  فیلتر خود آن گام برای آن پروفایل می‌فرستد؛ بدون آن، تنظیمات `keep-top` پروفایل اصلی برای گام هم حساب می‌شود. تغییر آن
  در حال اتصال فقط hot reload لازم دارد. [خروجی‌های تنبل و keep top](features/groups/keep-top.md) را ببینید.
- **keep top حالا مال خود هسته است، و فهرست پروکسی‌ها همیشه کامل است.** hiddify-core دیگر
  پروکسی‌ها را از کانفیگ حذف نمی‌کند و برای نگه داشتن چند سریع‌ترین hot reload نمی‌کند. با `keep-top`،
  `keep-top-countries` یا keep-top answering، پروکسی‌های پروفایل را، هر تعداد که باشند،
  `lazy` علامت می‌زند و `experimental.monitoring.keep_top` را می‌گذارد
  (`count`، `answering`، `countries`، `batch` از تنظیم تازهٔ `keep-top-batch`، `quick`)؛
  [خروجی‌های تنبل و keep top](features/groups/keep-top.md) را ببینید. پس هسته همیشه همهٔ
  پروکسی‌های پروفایل را فهرست می‌کند، و آن‌هایی را که در استراحت‌اند علامت می‌زند (`OutboundInfo.resting`): بارگذاری‌نشده،
  آزمون‌نشده، و بی‌استفاده در گروه‌ها. اپ آن‌ها را جمع‌شده زیر پروکسی‌های
  در حال استفاده نشان می‌دهد، بدون علامت بارگذاری. انتخاب یکی از آن‌ها، آن را از استراحت درمی‌آورد و آزمونش می‌کند؛ لمس
  pingش آزمونش می‌کند؛ URL test یا تست سرعت یک گروه برای پروکسی‌های در حال استفاده است. پروکسی‌هایی که
  کاربر بارگذاری‌شده نگه می‌دارد (`keep-top-pinned`، فهرستی از تگ‌ها، از جزئیات پروکسی) همیشه
  کنار سریع‌ترین‌ها در استفاده‌اند. گروهی که از فیلتر پروکسی یک قاعدهٔ مسیریابی ساخته می‌شود (در hiddify-core) هم سریع‌ترین‌های
  خودش را در استفاده نگه می‌دارد (`keep_top.groups`): از پروکسی‌های آن، فقط همان‌ها به پروکسی‌های در حال استفاده اضافه می‌شوند.
  `OutboundGroup.keep_top_picking` می‌گوید یک انتخاب در جریان است، برای
  پایین فهرست؛ وقتی keep top یک جای خالی را پر می‌کند یا پروکسی‌های در استراحت را دوباره آزمون می‌کند هم true است
  (بعد از 10 و 30 دقیقه، بعد 1، 2، 4 و هر 6 ساعت)، که چیزی از اپ لازم ندارد. پروکسی در
  استراحت که به آزمون فهرست جواب بدهد، تا وقتی جا خالی است فوراً استفاده می‌شود، و وقتی سریع‌تر باشد جای
  کندترین پروکسی نگه‌داشته‌شده را می‌گیرد. وقتی همهٔ جاها پر است، keep top هر `keep_top.refresh` (1 ساعت)
  پروکسی‌های در استراحت را دوباره نگاه می‌کند، و بعد از بارگذاری‌ای که پروکسی‌های هرگز آزمون‌نشده بیاورد
  (به‌روزرسانی یک اشتراک) فوراً؛ در این مدت `keep_top_picking` برابر true است. تا وقتی اولین انتخاب هنوز پروکسی
  برای آزمون دارد، هسته `WAITING` گزارش می‌کند، نه `NO_AVAILABLE_PROXIES`
  (`OutboundMonitoring.KeepTopSearching`).‏ ‏keep top پروکسی‌های خروجی‌ای را مدیریت می‌کند که شروعشان
  ارزان است (VLESS، VMess، Trojan، Shadowsocks، SOCKS، HTTP، Hysteria، Hysteria2، TUIC، AnyTLS،
  ShadowTLS، SSH، Naive، Mieru، Snell، TrustTunnel، Sudoku)؛‏ ‏endpointها (WireGuard، AmneziaWG،
  WARP)، Psiphon، Tor و تونل‌های DNS در تمام اجرا روشن‌اند، هر چه `keep-top` بگوید.
  اپ هنوز `keep-top-batch` را نمی‌فرستد؛ پیش‌فرض هسته 10 است. `keep-top-first-found` (کلید
  کاربر) ‏`keep_top.first_found` را تنظیم می‌کند، و hiddify-core مقدار `first_found_count` را
  max(2 × count, min(20, 4 × count)) می‌گذارد تا از میان بیش از count پروکسی سالم، سریع‌ترین‌ها بمانند. `keep-top-max-ping` (میلی‌ثانیه،
  سقف ping کاربر) ‏`keep_top.max_delay` را تنظیم می‌کند: پروکسی‌های کندتر مثل پروکسی‌های مرده استراحت می‌کنند. `keep-top-same-country` (کلید کاربر)
  `keep_top.same_country` را تنظیم می‌کند: فقط پروکسی‌هایی نگه داشته می‌شوند که سرورشان در همان کشور خروجی‌شان باشد، و
  خودش به‌تنهایی keep top را روشن می‌کند، مثل `keep-top-countries`. تغییر `keep-top`،
  `keep-top-batch`، `keep-top-quick`، `keep-top-countries` یا `keep-top-same-country` در حال اتصال فقط به همان hot
  reload ای نیاز دارد که اپ همین حالا بعد از تغییر تنظیمات درخواست می‌کند: هیچ خروجی‌ای را عوض نمی‌کند، پس هسته
  راه‌اندازی دوباره نمی‌شود و هیچ اتصالی قطع نمی‌شود. کمتر کردن تعداد نگه‌داشته‌ها فوراً با pingهایی که
  هسته دارد اثر می‌کند؛ بیشتر کردنش یک انتخاب برای بقیه شروع می‌کند، در حالی که نگه‌داشته‌ها در استفاده می‌مانند. روشن یا خاموش کردن keep
  top پروکسی‌های پروفایل را جایگزین می‌کند (باز هم با hot reload).‏ ‏`keep-tags` (نگه داشتن انتخاب‌شده‌ها)
  هنوز بقیهٔ پروکسی‌ها را از کانفیگ حذف می‌کند. پروکسی‌ای که فیلترها کنار می‌گذارند ولی یک پروکسیِ در حال اجرا
  از آن می‌گذرد (detour آن)، باز هم اجرا می‌شود، به شکل `keep_top.helpers`: هیچ گروه و فهرستی آن را ندارد.
- **فیلدهایی که خوانده نمی‌شوند.** لینکی با یک فیلد اختیاری ناخوانا (`fm`، `dialMode`، `quicParams`، ‏`extra`
  در XHTTP) سرورش را نگه می‌دارد، و سرور بدون آن فیلد اجرا می‌شود. ray2sing فیلد و دلیل را در گزینهٔ
  `field_errors` از گزینه‌های dialer می‌گذارد، که در نحوهٔ اجرای پروکسی چیزی را عوض نمی‌کند؛ hiddify-core آن‌ها را در
  `OutboundInfo.field_errors` می‌گوید، و اپ در جزئیات پروکسی فهرستشان می‌کند.
- **finalmask از Xray v26.10 پیروی می‌کند.** `xdns`، ‏`domains` را به شکل `{"names": [...]}` و
  `resolvers` را به شکل `{"addrs": [...]}` می‌پذیرد، با resolverهای DoH (`https://…` همراه `tlsConfig`)؛ شکل‌های
  رشته‌ای قدیمی‌تر هنوز بارگذاری می‌شوند. ماسک‌های تازه: `udphop`، noise با `type: "exp"` و `script`. ماسک‌ها حالا
  از راه خود شماره‌گیری می‌شوند (dialed through):‏ ‏`xdns` و `udphop` سوکت‌های خودشان را با dialer خروجی باز می‌کنند. لینک‌ها
  finalmask را به‌صورت JSON حمل می‌کنند (`fm=`) که ray2sing بدون تغییر عبور می‌دهد، پس برای ماسک‌های تازه
  در تجزیهٔ لینک چیزی لازم نیست عوض شود.
- **XDRIVE.** ترنسپورت `xdrive` برای سرور Xray به VLESS با `encryption` نیاز دارد. `server` و `server_port`
  خروجی الزامی‌اند ولی استفاده نمی‌شوند؛ اپ می‌تواند آن‌ها را برای چنین پروفایلی بی‌معنی نشان دهد. همهٔ
  اتصال‌های پروکسی نشست‌های ذخیره‌سازی را شریک‌اند (Mux.Cool)، که بعد از 16 ثانیه بیکاری
  بسته می‌شوند: پروفایل روی Google Drive هنوز کند است و سهمیهٔ API را مصرف می‌کند، پس URL test
  هر چند دقیقه یک بار، هر بار یک نشست هزینه دارد.

- **URL test.** شماره‌گیری‌ای که به‌خاطر مرده بودن مسیر شکست بخورد، گروه را فوراً به عضو دیگری می‌برد،
  بدون بستن اتصال‌های زنده، پس عضو انتخاب‌شده می‌تواند بین دو آزمون عوض شود.
  `failover` عضو را تا وقتی شکست بخورد نگه می‌دارد. URL test یا balancer که جابه‌جا می‌شود حالا فوراً به
  monitoring خبر می‌دهد، مثل یک selector، پس جریان فهرست پروکسی‌ها بدون انتظار برای
  آزمون بعدی به‌روز می‌شود.
- **WARP پشت یک گروه.** WARP (و خروجی `masque`) وقتی کاربر یک
  selector را در detour آن عوض می‌کند فوراً جابه‌جا می‌شود، ولی از URL test یا balancer حداکثر هر 30 ثانیه پیروی می‌کند، از راه یک
  تونل تازه که فقط وقتی وصل شد جای قبلی را می‌گیرد. حالت زنجیرهٔ
  `selectable` در hiddify-core به این تکیه دارد: در Extra Security، هاپ‌های WARP آن از راه `select` شماره‌گیری می‌کنند، و کاربر می‌تواند هم
  `select` و هم selector هاپ را در حین کار عوض کند. اپ `selectable` را به‌عنوان
  حالتی از هر دو هاپ ارائه می‌کند؛ آن‌وقت فهرست پروکسی یک گروه قابل انتخاب به نام هاپ دارد (`🔒 Extra
  Security · Selectable` یا `🔓 Unblocker · Selectable`؛ برچسبش مثل هر هاپ زنجیره با `§hide§` تمام می‌شود،
  پس آن را پنهان نکنید) که آیتم‌هایش `Lowest → <hop>` (پیش‌فرض،
  یک balancer ‏lowest-delay) و هر تونل WARP و Psiphon هستند، که با `SelectOutbound` جابه‌جا می‌شوند.
- **چرا یک پروکسی شکست خورد.** تاریخچهٔ URL test خطای آزمون ناموفق را نگه می‌دارد (`Error`)، و
  خروجی‌ای که آماده نیست دلیلش را از راه `adapter.StatusError` می‌گوید (WARP و MASQUE: ثبت‌نام
  ردشده، تونلی که وصل نمی‌شود، با آخرین خطای اتصال تونل). hiddify-core
  هر کدام را به‌صورت `OutboundInfo.error` به اپ می‌فرستد، برای جزئیات پروکسی. نتیجه‌ای که از
  cache بارگذاری شده، خطایش را فقط تا آزمون بعدی نگه می‌دارد. ببینید
  [Monitoring](features/groups/monitoring.md).
- **قاعدهٔ Fake DNS.** قاعده‌های DNS که hiddify-core می‌سازد `strategy` را می‌گذارند که sing-box را در
  حالت DNS قدیمی (legacy) نگه می‌دارد. آن‌وقت یک matcher ‏`query_type` (یا `ip_version`) در هر قاعدهٔ DNS باعث می‌شود router
  از شروع خودداری کند، با "Legacy `strategy` DNS rule action option is deprecated"، و اپ
  روی Connecting می‌ماند. برای همین قاعدهٔ fake IP هر query را با `bypass_if_failed` تطبیق می‌دهد؛
  queryهایی غیر از A و AAAA در سرور fake IP شکست می‌خورند، فقط در سطح debug، و به
  قاعدهٔ remote می‌روند. ببینید [bypass_if_failed](features/dns/dns-bypass-if-failed.md).
- **جواب‌های از پیش تعریف‌شدهٔ DNS.** در حالت DNS قدیمی، رکوردهای A/AAAA در 10.0.0.0/8 و
  2001:4188:2:600::/64 از جواب‌های `predefined` حذف می‌شوند (`dns/blocked_checker.go`). این
  عمدی است و آزمون شده، ولی جواب از پیش تعریف‌شده در این محدوده‌ها چیزی برنمی‌گرداند؛ هنگام
  ساختن قاعده‌های predefined این را در نظر داشته باشید.
- **Rule setها.** rule set راه دور که نسخهٔ cache شده ندارد، خالی شروع می‌شود و وقتی
  سرویس بالا آمد دانلود می‌شود؛ دانلود ناموفق بعد از 1 s، 10 s، 30 s، 1 min، 5 min، 10 min، و بعد
  هر 30 min دوباره امتحان می‌شود. قاعده‌هایی که به آن وابسته‌اند فقط وقتی برسد اعمال می‌شوند.
- **تونل معکوس.** `tunnel_server` / `tunnel_client` حالا ترافیک حمل می‌کنند: قاعده‌های route باید
  روی سرور `override_tunnel_destination` را بگذارند.
- **پردازنده‌های تطبیقی.** hiddify-core در کانفیگی که می‌سازد `experimental.debug.procs` را
  `{"enabled": true}` می‌گذارد (`setProcs`)، پس هسته تا وقتی کار کمی دارد روی یک پردازندهٔ Go اجرا می‌شود و
  زیر بار پردازندهٔ بیشتری می‌گیرد؛ [پردازنده‌های تطبیقی](features/adaptive-processors.md) را ببینید.
  این عدد مال کل پروسه است، ولی فقط کد Go روی آن اجرا می‌شود: در اندروید و iOS، که
  هسته با اپ در یک پروسه است، به Dart و رابط کاربری کاری ندارد. برای کانفیگی
  که آن را تنظیم نکند خاموش است. به `GOMAXPROCS` در محیط دست زده نمی‌شود، `HIDDIFY_PROCS=off`
  آن را خاموش می‌کند، هر چه کانفیگ بگوید، و هسته هنگام شروع در لاگ می‌نویسد
  `procs: 1 Go processor(s) while there is little to do, up to N under load`. اگر
  کاربران از گیر کردن تماس یا بازی هنگام دانلودهای سنگین گزارش دادند، تنظیمی که باید ارائه کرد `"min": 2`
  است.
- **خواندن زمان‌بندی‌شده.** تنظیمی ندارد: اتصالی که در ثانیه چند مگابایت می‌آورد لحظه‌ای
  دیرتر خوانده می‌شود (حداکثر 2 ms)؛ [خواندن زمان‌بندی‌شده](features/paced-reads.md) را ببینید.
  `HIDDIFY_NO_READ_PACE=1` در محیط، برای مقایسه، آن را خاموش می‌کند.

## تونل تماس (اگر عرضه شود)

- لینک تماس تنها کلید تونل است: هر کس آن را داشته باشد می‌تواند تونل را بخواند یا از سرور به‌عنوان
  پروکسی استفاده کند. لینک‌های پیوستن را در رابط کاربری، در کانفیگ‌های هم‌رسانی‌شده و در لاگ‌ها مثل راز نگه دارید. سرور
  لینک تماسی را که می‌سازد در لاگ می‌نویسد، و کاربر از همین راه آن را می‌فهمد.
- کوکی‌های حساب و رمز Dion به‌صورت متن ساده در کانفیگ ذخیره می‌شوند؛ کانفیگ‌هایی را
  که آن‌ها را دارند با همان دقت بقیهٔ اطلاعات ورود نگه دارید.
- فقط سمت سرور (ورودی) به حساب نیاز دارد؛ کلاینت به‌عنوان مهمان می‌پیوندد. Blink
  استثناست: هر دو طرف حساب لازم دارند. Bitrix24 در این ساخت سمت سرور ندارد.
- **ورود به Blink.** وقتی `credentials_path` تنظیم شده و هنوز ورودی نیست، هسته یک لینک ورود در
  لاگ، در سطح info، می‌نویسد ("call[blink]: log in:‏ ‏open this link …") و منتظر می‌ماند تا در برنامهٔ Blink
  باز شود. لاگ تنها جایی است که آن را نشان می‌دهد، پس اپی که Blink را عرضه می‌کند باید بگذارد کاربر آن را
  آنجا ببیند. این لینک وارد حساب می‌کند، پس نباید در لاگ به‌اشتراک‌گذاشته‌شده باشد: گزارش‌های هسته آن را حذف می‌کنند.
- **`credentials_path` نام یک فایل است**، که در `data/call` پوشهٔ کاری نگه داشته می‌شود، و باید
  بین اجراها بماند. این فایل‌ها اطلاعات ورود دارند: آن‌ها را در پشتیبان‌ها و داده‌های عیب‌یابی‌ای که به اشتراک
  گذاشته می‌شود نگذارید. حذف یک پروفایل فایلش را حذف نمی‌کند.
- **محدودیت‌های شناخته‌شده.** سمت کلاینت خودش دوباره وصل می‌شود، در شروع و وقتی تماسش
  تمام شود. سمت سرور همیشه این کار را نمی‌کند. سمت سرور `vk` به کلاینتی که بدون گذشتن از مسیریاب از
  کانال داده استفاده می‌کند هم سرویس می‌دهد. «محدودیت‌های شناخته‌شده» را در
  [صفحهٔ تونل تماس](features/protocols/call.md) ببینید.
- در هیدیفای روی هیچ‌کدام از سرویس‌های واقعی آزمون نشده است.

## Real Delay در hiddify-app

- **تغییر رفتار: URL test فقط جواب 2xx را می‌پذیرد.** ‏URL testها (Real Delay، پایش،
  گروه‌های urltest و متعادل‌کننده) حالا به‌جای HEAD، ‏HTTP GET می‌فرستند و پروکسی را فقط وقتی سالم می‌شمارند
  که URL آزمون با وضعیت 2xx جواب دهد. هدایت به نشانی دیگر (که دنبال نمی‌شود)، 4xx یا 5xx حالا
  آزمون را شکست می‌دهد، در حالی که sing-box بالادستی هر جواب HTTP را می‌پذیرد. URLهای پیش‌فرض
  (`generate_204`، `cp.cloudflare.com`) با 204 جواب می‌دهند و فرقی نمی‌کنند. URL آزمون دلخواه کاربر
  که با هدایت جواب بدهد، مثل `http://1.1.1.1` (301)، حالا همهٔ سرورها را شکست‌خورده نشان می‌دهد:
  اپ باید از URLی استفاده کند که 2xx جواب دهد (بهترینش 204 به سبک `generate_204`)، و می‌تواند همان‌جا که
  کاربر URL آزمون را وارد می‌کند این را بگوید. تغییری در gRPC یا Flutter لازم نیست.
- در تأخیر یکسان (Unified Delay) هر دو درخواست بررسی می‌شوند. بدنهٔ درخواست گرم‌کردن تا 64 KiB خوانده می‌شود تا درخواست
  اندازه‌گیری از همان اتصال استفاده کند؛ با بدنهٔ بزرگ‌تر نمی‌شود از اتصال دوباره استفاده کرد، پس تأخیر
  درخواست اول گزارش می‌شود و درخواست دومی فرستاده نمی‌شود.
- آزمون موفقِ کمتر از 1 ms به شکل 1 ms گزارش می‌شود؛ 0 همچنان یعنی در انتظار یا شکست‌خورده.
- بررسی IPv6 در `verify_ipv6` عوض نشده است: همچنان هر جواب HTTP را می‌پذیرد.

## به تعویق افتاده، نیازمند اپ

- **بازنویسی auto-redirect اندروید** (از reF1nd 74f12fb8) منتقل نشده است: ‏`PlatformInterface` در gomobile
  را تغییر می‌دهد، پس به تغییرهای متناظر در کد اندروید hiddify-app نیاز دارد.

## همگام‌سازی با بالادستی (sing-box 4047513)

فورک حالا از `testing` بالادستی در `4047513ce96b` (بعد از beta.1) پیروی می‌کند. هر جا هر دو
یک کد را تغییر داده بودند، بالادستی برنده است؛ رفع اشکال‌های هیدیفای روی آن نگه داشته شدند. برای hiddify-core و اپ:

- **SSTP.‏** ‏endpointهای تازهٔ `sstp-client` / `sstp-server`؛ تگ `with_sstp` در `TAGS` است. hiddify-core
  آن را در `PROTOCOL_TAGS` لازم دارد. ‏`path` تازه در هر دو، و `"tls": {"enabled": false}` در سرور؛ هستهٔ قدیمی‌تر
  کانفیگی را که `path` دارد رد می‌کند. [SSTP](features/protocols/sstp.md) را ببینید.
- **تکه‌تکه کردن TLS یک رشته است.** ‏`tls_fragment` (اقدام مسیریابی و TLS خروجی) یکی از `segment`،
  `disorder` یا `record` است، نه bool؛‏ ‏`tls_record_fragment` دیگر نیست. مقدار bool ‏`true` در پروفایل قدیمی
  باید `"segment"` شود.
- **API ‏libbox.‏** ‏`ConnectionOwner`، `WIFIState`، `PlatformUser`، `SetupOptions` و چند تای دیگر
  value type هستند؛ `StringIterator`، `Connections` و `ErrorMessage.Encode` دیگر نیستند. ‏`PlatformInterface.SystemCertificates()`
  هیدیفای حالا `[]string` برمی‌گرداند. گزارش‌ها دیگر رمز نمی‌شوند.
- **حذف‌شده‌ها.** جایگزینی common name گواهی OpenVPN برای کاربر peer، و سرویس‌های `ccm` و
  `ocm`. آداپتورهای OpenVPN و OpenConnect یک آداپتور عمومی VPN هستند.
- **فورک‌ها.** ‏`sing`، `sing-vmess`، `sing-openvpn`، `wireguard-go` و `sing-tun` با
  نسخه‌های بالادستی که `go.mod` مشخص کرده ادغام شدند. شاخهٔ هر فورک را پیش از اشاره‌گر زیرماژول‌ها push کنید.

## پخش روی شبکه‌ها (ترکیب اینترنت‌ها)

- `route.default_network_strategy: "spread"` از همهٔ شبکه‌های دستگاه هم‌زمان استفاده می‌کند ([صفحه](features/network-spread.md)).
  hiddify-core آن را، همراه `auto_detect_interface`، از تنظیم `network-bonding` می‌گذارد، و به
  خروجی‌های direct ‏`network_strategy: "default"` می‌دهد. hot reload نمی‌شود: اپ دوباره وصل می‌شود.
- در اندروید، اپ باید تا وقتی این تنظیم روشن است شبکهٔ موبایل را درخواست کند (`ConnectivityManager.requestNetwork`)، و
  وقتی هر شبکه‌ای می‌آید، می‌رود یا آدرس می‌گیرد دوباره `UpdateDefaultInterface` را صدا بزند،
  چون هسته فهرست شبکه‌ها را فقط همان موقع می‌خواند. شبکهٔ VPN باید به شکل
  `InterfaceTypeOther` گزارش شود، وگرنه هسته آن را یکی از شبکه‌ها می‌گیرد.

## همگام‌سازی فورک‌ها در دسامبر 2026

- **پروکسی‌های ساکت.** پروکسی HTTP یا SOCKS که اتصال را می‌پذیرد و هیچ‌وقت جواب نمی‌دهد بعد از 15 s شکست می‌خورد، پس اپ خطا را زودتر نشان می‌دهد.
- **Tailscale ناموفق.** هسته بدون آن شروع می‌شود. ‏`TailscaleEndpointStatus` وضعیت backend ‏`Failed` دارد، و
  `stateText` آن دلیل را نگه می‌دارد: آن را نشان دهید.
- **اندازه‌های نادرست AmneziaWG.** چنین پروکسی‌ای به شکل خروجی نامعتبر همراه خطایش بار می‌شود؛ بقیهٔ پروفایل کار می‌کند.
- **سرورها.** سرور MASQUE مسیرهایی را که کلاینت‌هایش اعلام می‌کنند نادیده می‌گیرد، مگر کاربر `allowed_routes` داشته باشد. سرور XHTTP
  به `X-Forwarded-For` فقط از آدرس‌های خصوصی یا `trusted_proxies` اعتماد می‌کند: محدوده‌های CDN را آنجا فهرست کنید.
- **گزینه‌های تازه.** ‏`disable_connection_id` (وارپ روی MASQUE؛‏ ‏`disable-connection-id` در گام WARP ‏hiddify-core) و
  `tcp_fragment` (mieru)، هر دو به‌طور پیش‌فرض خاموش.

## مخزن‌ها

همهٔ فورک‌ها مخزن GitHub زیر `github.com/hiddify/` دارند (`sing-tun`، `gvisor`، `wireguard-go`،
`amneziawg-go`، `sing-mux`، و قدیمی‌ترها). هنوز چیزی push نشده است: پیش از push کردن hiddify-sing-box،
شاخهٔ هر فورک را push کنید، وگرنه کامیت‌های submodule قابل دریافت نیستند.
