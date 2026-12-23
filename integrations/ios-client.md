---
description: "Add Users.au hosted sign-in to a Swift iOS app with the system authentication sheet, S256 PKCE and token refresh."
---

# iOS SDK

![Hosted sign-in on an iPhone](/images/integrations/ios.svg)

Add Users.au hosted sign-in to a Swift app on iOS 15 or later, including iPad apps built for the Mac with Mac Catalyst. The SDK presents the system authentication sheet, exchanges the authorisation code using S256 PKCE, and returns control to your app. It also provides token refresh and a typed user profile. Your Users.au project determines which sign-in methods and verification steps users see.

## Run the starter kit

Clone the [iOS Starter Kit](https://github.com/Users-au/ios-starter-kit) and open `UsersAuStarter.xcodeproj` in Xcode 16 or later. Run the **UsersAuStarter** scheme on an iPhone simulator. Create an **iOS** application under **Connected applications (OAuth)** in Users.au. Set the Bundle ID to `au.users.starter.ios` and register `au.users.starter.ios:/oauth/callback`.

Enter the Issuer URL and Client ID shown in the application settings. Tap **Sign in** to open the project's hosted login in the [iOS system authentication sheet](https://developer.apple.com/documentation/authenticationservices/aswebauthenticationsession). The sheet closes when sign-in returns to the app. The starter shows your profile and lets you refresh or end the session.

## Register the app

In your Users.au project, open **Connected applications (OAuth)** and create an **iOS** application. Enter the Bundle ID from your Xcode target and your exact callback URL. After saving, use the Issuer URL and Client ID displayed in the application settings. Users.au creates a public authorisation-code client for this platform.

For a custom scheme, add a reverse-domain URL scheme such as `com.example.ios` under **Target → Info → URL Types** in Xcode and register `com.example.ios:/oauth/callback` with Users.au. For HTTPS callbacks, build with Xcode 15.3 or later and use iOS 17.4 or later. Configure the `webcredentials` Associated Domains entitlement and an `apple-app-site-association` file. [Callback setup](https://github.com/Users-au/ios-client#register-the-app)

## Install and sign in

In Xcode, choose **File → Add Package Dependencies**, enter the [iOS SDK repository URL](https://github.com/Users-au/ios-client), and add the **UsersAu** product. Select a tagged version when available, or use the `main` branch to try the current SDK.

Create a `UsersAuClient` with a `UsersAuConfiguration` containing your issuer, client ID, and registered redirect URL. From the main actor, call `signIn(from:)` with the presenting view controller and pass the returned tokens to `userInfo(using:)`. [Swift example](https://github.com/Users-au/ios-client#sign-in)

## Renew and sign out

Store persistent tokens in Keychain. Call `refresh(_:)` before expiry and replace the stored tokens with the returned values. Use the issuer and the user's `sub` together as the account identifier.

To sign out, clear the app session and stored tokens, then open the SDK's browser logout URL to end the hosted Users.au session. [SDK source and API examples](https://github.com/Users-au/ios-client) · [OAuth and OpenID Connect](../guide/oauth-oidc.md)
