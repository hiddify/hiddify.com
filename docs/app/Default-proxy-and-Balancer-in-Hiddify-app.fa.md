---
title: اپ هیدیفای چطور سرور انتخاب می‌کند (انتخاب خودکار، پروکسی پیش‌فرض و Balancer)
description: "وقتی پروفایل چند سرور دارد: در نسخهٔ ۶ هدف‌های انتخاب خودکار (سریع‌ترین، پایدارترین، پخش بار، اولین سالم، بازی، استریم)، و در نسخهٔ ۵ پروکسی پیش‌فرض و استراتژی‌های Balancer، با مثال‌های ساده."
---

<div dir="rtl" markdown="1">

# اپ هیدیفای چطور سرور انتخاب می‌کند

خیلی از پروفایل‌ها بیش از یک سرور دارند. تا وقتی خودتان در صفحهٔ پروکسی‌ها سروری انتخاب نکرده‌اید، اپ تصمیم می‌گیرد ترافیک شما از کدام سرور برود. این تصمیم در نسخهٔ ۶ و نسخهٔ ۵ اپ فرق دارد؛ نسخهٔ خودتان را با دکمه‌های پایین انتخاب کنید (در **تنظیمات ← درباره** می‌بینید کدام نسخه را دارید).

<div class="hx-vtabs" data-vtabs role="tablist"><button type="button" data-ver="6">نسخهٔ ۶</button><button type="button" data-ver="5">نسخهٔ ۵</button></div>
<p class="hx-vold">نسخهٔ ۴ یا قدیمی‌تر دارید؟ <a href="/fa/app/How-to-install-Hiddify-app/">اپ را به‌روز کنید</a>؛ رایگان است و پروفایل‌ها و تنظیماتتان می‌مانند.</p>

<div class="hx-ver" data-ver="6" markdown="1">

## انتخاب خودکار با هدف { #auto-select }

در نسخهٔ ۶ به‌جای «پروکسی پیش‌فرض» و «استراتژی Balancer»، فقط **هدف** خودتان را انتخاب می‌کنید و اپ سرور را بر اساس آن انتخاب می‌کند: **تنظیمات ← انتخاب خودکار**. همین انتخاب را از دکمهٔ کوچک کنار نام سرور، روی کارت سرور در صفحهٔ اصلی، هم می‌توانید عوض کنید.

<div class="hi-grid c2">
<div class="hi-opt pick"><span class="hi-ic "><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M11 15H6l7-14v8h5l-7 14v-8Z"/></svg></span><div class="tx"><b>سریع‌ترین · پیش‌فرض</b><span>سروری با کمترین پینگ؛ فقط به سروری می‌رود که <b>به‌وضوح</b> سریع‌تر است.</span></div></div>
<div class="hi-opt"><span class="hi-ic green"><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12 2a3 3 0 0 0-3 3 3 3 0 0 0 2 2.83V9H8v2h3v8.92c-.74-.13-1.5-.34-2.21-.65-.74-.32-1.39-.71-1.97-1.18-.58-.47-1.04-.98-1.38-1.54L7 15l-4-3v3c0 .97.27 1.88.82 2.72A8.23 8.23 0 0 0 6 19.95c.87.64 1.84 1.14 2.88 1.5 1.05.36 2.09.55 3.12.55 1.03 0 2.07-.2 3.12-.56 1.04-.36 2.01-.86 2.88-1.49.92-.64 1.63-1.38 2.18-2.23.55-.84.82-1.75.82-2.72v-3l-4 3 1.56 1.55c-.34.56-.8 1.07-1.38 1.54-.58.47-1.23.86-1.97 1.18-.71.31-1.47.52-2.21.65V11h3V9h-3V7.83A3 3 0 0 0 15 5a3 3 0 0 0-3-3m0 2a1 1 0 0 1 1 1 1 1 0 0 1-1 1 1 1 0 0 1-1-1 1 1 0 0 1 1-1Z"/></svg></span><div class="tx"><b>پایدارترین</b><span>روی یک سرور سریع شروع می‌کند و تا وقتی کار کند روی <b>همان</b> می‌ماند.</span></div></div>
<div class="hi-opt"><span class="hi-ic amber"><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="m14 4 2.29 2.29-2.88 2.88 1.42 1.42 2.88-2.88L20 10V4M10 4H4v6l2.29-2.29 4.71 4.7V20h2v-8.41l-5.29-5.3"/></svg></span><div class="tx"><b>پخش بار</b><span>برنامه‌ها و سایت‌ها را بین <b>سه</b> سرور خوب پخش می‌کند؛ هر سایت سرور خودش را نگه می‌دارد.</span></div></div>
<div class="hi-opt"><span class="hi-ic "><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M10 7v2h2v8h2V7h-4m2-5a10 10 0 0 1 10 10 10 10 0 0 1-10 10A10 10 0 0 1 2 12 10 10 0 0 1 12 2Z"/></svg></span><div class="tx"><b>اولین سالم</b><span><b>اولین</b> سروری از پروفایل که کار می‌کند، به ترتیب خود پروفایل.</span></div></div>
<div class="hi-opt"><span class="hi-ic pink"><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M7 6h10a6 6 0 0 1 6 6 6 6 0 0 1-6 6c-1.78 0-3.37-.77-4.47-2h-1.06c-1.1 1.23-2.69 2-4.47 2a6 6 0 0 1-6-6 6 6 0 0 1 6-6M6 9v2H4v2h2v2h2v-2h2v-2H8V9H6m9.5 3a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3m3-3a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Z"/></svg></span><div class="tx"><b>بازی</b><span>پینگ کم و <b>ثابت</b>: لرزش پینگ هم سنجیده می‌شود، هر دقیقه.</span></div></div>
<div class="hi-opt"><span class="hi-ic green"><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M21 3H3c-1.11 0-2 .89-2 2v12a2 2 0 0 0 2 2h5v2h8v-2h5a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2m0 14H3V5h18m-5 6-7 4V7"/></svg></span><div class="tx"><b>استریم</b><span>سریع و ثابت، و <b>کم</b> سرور عوض می‌کند.</span></div></div>
</div>

