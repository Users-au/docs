---
description: "Connect a website, mobile app, desktop app, device or server to a Users.au project: create the application, copy its settings and secret, and change them later."
---

# Connect an application

<Places on="admin" />

Each website, app or server that uses your sign-in gets its own entry. You create it here and hand the settings to your developer or coding assistant.

## Your applications {#list}

<Where to="apps" />

![The list of connected applications](/images/en/apps.webp)

1. **Add application.** Creates a new one.
2. Press an application to see and change its settings.
3. **Require users to approve the permissions requested by OAuth applications.** Leave it off for your own apps. Turn it on when apps of other companies use your sign-in.

## Add one {#create}

<Where to="new-app" again />

![The form for a new application](/images/en/new-app.webp)

1. What kind of application it is: see the table below.
2. **Internal name.** Only admins see it, for example "Booking app (test)".
3. **Name shown to users.** The name of your product. People see it when they sign in.
4. **Callback URLs.** Where people return after signing in. Your developer or the [integration guide](../integrations/index.md) gives you this address; it must match exactly.
5. **Create.**

| Choose | For |
| --- | --- |
| **Web** | A website where people sign in in their browser |
| **iOS app**, **Android app** | An app for iPhone, iPad or Android |
| **Desktop / CLI** | A program on a computer, or a command-line tool |
| **Browser extension** | An extension for Chrome, Edge or Firefox |
| **Device code** | A TV or another device without a convenient browser |
| **Server application** | Your own server, to [manage users](server-user-management.md) without anyone signing in. Only the project owner can add one |

## Copy the settings {#setup}

This page appears once, right after you create an application that has a secret. Don't close it before you have saved the secret.

<Where to="new-app" again />

![The setup page with instructions for a coding assistant and the client secret](/images/en/app-setup.webp)

1. **Copy instructions for AI.** Paste them into your coding assistant. They hold everything except the secret. The other tabs have steps for Laravel, PHP, Node.js and OpenID Connect.
2. **Application secret (Client Secret).** Put it straight into the private settings of your server. Never send it in a chat, and never put it in an app or a web page.
3. Tick this when both are saved.
4. **Configured — finish setup.** The secret is hidden from now on.

## Change it later {#change}

<Where to="app" again />

![The settings of an application](/images/en/app.webp)

1. **Issuer URL.** The sign-in address your app uses. It follows your [primary domain](custom-domain.md).
2. **Application ID (Client ID).** Not secret.
3. **Add callback URL.** One for each address your app runs on, such as test and live.
4. **Reset client secret.** For a lost or leaked secret. The old one stops working at once, so have your developer ready to enter the new one.
5. **Save.** Saves the names and addresses.
6. **⋯** has **Revoke this OAuth integration**. Nobody can sign in to that app any more.

Further down are settings for developers: ID tokens, [token lifetimes](api-reference.md#token-lifetimes), and [branding per sign-in](oauth-oidc.md#pushed-authorization-and-application-context).

## If sign-in does not work {#problems}

| What you see | What to check |
| --- | --- |
| A message about the callback or redirect address | The address in your app and here differ. Compare every character, including `https` and the last `/`. |
| The app says the client is invalid | The Client ID or secret in the app is an old one. |
| People are sent back to sign-in again and again | The app still uses an old sign-in address: see [Custom sign-in domain](custom-domain.md#update-the-connected-website). |
