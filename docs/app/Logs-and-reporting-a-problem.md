---
title: Logs and reporting a problem in the Hiddify app
checked: "6.4.0"
---

<div dir="ltr" markdown="1">

# Logs and reporting a problem in the Hiddify app

When something does not work, the logs say why. This page shows where they are, how to save them, and how to send a report to the Hiddify developers without your servers or passwords in it.

!!! note "Checked with Hiddify app {{ checked }}"
    The screenshots come from Android. On computers the Logs page is in the sidebar.

## The Logs page

Open **Settings → Logs**.

<img width=260 alt="The Logs page" src="/assets/app/Logs-and-reporting-a-problem/en-logs.webp" style="display:block;margin:0 auto">

1. **Buffer**: how many lines are kept on the page.
2. Pause, clear and share the logs.
3. **Full report**: makes a report for the developers (see below).
4. **Category** and **Level** filter the lines; the **Filter** box above searches them.
5. **Core level**: how much the core writes. It takes effect after you reconnect; set it to **debug** only while you look for a problem.

The share button saves or sends the logs:

<img width=260 alt="Saving the logs" src="/assets/app/Logs-and-reporting-a-problem/en-log-share.webp" style="display:block;margin:0 auto">

1. **Recent logs**: what you see on the page.
2. **App and core log**: errors from both, across runs.
3. **Core log**: everything the core recorded.
4. **Diagnostics report**: crash reports, logs, the connection state and your settings, without servers or passwords, in one file.

If the core crashed, a **Core crash** item also appears: what the core was doing when it last crashed.

!!! warning
    The **Recent logs**, **App and core log** and **Core log** files can contain your server addresses. Look at them before you post them anywhere public. The **Diagnostics report** and **Full report** remove servers, keys and passwords.

## Report a problem

Open **Settings → About → Report a problem**, or **Full report** on the Logs page.

<img width=260 alt="Report a problem" src="/assets/app/Logs-and-reporting-a-problem/en-about.webp" style="display:block;margin:0 auto">

The report holds the logs, the app and connection state and your settings, as one zip file. IPs, domains and keys are removed **on your device**, before anything leaves it, and the logs are encrypted.

### Step 1: catch the problem in the act (recommended)

First the app offers to record the problem while it happens. The normal log keeps only a little; the **detailed** log shows the developers exactly what went wrong.

<img width=260 alt="Catch the problem in the act" src="/assets/app/Logs-and-reporting-a-problem/en-report-trace.webp" style="display:block;margin:0 auto">

1. Tap **Start detailed logging**. It turns on for **10 minutes** and then turns itself off.
2. If you are not connected, connect (if you are, the app reconnects by itself), and make the problem happen once more: do exactly what you did when it went wrong.
3. Come back to **Report a problem** and send the report.

If the problem can't be repeated, or you are in a hurry, tap **Skip**.

### Step 2: say what happened

Write in a few words what you did, what you expected and what you saw instead. It is optional, but it helps a lot. Tap **Continue**.

<img width=260 alt="What happened?" src="/assets/app/Logs-and-reporting-a-problem/en-report-describe.webp" style="display:block;margin:0 auto">

### Step 3: choose how to send it

The app prepares the file (for example `hiddify-001.zip`) and asks **How do you want to send it?**

<img width=260 alt="How do you want to send it?" src="/assets/app/Logs-and-reporting-a-problem/en-report-send.webp" style="display:block;margin:0 auto">

- **Telegram** (Recommended): to the support bot. Private: only the Hiddify support team sees the report, and they can answer you there.
- **Hiddify**: the app uploads the report itself. Some builds of the app don't have this option.
- **Email**: to the Hiddify team. Private.
- **GitHub**: a new GitHub issue. **Public**: anyone can read the issue and download the file. You need a GitHub account.
- **Local only**: nothing is sent. Keep the file, look inside it, or send it yourself later.

For Telegram, email and GitHub, the app shows short steps below: save the report (**Share**, then **Save to Files** or **Downloads**), open the bot, mail or GitHub page, attach the file and send it. Tap **Done** when you have sent it.

## After a crash

If the app crashed the last time, it asks at the next start: **Hiddify crashed last time**, with the same ways to send a report. Sending it helps the developers fix the crash.

## Related articles

- [When the Hiddify app doesn't connect](Troubleshooting-in-Hiddify-app.md)
- [How to use the Hiddify app](How-to-use-Hiddify-app.md): add a profile, connect, the basic settings
- [How to install the Hiddify app](How-to-install-Hiddify-app.md)

</div>