<img alt="صفحهٔ انتخاب خودکار در اپ هیدیفای نسخهٔ ۶" src="/assets/app/Default-proxy-and-Balancer-in-Hiddify-app/fa-auto-select.webp" width="460" style="display:block;margin:0 auto;border-radius:14px">

!!! tip "لرزش پینگ (jitter) یعنی چه؟"
    پینگ هر سرور همیشه یکسان نیست: یک بار ۸۰ میلی‌ثانیه، بار بعد ۱۴۰. به این بالا و پایین رفتن **لرزش پینگ** می‌گویند. برای بازی و تماس تصویری، سرور ثابت از سروری که کمی سریع‌تر ولی پرنوسان است بهتر است. در هدف‌های **بازی** و **استریم** اپ این لرزش را هم اندازه می‌گیرد؛ هر بررسی چند درخواست بیشتر می‌فرستد.

### هر هدف چه می‌کند { #goals }

در مثال‌ها پروفایل سه سرور دارد. عدد کنار هر سرور پینگ آن است.

#### سریع‌ترین { #fastest }

همان «کمترین پینگ» نسخهٔ ۵، و حالا پیش‌فرض: همهٔ ترافیک از سریع‌ترین سرور می‌رود و فقط وقتی جابه‌جا می‌شود که سرور دیگری واضحاً سریع‌تر باشد (بیش از ۳۰ میلی‌ثانیه **و** بیش از ۲۰٪). بعد از هر جابه‌جایی دست‌کم ۳۰ ثانیه روی سرور تازه می‌ماند و اگر سرور از کار بیفتد، فوراً به بعدی می‌رود.

#### پایدارترین { #most-stable }

<div class="hi-ex"><div class="hd">مثال</div>
<div class="hi-row"><span class="n">۱</span><span class="why">شروع:</span><span class="hi-sv">A <small>۸۵ میلی‌ثانیه</small></span><span class="why">سریع‌ترین در لحظهٔ شروع</span></div>
<div class="hi-row"><span class="n">۲</span><span class="why">B سریع‌تر می‌شود:</span><span class="hi-sv b">B <small>۴۰ میلی‌ثانیه</small></span><span class="to"></span><span class="hi-sv">A</span><span class="why">می‌ماند: A هنوز کار می‌کند</span></div>
<div class="hi-row"><span class="n">۳</span><span class="why">A از کار می‌افتد:</span><span class="hi-sv down">A</span><span class="to"></span><span class="hi-sv b">B</span><span class="why">فقط حالا جابه‌جا می‌شود</span></div>
</div>

