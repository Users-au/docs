---
description: "Add Users.au hosted sign-in to a Swift iOS app with the system authentication sheet, S256 PKCE and token refresh."
---

# iOS SDK

Add Users.au hosted sign-in to a Swift app on iOS 15 or later. The SDK presents the system authentication sheet, exchanges the authorisation code using S256 PKCE, and returns control to your app. It also provides token refresh and a typed user profile. Your Users.au project determines which sign-in methods and verification steps users see.

## Register the app

Use your project's primary HTTPS URL as the issuer. Ask your Users.au administrator to provision a public OAuth authorisation-code client for the iOS app and register its exact redirect URL. Use a separate client ID for each app platform.

For a custom scheme, add a reverse-domain URL scheme such as `com.example.ios` under **Target → Info → URL Types** in Xcode and register `com.example.ios:/oauth/callback` with Users.au. On iOS 17.4 and later you can use an HTTPS callback with the `webcredentials` Associated Domains entitlement and an `apple-app-site-association` file. [Callback setup](https://github.com/Users-au/ios-client#register-the-app)

## Install and sign in

In Xcode, choose **File → Add Package Dependencies**, enter the [iOS SDK repository URL](https://github.com/Users-au/ios-client), and add the **UsersAu** product. Select a tagged version when available, or use the `main` branch to try the current SDK.

Create a `UsersAuClient` with a `UsersAuConfiguration` containing your issuer, client ID, and registered redirect URL. From the main actor, call `signIn(from:)` with the presenting view controller and pass the returned tokens to `userInfo(using:)`. [Swift example](https://github.com/Users-au/ios-client#sign-in)

## Renew and sign out

Store persistent tokens in Keychain. Call `refresh(_:)` before expiry and replace the stored tokens with the returned values. Use the issuer and the user's `sub` together as the account identifier.

To sign out, clear the app session and stored tokens, then open the SDK's browser logout URL to end the hosted Users.au session. [SDK source and API examples](https://github.com/Users-au/ios-client) · [OAuth and OpenID Connect](../guide/oauth-oidc.md)

## Manage users from your backend

The User Management API needs a server application's secret. Never put that secret in an app: anyone can extract it from the app package and use it on every user in the project. To let staff block, sign out or delete users from the app, send the request to your own backend. Check that the signed-in person is allowed to do it, then call Users.au with the [Node.js or Laravel SDK](../guide/api-reference.md#management-sdks). [Manage users from your server](../guide/server-user-management.md)
