---
description: "Choose which profile fields a Users.au project collects, such as phone number or address, and which ones only administrators can change."
---

# Profile fields

<Places on="admin" />

Every account has a name and an email address. Ask for more only when your app needs it: all other fields are off at first.

## Choose the fields {#choose}

<Where to="profile" />

![Profile collection with groups of fields to tick](/images/en/profile.webp)

1. Tick a field, such as a preferred username or phone number. People fill it in under **More about you** in their account.
2. **Only administrators can change.** People can see the value, but only you can change it, on their page in [User Management](users.md#one-person).
3. **Save.**

Turn on the lock for any field another system uses to recognise people. [Synology DSM](../integrations/synology-dsm.md) opens the files of whoever has the matching username.

## Turn a field off {#turn-off}

The field disappears, nobody can edit it, and apps no longer receive it. Values already saved are kept, and come back if you turn it on again.

## Use the fields in an app {#in-apps}

Your developer asks for them with scopes: see [Profiles and interface preferences](profiles-preferences.md).