برای کسی که نمی‌خواهد سرورش عوض شود، مثلاً سایت‌هایی که با عوض شدن آدرس از حساب بیرونتان می‌کنند.

#### پخش بار { #spread }

<div class="hi-ex"><div class="hd">مثال</div>
<div class="hi-row"><span class="n">۱</span><span class="hi-tag">a.com</span><span class="to"></span><span class="hi-sv">A</span><span class="why">هر سایت در یکی از سه جای ثابت</span></div>
<div class="hi-row"><span class="n" style="visibility:hidden">۱</span><span class="hi-tag">b.com</span><span class="to"></span><span class="hi-sv b">B</span></div>
<div class="hi-row"><span class="n" style="visibility:hidden">۱</span><span class="hi-tag">c.com</span><span class="to"></span><span class="hi-sv c">C</span></div>
<div class="hi-row"><span class="n">۲</span><span class="hi-tag">a.com</span><span class="to"></span><span class="hi-sv">A</span><span class="why">دوباره و دوباره، همان سرور</span></div>
<div class="hi-row"><span class="n">۳</span><span class="why">B از کار می‌افتد:</span><span class="hi-tag">b.com</span><span class="to"></span><span class="hi-sv">D</span><span class="why">سرور چهارم پروفایل (D) جای B را می‌گیرد؛ a.com و c.com تکان نمی‌خورند</span></div>
</div>

- اپ سه سرور خوب پروفایل را نگه می‌دارد و هر **برنامه و سایت** همیشه به همان یکی می‌رود؛ پس سایت‌ها کمتر از حسابتان بیرونتان می‌کنند.
- سرور دیگری فقط وقتی جای یکی از این سه را می‌گیرد که از کار بیفتد، یا سرور بیرونی دست‌کم ۳۰ میلی‌ثانیه و نصف پینگ آن سریع‌تر باشد.
- اگر پروفایل کمتر از سه سرور داشته باشد، با همان‌ها کار می‌کند.

#### اولین سالم { #first-working }

اولین سروری که در پروفایل آمده و کار می‌کند انتخاب می‌شود (اگر پروفایل سروری را پیش‌فرض علامت زده باشد، اول همان) و تا وقتی کار کند عوض نمی‌شود. اگر از کار بیفتد، سرور بعدیِ فهرست. مناسب برای ارائه‌دهنده‌ای که سرورها را به ترتیب اولویت چیده است.

#### بازی { #gaming }

اپ سروری را انتخاب می‌کند که «پینگ + دو برابر لرزش پینگ» آن کمترین باشد. سرورها **هر دقیقه** بررسی می‌شوند (به‌جای هر ۱۰ دقیقه)، تا تغییر سرعت شبکه زود دیده شود.

<div class="hi-ex"><div class="hd">مثال</div>
<div class="hi-row"><span class="n">۱</span><span class="hi-sv">A <small>۵۰ میلی‌ثانیه، لرزش ۴۰</small></span><span class="hi-sv b">B <small>۷۰ میلی‌ثانیه، لرزش ۵</small></span><span class="to"></span><span class="hi-sv b">B</span><span class="why">۸۰ در برابر ۱۳۰: B ثابت‌تر است</span></div>
</div>

#### استریم { #streaming }

اپ سرور را با «پینگ + لرزش پینگ» می‌سنجد و فقط وقتی جابه‌جا می‌شود که سرور دیگری دست‌کم **۳۰٪** بهتر باشد. پس ویدیو وسط تماشا کمتر قطع و وصل می‌شود.

#### بیشترین سرعت { #highest-speed }

*از نسخهٔ ۶.۱.* پینگ کم همیشه به معنی دانلود سریع نیست. با این هدف، بعد از هر بررسی، سریع‌ترین سرورها یکی‌یکی واقعاً ۵۱۲ کیلوبایت یا بیشتر دانلود می‌کنند و اپ سروری را انتخاب می‌کند که سرعت بیشتری دارد. برای دانلودهای بزرگ و ویدیوی باکیفیت مناسب است.

!!! warning "اینترنت بیشتری مصرف می‌کند"
    هر بررسی از چند سرور چیزی دانلود می‌کند. روی بستهٔ اینترنت محدود از آن استفاده نکنید.

