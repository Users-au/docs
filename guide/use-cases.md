---
description: "Examples of how different projects set up Users.au: a customer website, a staff tool, an app with several clients, an internal NAS, and a white-label product."
---

# Use cases

Five examples. Start with the one closest to yours: it says what to set up and what to leave out. The names and details are made up.

| Your project | What matters most |
| --- | --- |
| [A website with customer accounts](#customers) | Easy to register, your own look, few support questions |
| [A tool for staff only](#staff) | Nobody can register, strong sign-in, quick to block someone |
| [A website, an iPhone app and an Android app](#apps) | One account everywhere |
| [Shared files on a Synology NAS](#nas) | Staff use their usual sign-in |
| [A product that serves several brands](#brands) | Each brand has its own look |

## A website with customer accounts {#customers}

A studio takes bookings on its website. Customers sign in a few times a year and forget their password.

1. In [Sign-in and access](sign-in-settings.md#sign-in-and-access), choose **Email, then an email code**, so there is no password to forget. Turn on **Google** for one-press sign-in.
2. Leave **Let new people create an account** on.
3. Add the studio's [logo, colours and a photo](appearance.md).
4. Turn on [bot protection](sign-in-settings.md#bot-protection), since anyone can register.
5. Use a [domain of the studio](custom-domain.md), so customers recognise the address.

**On a normal day:** a customer who says "I can't get in" is found in [User Management](users.md) by email. Their recent sign-ins show what went wrong.

## A tool for staff only {#staff}

Twelve people use an internal tool. Only invited people may come in.

1. Turn off **Let new people create an account**.
2. [Create each person](users.md#invite-users) and send a sign-in invitation.
3. For **After the password, is another check needed?**, choose **An authenticator app or passkey every time**. The page shows how many people still have to set one up.
4. Set [Automatic sign-out](sign-in-settings.md#sessions) to a working day, 600 minutes.

**When someone leaves:** press **Block access** on their page. They are signed out and can't sign in again. Their history stays.

## A website, an iPhone app and an Android app {#apps}

One product, three places to sign in.

1. [Connect three applications](connect-app.md): **Web**, **iOS app** and **Android app**. Give all three the same **Name shown to users**, and different internal names.
2. Developers use the [iOS SDK](../integrations/ios-client.md) and [Android SDK](../integrations/android-client.md). Both open the same sign-in page, so new sign-in settings need no app update.
3. Language, time zone and theme can [follow the person](profiles-preferences.md) from one app to the next.

People have one account and one password, and see all three under **Apps and Websites** in their account.

## Shared files on a Synology NAS {#nas}

An office keeps its files on a Synology NAS and wants the same sign-in as for its other tools.

1. In [Profile collection](profile-fields.md), turn on **Preferred username** and **Only administrators can change**.
2. Enter the NAS account name of each person on their page in User Management.
3. Follow [Synology DSM](../integrations/synology-dsm.md).

The lock matters: without it, someone could type a colleague's name and open their files.

## A product that serves several brands {#brands}

A booking platform signs in customers for many businesses. Each business wants its own logo on the sign-in page.

1. [Connect the platform](connect-app.md) as a **Web** application.
2. On the application's page, allow **dynamic branding and callback URLs** (PAR).
3. The platform's server sends the brand and return address with each sign-in. See [Pushed authorization and application context](oauth-oidc.md#pushed-authorization-and-application-context).

Customers see the business they came from, and the platform keeps one list of users.
