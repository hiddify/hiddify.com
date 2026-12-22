---
title: Manage many users on HiddifyManager
description: Create up to 10,000 users at once, renew, disable or delete a group of users, and keep the list in order with filters, tags and pins in HiddifyManager.
weight: -46
---

<div dir="ltr" markdown="1">

# Manage many users

!!! info "Written for HiddifyManager v14.5"
    The pictures and steps on this page are from HiddifyManager v14.5.

If you have dozens or hundreds of users, you don't need to open them one by one. On the **Users** page you can create many users at once, change a whole group together, and find people quickly.

<img width=900 alt="The Users page with its filters, search box and list" src="/assets/manager/Manage-many-users-on-HiddifyManager/en-list.webp" style="display:block;margin:0 auto">

## Create many users at once { #create-many }

Useful for sellers who prepare accounts in advance.

1. Open **Users**. Click the small arrow next to **Add User** and choose **Add Many Users**.
2. **Name Prefix:** the shared part of the names. With `Shop-30d`, the users are named `Shop-30d-01`, `Shop-30d-02` and so on.
3. **How Many:** from 1 to 10,000.
4. Set the **Usage Limit**, the **Reset Period** and the **Package Length**. Everyone gets the same package. You can also give them a **Tag** and a **Note**.
5. Click **Create**. To put them at the end of the list instead of the top, use the arrow on this button.

<img width=560 alt="The Add Many Users window" src="/assets/manager/Manage-many-users-on-HiddifyManager/en-many.webp" style="display:block;margin:0 auto">

When it is done, the **User Links** window opens. Choose the domain for the links in **Link Domain**, then click **Copy All** or **Download .txt**. The links work after a minute or two.

The days of each user start at **their own first connection**, so unsold accounts don't lose any time.

## Change a group of users together { #bulk }

1. Tick the box next to each user. To pick everyone in the list, tick one and then click **Select all … users**. With a filter on, this means everyone the filter shows.
2. Choose what to do in the bar that appears:

<img width=900 alt="Three users selected, with the actions bar above the list" src="/assets/manager/Manage-many-users-on-HiddifyManager/en-bulk.webp" style="display:block;margin:0 auto">

| Button | What it does |
|---|---|
| **Message** | Sends a Telegram message to the ones who started your bot |
| **Enable** / **Disable** | Turns their connection on or off. Nothing is deleted |
| **Reset Usage** | Their used data goes back to zero |
| **Reset Days** | Their package starts again at their next connection |
| **Add Limits** | Adds data, days or both to what each user already has |
| **Tag** | Adds or removes tags |
| **Delete** | Removes the users. They can no longer connect |

The servers get the change over the next minute or two.

!!! tip "Two common jobs"
    - **Renew the same package:** select the users, then click **Reset Days** and **Reset Usage**.
    - **Make up for an outage:** select everyone, click **Add Limits**, and enter for example 2 days and 0 GB. Users with unlimited days stay unlimited.

## Find users with filters { #filters }

Click a filter above the list; click it again to clear it.

| Filter | Who it shows |
|---|---|
| **Online** | Connected in the last 2 minutes |
| **Active** | Enabled, with days and data left |
| **Expiring Soon** | Active, ending within a week |
| **Low on Data** | Active, with 80% or more of the data used |
| **Not Started** | Never connected yet |
| **Not seen for a week** | Connected before, but not in the last 7 days |
| **Has Telegram** | Started your bot, so they can get messages |
| **Out of Data**, **Expired**, **Disabled** | Can't connect now |

The search box looks in names, UUIDs and notes.

## Tags and pins { #tags }

Click the small circle next to a user's name to give them a coloured **tag**. **Family**, **Friends**, **Work**, **Important** and **Free** are ready, and you can make your own with **New Tag**. Then show only one group with **Filter by Tag**.

**Pin** in the same menu keeps a user at the top of the list.

!!! warning "Deleting a tag"
    If you delete a tag, it is taken off everyone who has it. The users themselves are not deleted.

## Other ways to keep the list in order

- **Drag** the handle at the start of a row to move a user up or down.
- **Group by Admin** puts the users of each admin together.
- **Inline Edit** lets you change the name, limit, expiry or note right in the list, without opening the user.
- The refresh button's menu updates the list automatically, for example every minute.

## Related articles

- [Every part and setting of the panel](/manager/configuration-and-advanced-settings/How-to-configure-Hiddify-panel-properly/#users)
- [Inbox, free test and messages](/manager/configuration-and-advanced-settings/Inbox-free-test-and-messages-on-HiddifyManager/)
- [My account and admin security](/manager/configuration-and-advanced-settings/My-account-and-admin-security-in-HiddifyManager/)
- [Create users with the API](/manager/contribution/How-to-use-API-in-HiddifyManager-project/)

</div>