### بررسی سرورها با انتقال واقعی { #real-transfer }

*از نسخهٔ ۶.۱.* بعضی سرورها به پینگ جواب می‌دهند ولی ترافیک واقعی را عبور نمی‌دهند. وقتی این کلید روشن باشد، سریع‌ترین سرورها باید یک آپلود و دانلود کوچک را هم رد کنند و سروری که رد نکند فقط وقتی استفاده می‌شود که هیچ سرور دیگری کار نکند. **اندازهٔ آپلود** و **اندازهٔ دانلود** را خودتان انتخاب می‌کنید. به‌طور پیش‌فرض خاموش است، چون این هم اینترنت زیادی مصرف می‌کند.

*از نسخهٔ ۶.۳* سرورهایی که این‌طور یا با هدف «بیشترین سرعت» بررسی شده‌اند، در صفحهٔ پروکسی‌ها یک سرعت‌سنج کوچک دارند: سبز یعنی قبول و قرمز یعنی رد. سرور را نگه دارید تا در **بررسی خودکار سرعت** ببینید انتقالش چقدر طول کشیده است.

### هر چند وقت یک بار سرورها بررسی شوند { #test-interval }

در همان صفحه، **بررسی سرورها هر** را از ۱ تا ۶۰ دقیقه انتخاب می‌کنید. پیش‌فرض ۱۰ دقیقه است و برای **بازی** ۱ دقیقه. بررسی بیشتر یعنی واکنش سریع‌تر به کند شدن سرور، ولی کمی مصرف بیشتر باتری و اینترنت.

!!! note "چند نکته"
    - سروری که در صفحهٔ پروکسی‌ها **دستی** انتخاب کنید نگه داشته می‌شود تا دوباره در **انتخاب خودکار** هدفی انتخاب کنید.
    - اگر اشتراک شما خودش یک استراتژی Balancer تعیین کرده باشد (Round robin، Consistent hash یا Sticky session)، در هدف **پخش بار** همان استفاده می‌شود؛ توضیح هر کدام در بخش **نسخهٔ ۵** همین صفحه هست.
    - تنظیم قبلی شما خودکار منتقل می‌شود: «توزیع بار» به **پخش بار**، «اولین پروکسی» به **اولین سالم**، و بقیه به **سریع‌ترین**.

</div>

<div class="hx-ver" data-ver="5" markdown="1">

<div class="hi-grid c2">
<div class="hi-opt"><span class="hi-ic "><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M13 19h1a1 1 0 0 1 1 1h7v2h-7a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1H2v-2h7a1 1 0 0 1 1-1h1v-2H4a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-7v2M4 3h16a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1m5 4h1V5H9v2m0 8h1v-2H9v2M5 5v2h2V5H5m0 8v2h2v-2H5Z"/></svg></span><div class="tx"><b>پروکسی پیش‌فرض</b><span>از <b>یک</b> سرور استفاده شود (سریع‌ترین یا اولین)، یا ترافیک بین همه <b>پخش</b> شود.</span></div></div>
<div class="hi-opt"><span class="hi-ic green"><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12 3c-1.27 0-2.4.8-2.82 2H3v2h1.95L2 14c-.47 2 1 3 3.5 3s4.06-1 3.5-3L6.05 7h3.12c.33.85.98 1.5 1.83 1.83V20H2v2h20v-2h-9V8.82c.85-.32 1.5-.97 1.82-1.82h3.13L15 14c-.47 2 1 3 3.5 3s4.06-1 3.5-3l-2.95-7H21V5h-6.17C14.4 3.8 13.27 3 12 3m0 2a1 1 0 0 1 1 1 1 1 0 0 1-1 1 1 1 0 0 1-1-1 1 1 0 0 1 1-1m-6.5 5.25L7 14H4l1.5-3.75m13 0L20 14h-3l1.5-3.75Z"/></svg></span><div class="tx"><b>استراتژی Balancer</b><span>وقتی ترافیک پخش می‌شود: هر اتصال تازه به کدام سرور برود.</span></div></div>
</div>

