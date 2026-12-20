---
description: "Choose a Users.au SDK, starter kit or guide for JavaScript, Vue, React, Next.js, iOS, Android, desktop and CLI, Laravel, Socialite or Synology DSM."
---

# Choose an integration

| Application | Guide | What it provides |
| --- | --- | --- |
| Vanilla JavaScript or TypeScript, Vue 3, React, browser-based Next.js | [Frontend Client](frontend-client.md) | Browser sign-in with authorization code and PKCE. |
| Chrome, Edge or Firefox extension | [Browser extension sign-in](browser-extension.md) | Use the browser identity API with S256 PKCE. |
| Native iOS app | [iOS SDK](ios-client.md) | Hosted sign-in with Swift and the system authentication sheet. |
| Native Android app | [Android SDK](android-client.md) | Hosted sign-in with Kotlin and browser Custom Tabs. |
| Desktop or CLI app | [Desktop and CLI sign-in](desktop-client.md) | Hosted sign-in in the system browser with a loopback or custom callback. |
| CLI, TV or device without a browser | [Device code sign-in](device-code.md) | Confirm sign-in on a separate phone or computer. |
| Try an iOS example | [iOS Starter Kit](ios-client.md#run-the-starter-kit) | SwiftUI example with project setup, sign-in and session controls. |
| Try an Android example | [Android Starter Kit](android-client.md#run-the-starter-kit) | Jetpack Compose example with project setup, sign-in and session controls. |
| An existing Laravel application | [Laravel Client](laravel-client.md) | Routes, configuration, migrations and local account integration. |
| An existing Laravel app with custom authentication controllers | [Laravel Socialite](socialite-provider.md) | A Users.au OAuth provider for Socialite. |
| A new Laravel application | [Laravel Starter Kit](laravel-starter-kit.md) | An example app with a login page and an authenticated dashboard. |
| A new Next.js application with server-side sign-in | [Next.js Starter Kit](nextjs-starter-kit.md) | NextAuth, server-side credentials and application access checks. |
| A backend reading or managing users | [Server application](../guide/server-user-management.md) | Use client credentials with the user-management permissions granted by the project. |
| Synology DSM | [Synology DSM](synology-dsm.md) | OpenID Connect SSO mapped to existing DSM accounts. |
| Another framework or OIDC client | [OAuth & OpenID Connect](../guide/oauth-oidc.md) | Discovery and the authorization-code flow. |

The [Users-au GitHub organization](https://github.com/Users-au) hosts the SDKs and starter kits. Follow each repository's runtime and version requirements.
