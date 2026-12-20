---
description: "Connect a Chrome, Edge or Firefox browser extension to Users.au with authorization code and S256 PKCE."
---

# Sign in from a browser extension

![Browser extension opening Users.au sign-in](/images/integrations/browser-extension.svg)

A Chrome, Edge or Firefox extension can open your Users.au sign-in page through the browser's identity API. The browser returns the authorization code to the extension. The extension exchanges it using S256 PKCE.

The [Browser Extension Starter Kit](https://github.com/Users-au/browser-extension-starter-kit) includes builds for Chrome, Edge and Firefox.

## Register the extension

1. In your project's **Applications** settings, select **Browser extension** under **User sign-in**.
2. Enter an internal name and the name users will see. Register the complete callback URL returned by your browser's identity API. For Chrome or Edge, call `chrome.identity.getRedirectURL('oauth/callback')`. For Firefox, call `browser.identity.getRedirectURL('oauth/callback')`.
3. Copy the issuer and public Client ID from the application details.

| Browser | Example callback |
| --- | --- |
| Chrome or Edge | `https://abcdefghijklmnopabcdefghijklmnop.chromiumapp.org/oauth/callback` |
| Firefox | `https://0123456789abcdef0123456789abcdef01234567.extensions.allizom.org/oauth/callback` |

The Chrome and Edge host begins with the extension's 32-letter ID. Firefox generates its host label from the extension ID. A callback can use the root path `/`. Register the exact scheme, host and path. Keep wildcards, explicit ports, credentials, queries and fragments out of the registered address.

Local and published builds may have different IDs. You can register both callback URLs on the same client. Chrome extensions can reuse the [store's public key in the manifest](https://developer.chrome.com/docs/extensions/reference/manifest/key) to keep the development ID consistent. In Firefox, set an explicit [add-on ID](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json/browser_specific_settings) for local testing.

## Open sign-in and exchange the code

In a Chrome or Edge Manifest V3 extension, add `identity` to `permissions` and add the Users.au project origin to `host_permissions`, for example `https://identity.example.com/*`. Run the flow in the extension when a user chooses to sign in. Pass the issuer and Client ID you copied from the application.

<<< ../examples/browser-extension.js

For Firefox, use the corresponding `browser.identity` methods and the Firefox callback registered above. Use the returned callback URL to verify the original `state`, then send the same `redirect_uri` and the original verifier to the token endpoint. Each sign-in needs a fresh verifier and state. The extension uses a public Client ID.

Keep access and refresh tokens in the extension's trusted context. Use a Bearer access token with [UserInfo](../guide/api-reference.md#userinfo). For an ID token, request `openid` and enable ID tokens in the application settings, or send an OIDC `nonce` and validate it in the response. Use an OIDC library to verify the ID token against the issuer's JWKS, expected issuer, audience and expiry.

See the [Chrome Identity API](https://developer.chrome.com/docs/extensions/reference/api/identity) and [Firefox identity API](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/API/identity).