!!! tip "دو کلمه که در این صفحه می‌بینید"
    - **پینگ** مدت زمانی است که سرور طول می‌کشد تا جواب بدهد، به میلی‌ثانیه. هر چه کمتر، سریع‌تر: ۸۵ میلی‌ثانیه از ۴۲۰ میلی‌ثانیه سریع‌تر است. اپ هر چند وقت یک بار خودش آن را اندازه می‌گیرد.
    - **اتصال** یک رشتهٔ ترافیک بین یک برنامه و یک سایت است. باز کردن یک صفحهٔ وب معمولاً چند اتصال را با هم باز می‌کند.

## پروکسی پیش‌فرض { #default-proxy }

<div class="hi-grid c3">
<div class="hi-opt pick"><span class="hi-ic "><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12 16a3 3 0 0 1-3-3c0-1.12.61-2.1 1.5-2.61l9.71-5.62-5.53 9.58c-.5.98-1.51 1.65-2.68 1.65m0-13c1.81 0 3.5.5 4.97 1.32l-2.1 1.21C14 5.19 13 5 12 5a8 8 0 0 0-8 8c0 2.21.89 4.21 2.34 5.65h.01c.39.39.39 1.02 0 1.41-.39.39-1.03.39-1.42.01A9.969 9.969 0 0 1 2 13 10 10 0 0 1 12 3m10 10c0 2.76-1.12 5.26-2.93 7.07-.39.38-1.02.38-1.41-.01a.996.996 0 0 1 0-1.41A7.95 7.95 0 0 0 20 13c0-1-.19-2-.54-2.9L20.67 8C21.5 9.5 22 11.18 22 13Z"/></svg></span><div class="tx"><b>کمترین پینگ</b><span>همهٔ ترافیک از <b>یک</b> سرور می‌رود: سریع‌ترین. انتخاب خوبی برای بیشتر کاربران.</span></div></div>
<div class="hi-opt"><span class="hi-ic green"><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12 3c-1.27 0-2.4.8-2.82 2H3v2h1.95L2 14c-.47 2 1 3 3.5 3s4.06-1 3.5-3L6.05 7h3.12c.33.85.98 1.5 1.83 1.83V20H2v2h20v-2h-9V8.82c.85-.32 1.5-.97 1.82-1.82h3.13L15 14c-.47 2 1 3 3.5 3s4.06-1 3.5-3l-2.95-7H21V5h-6.17C14.4 3.8 13.27 3 12 3m0 2a1 1 0 0 1 1 1 1 1 0 0 1-1 1 1 1 0 0 1-1-1 1 1 0 0 1 1-1m-6.5 5.25L7 14H4l1.5-3.75m13 0L20 14h-3l1.5-3.75Z"/></svg></span><div class="tx"><b>توزیع بار</b> · پیش‌فرض<span>اتصال‌ها بین <b>همهٔ</b> سرورها پخش می‌شوند، طبق <a href="#balancer-strategy">استراتژی Balancer</a>.</span></div></div>
<div class="hi-opt"><span class="hi-ic amber"><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M10 7v2h2v8h2V7h-4m2-5a10 10 0 0 1 10 10 10 10 0 0 1-10 10A10 10 0 0 1 2 12 10 10 0 0 1 12 2Z"/></svg></span><div class="tx"><b>اولین پروکسی</b><span>همیشه <b>اولین</b> سرور پروفایل، چه سریع باشد چه نه. اگر پروفایل یک سرور را پیش‌فرض علامت زده باشد، همان استفاده می‌شود.</span></div></div>
</div>

نصب تازه با **توزیع بار** و **Round robin** شروع می‌شود. همین که خودتان در صفحهٔ پروکسی‌ها سروری انتخاب کنید، همان سرور استفاده می‌شود و این گزینه در پس‌زمینه منتظر می‌ماند.

### کمترین پینگ: آرام، نه بی‌قرار

سریع‌ترین سرور ممکن است هر دقیقه عوض شود. اگر اپ با هر تغییر کوچک ترافیک شما را جابه‌جا می‌کرد، تماس‌ها و دانلودها مدام قطع می‌شدند؛ برای همین فقط وقتی جابه‌جا می‌شود که واقعاً ارزشش را داشته باشد.

در این مثال پروفایل سه سرور A، B و C دارد:

