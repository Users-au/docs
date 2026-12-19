---
description: "Add Users.au hosted sign-in to a Kotlin Android app with Custom Tabs, S256 PKCE and token refresh."
---

# Android SDK

Add Users.au hosted sign-in to a Kotlin app on Android 6.0 (API 23) or later. The SDK opens a browser Custom Tab when available and returns control to your app. It exchanges the authorisation code using S256 PKCE and provides token refresh and a typed user profile. Your Users.au project determines which sign-in methods and verification steps users see.

## Register the app

Use your project's primary HTTPS URL as the issuer. Ask your Users.au administrator to provision a public OAuth authorisation-code client for the Android app and register its exact redirect URL. Use a separate client ID for each app platform.

For a custom scheme, set the `appAuthRedirectScheme` manifest placeholder to a reverse-domain scheme such as `com.example.android` and register `com.example.android:/oauth/callback` with Users.au. You can also use a verified Android App Link with an HTTPS callback. [Callback setup](https://github.com/Users-au/android-client#register-the-app)

## Install and sign in

For a tagged release, use the Maven ZIP from [GitHub Releases](https://github.com/Users-au/android-client/releases). To try the current SDK from [source](https://github.com/Users-au/android-client), use JDK 17 and Android SDK Platform 35, then publish the library to your local Maven cache with `./gradlew :sdk:publishReleasePublicationToMavenLocal`. Follow the [Gradle setup](https://github.com/Users-au/android-client#install) for the installation option you choose.

Create a `UsersAuClient` with a `UsersAuConfiguration` containing your issuer, client ID, and registered redirect URL. Launch `signInIntent()` through the Android Activity Result API. Pass the result to `completeSignIn()`, then use the returned tokens to call `userInfo()`. [Kotlin example](https://github.com/Users-au/android-client#sign-in)

## Renew and sign out

Keep persistent tokens in app-private storage encrypted with a key from the Android Keystore. Call `refresh()` before expiry and replace the stored tokens with the returned values. Use the issuer and the user's `sub` together as the account identifier.

To sign out, clear the app session and stored tokens, then open the SDK's browser logout URL in the browser used for sign-in to end the hosted Users.au session. [SDK source and API examples](https://github.com/Users-au/android-client) · [OAuth and OpenID Connect](../guide/oauth-oidc.md)

## Manage users from your backend

The User Management API needs a server application's secret. Never put that secret in an app: anyone can extract it from the app package and use it on every user in the project. To let staff block, sign out or delete users from the app, send the request to your own backend. Check that the signed-in person is allowed to do it, then call Users.au with the [Node.js or Laravel SDK](../guide/api-reference.md#management-sdks). [Manage users from your server](../guide/server-user-management.md)