<div class="hi-ex"><div class="hd">مثال</div>
<div class="hi-row"><span class="n">۱</span><span class="why">درست بعد از وصل شدن، پیش از تست سرعت:</span><span class="hi-sv">A</span><span class="why">اولین سرور فهرست (ممکن است جواب ندهد)</span></div>
<div class="hi-row"><span class="n">۲</span><span class="why">نتیجهٔ تست:</span><span class="hi-sv">A <small>۵۲۰ میلی‌ثانیه</small></span><span class="hi-sv b">B <small>۸۵ میلی‌ثانیه</small></span><span class="to"></span><span class="hi-sv b">B</span><span class="why">همهٔ ترافیک به سریع‌ترین می‌رود</span></div>
<div class="hi-row"><span class="n">۳</span><span class="why">کمی بعد:</span><span class="hi-sv c">C <small>۷۰ میلی‌ثانیه</small></span><span class="to"></span><span class="hi-sv b">B</span><span class="why">C فقط کمی سریع‌تر است: جابه‌جا نمی‌شود</span></div>
<div class="hi-row"><span class="n">۴</span><span class="why">B از کار می‌افتد:</span><span class="hi-sv down">B</span><span class="to"></span><span class="hi-sv c">C</span><span class="why">بعدی فوراً جایش را می‌گیرد</span></div>
</div>

- بعد از هر جابه‌جایی، اپ دست‌کم ۳۰ ثانیه روی سرور تازه می‌ماند.
- فقط وقتی جابه‌جا می‌شود که سرور دیگری واضحاً سریع‌تر باشد: بیش از ۳۰ میلی‌ثانیه **و** بیش از ۲۰٪. اگر سرور از کار بیفتد، فوراً جابه‌جا می‌شود.
- اتصال‌هایی که از قبل باز هستند روی همان سروری که شروع شده‌اند می‌مانند.

## استراتژی Balancer { #balancer-strategy }

وقتی **پروکسی پیش‌فرض** روی **توزیع بار** است، اپ همه‌چیز را از یک سرور نمی‌فرستد: اتصال‌های شما را بین همهٔ سرورهای پروفایل پخش می‌کند. **استراتژی Balancer** تعیین می‌کند هر اتصال تازه به کدام سرور برود.

!!! tip "یک فروشگاه با سه صندوق را تصور کنید"
    سرورهای شما صندوق‌ها هستند و اتصال‌هایتان مشتری‌ها.

    - **Round robin** مشتری‌ها را به نوبت به صندوق‌ها می‌فرستد: اول، دوم، سوم، و دوباره اول.
    - **Consistent hash** به هر خانواده صندوق خودش را می‌دهد، همیشه همان یکی، امروز و فردا.
    - **Sticky session** هر خانواده را بار اول به یک صندوق تصادفی می‌فرستد و آن‌ها تا وقتی از فروشگاه بیرون نرفته‌اند، دوباره سراغ همان صندوق می‌روند.

در مثال‌های پایین، پروفایل سه سرور دارد. عدد کنار هر سرور پینگ آن است: هر چه کمتر، سریع‌تر.

<div class="hi-servers"><span class="hi-sv">A <small>۸۵ میلی‌ثانیه</small></span><span class="hi-sv b">B <small>۱۲۰ میلی‌ثانیه</small></span><span class="hi-sv c">C <small>۱۹۰ میلی‌ثانیه</small></span></div>

<figure class="hi-diag">
<picture><source media="(max-width: 700px)" srcset="/assets/app/Routing-in-Hiddify-app/fa-diagram-balancer-m-light.webp"><img alt="سه استراتژی Balancer: Round robin، Consistent hash و Sticky session" src="/assets/app/Routing-in-Hiddify-app/fa-diagram-balancer-light.webp#only-light" loading="lazy"></picture>
<picture><source media="(max-width: 700px)" srcset="/assets/app/Routing-in-Hiddify-app/fa-diagram-balancer-m-dark.webp"><img alt="سه استراتژی Balancer: Round robin، Consistent hash و Sticky session" src="/assets/app/Routing-in-Hiddify-app/fa-diagram-balancer-dark.webp#only-dark" loading="lazy"></picture>
</figure>

### Round robin: همه به نوبت

هر اتصال تازه به **سرور بعدی در صف** می‌رود: A، بعد B، بعد C، و دوباره A.

<div class="hi-ex"><div class="hd">مثال</div>
<div class="hi-row"><span class="n">۱</span><span class="hi-tag">a.com</span><span class="to"></span><span class="hi-sv">A</span><span class="why">نوبت A</span></div>
<div class="hi-row"><span class="n">۲</span><span class="hi-tag">a.com</span><span class="to"></span><span class="hi-sv b">B</span><span class="why">نوبت B: همان سایت، حالا روی سروری دیگر</span></div>
<div class="hi-row"><span class="n">۳</span><span class="hi-tag">b.com</span><span class="to"></span><span class="hi-sv c">C</span><span class="why">نوبت C</span></div>
<div class="hi-row"><span class="n">۴</span><span class="hi-tag">c.com</span><span class="to"></span><span class="hi-sv">A</span><span class="why">دوباره A</span></div>
<div class="hi-row"><span class="n">۵</span><span class="why">C خیلی کند می‌شود (۴۲۰ میلی‌ثانیه):</span><span class="hi-sv off">C</span><span class="why">تا دوباره سریع نشده، نوبتش رد می‌شود</span></div>
</div>

- نوبت با هر **اتصال** جلو می‌رود، نه با هر کلیک. یک صفحه چند اتصال باز می‌کند، پس یک صفحه ممکن است از چند سرور برود.
- برای همین بعضی سایت‌ها از حسابتان خارجتان می‌کنند یا کپچا می‌خواهند: می‌بینند آدرس شما عوض می‌شود.
- سروری که **خیلی کندتر** از سریع‌ترین سرور باشد، کنار گذاشته می‌شود و وقتی دوباره به اندازهٔ کافی سریع شد، به نوبت برمی‌گردد. «خیلی کندتر» یعنی بیش از دو برابر پینگ سریع‌ترین، و هیچ‌وقت کمتر از ۲۰۰ میلی‌ثانیه: وقتی A ۸۵ میلی‌ثانیه است، C با ۱۹۰ میلی‌ثانیه هنوز نوبت می‌گیرد، ولی C با ۴۲۰ میلی‌ثانیه رد می‌شود.
- تا اولین تست سرعت تمام نشده، همهٔ سرورها نوبت می‌گیرند، حتی سروری که ممکن است جواب ندهد.
- مناسب برای: پخش ترافیک سنگین (دانلود، ویدیوی زیاد) بین همهٔ سرورها.

### Consistent hash: هر سایت، سرور خودش

**اسم سایت** سرورش را تعیین می‌کند. یک سایت همیشه به همان سرور می‌رود، حتی بعد از قطع و وصل.

<div class="hi-ex"><div class="hd">مثال</div>
<div class="hi-row"><span class="n">۱</span><span class="hi-tag">a.com</span><span class="to"></span><span class="hi-sv">A</span><span class="why">هر سایت سرور خودش را دارد</span></div>
<div class="hi-row"><span class="n" style="visibility:hidden">۱</span><span class="hi-tag">b.com</span><span class="to"></span><span class="hi-sv b">B</span></div>
<div class="hi-row"><span class="n" style="visibility:hidden">۱</span><span class="hi-tag">c.com</span><span class="to"></span><span class="hi-sv c">C</span></div>
<div class="hi-row"><span class="n">۲</span><span class="hi-tag">b.com</span><span class="to"></span><span class="hi-sv b">B</span><span class="why">بارها و بارها، هر بار</span></div>
<div class="hi-row"><span class="n">۳</span><span class="why">B از کار می‌افتد:</span><span class="hi-tag">b.com</span><span class="to"></span><span class="hi-sv">A</span><span class="why">فعلاً</span></div>
<div class="hi-row"><span class="n">۴</span><span class="why">B برمی‌گردد:</span><span class="hi-tag">b.com</span><span class="to"></span><span class="hi-sv b">B</span><span class="why">به سرور خودش برمی‌گردد</span></div>
</div>

- «سایت» یعنی دامنهٔ اصلی: `example.com` شامل `www.example.com` و `mail.example.com` هم می‌شود. اتصالی که اسم ندارد، با آدرس IP‌اش حساب می‌شود.
- اسم تعیین می‌کند، نه سرعت؛ پس ممکن است سایتی سرور کندتری بگیرد (اینجا `c.com` روی C می‌ماند).
- سایت تا وقتی فهرست سرورهایتان عوض نشده، سرورش را نگه می‌دارد؛ اضافه یا کم کردن سرور ممکن است بعضی سایت‌ها را جابه‌جا کند.
- اگر سرورش از کار بیفتد یا خیلی کندتر از سریع‌ترین سرور شود (مثل Round robin)، سایت مدتی از سرور دیگری استفاده می‌کند و بعد برمی‌گردد.
- مناسب برای: سایت‌هایی که در آن‌ها وارد حسابتان می‌شوید (بانک، ایمیل، شبکه‌های اجتماعی)، روی همهٔ دستگاه‌ها و بعد از هر قطع و وصل.

### Sticky session: اولین سرور می‌چسبد

اولین بار که سایتی را باز می‌کنید، یک سرور **تصادفی** می‌گیرد و تا وقتی قطع نکرده‌اید، همان را نگه می‌دارد.

<div class="hi-ex"><div class="hd">مثال</div>
<div class="hi-row"><span class="n">۱</span><span class="hi-tag">a.com</span><span class="to"></span><span class="hi-sv b">B</span><span class="why">بار اول: تصادفی انتخاب شد</span></div>
<div class="hi-row"><span class="n">۲</span><span class="hi-tag">a.com</span><span class="to"></span><span class="hi-sv b">B</span><span class="why">سایت سرورش را نگه می‌دارد</span></div>
<div class="hi-row"><span class="n">۳</span><span class="why">B از کار می‌افتد:</span><span class="hi-tag">a.com</span><span class="to"></span><span class="hi-sv c">C</span><span class="why">به سرور دیگری می‌رود</span></div>
<div class="hi-row"><span class="n">۴</span><span class="why">B برمی‌گردد:</span><span class="hi-tag">a.com</span><span class="to"></span><span class="hi-sv c">C</span><span class="why">همان‌جا که هست می‌ماند</span></div>
<div class="hi-row"><span class="n">۵</span><span class="why">قطع و وصل می‌کنید: هر سایت یک سرور تصادفی تازه می‌گیرد.</span></div>
</div>

- «سایت» همان معنای Consistent hash را دارد.
- برخلاف Consistent hash، سایتی که جابه‌جا شده **برنمی‌گردد**، و قطع و وصل همهٔ انتخاب‌ها را فراموش می‌کند.
- هر دستگاه جدا انتخاب می‌کند: روی دستگاه دیگری که از اتصال شما استفاده می‌کند، همان سایت ممکن است سرور دیگری بگیرد.
- اپ حداکثر ۱۰۰۰ سایت را به خاطر می‌سپارد؛ بعد از آن، قدیمی‌ترین فراموش می‌شود و دوباره انتخاب می‌شود.
- سروری که خیلی کندتر از سریع‌ترین سرور باشد (مثل Round robin)، از کار افتاده حساب می‌شود.
- مناسب برای: ورود به حساب سایت‌ها، و در عین حال پخش سایت‌های مختلف بین سرورهای مختلف.

### کدام را انتخاب کنم؟

| | Round robin | Consistent hash | Sticky session |
|---|---|---|---|
| هر سایت یک سرور؟ | نه | بله | بله |
| بعد از قطع و وصل | — | همان سرور | سرور تازه |
| وقتی سرورش برگشت | — | به آن برمی‌گردد | همان‌جا می‌ماند |
| مناسب برای | دانلود سنگین | ورود به حساب | ورود به حساب، پخش بیشتر |

در همهٔ استراتژی‌ها، اتصال‌هایی که از قبل باز هستند روی همان سروری که شروع شده‌اند می‌مانند (مگر اینکه آن سرور از کار بیفتد)؛ فقط اتصال‌های تازه از استراتژی پیروی می‌کنند. اگر سایت‌ها مدام از حسابتان خارجتان می‌کنند یا کپچا می‌خواهند، از **Round robin** به **Consistent hash** یا **Sticky session** بروید.

</div>

## مقاله‌های مرتبط

- [اشتراک‌های بزرگ: فقط سریع‌ترین پروکسی‌ها بیدار می‌مانند](Big-subscriptions-in-Hiddify-app.md)
- [مسیریابی در اپ هیدیفای](Routing-in-Hiddify-app.md)
- [انتخاب برنامه‌هایی که از VPN استفاده می‌کنند](Per-app-routing-in-Hiddify-app.md)
- [زنجیره، امنیت بیشتر و رفع فیلتر پروکسی](Chain-Extra-security-and-Proxy-unblocker.md)
- [آموزش کار با اپ هیدیفای](How-to-use-Hiddify-app.md)

</div>
