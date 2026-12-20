---
description: "Add Users.au sign-in to a desktop or CLI app using the system browser, a loopback callback and authorization code with S256 PKCE."
---

# Desktop and CLI sign-in

![System browser sign-in opened from a terminal](/images/integrations/desktop-cli.svg)

A desktop or CLI application opens the user's default browser to sign in with Users.au. The app receives the authorization code through a local callback and exchanges it for tokens using S256 PKCE.

The [CLI Starter Kit](https://github.com/Users-au/cli-starter-kit) opens your system browser and receives the callback on a local port.

## Register your application

1. In **Connected applications (OAuth)**, select **Create** and choose **Desktop / CLI** under **User sign-in**.
2. Enter the **Internal name**, the **Name shown to users** during sign-in or consent, and a **Callback address**.
3. Select **Create**. Copy the **Issuer URL** and **Application ID (Client ID)** from the details page. Configure your OAuth or OIDC library for a public client with token endpoint authentication set to **none**. Users.au issues no client secret for this type.

## Register callback URLs

| Callback | Example | How to receive the response |
| --- | --- | --- |
| IPv4 loopback | `http://127.0.0.1/oauth/callback` | Bind a temporary listener to `127.0.0.1`. |
| IPv6 loopback | `http://[::1]/oauth/callback` | Bind a temporary listener to `::1`. |
| Custom URL scheme | `com.example.myapp:/oauth/callback` | Register the reverse-domain scheme with the operating system and handle the URL in your app. |

Register the callback URLs this application uses. You can add up to 10 distinct addresses. With loopback HTTP, use the registered IP address and path exactly. Set the port in the authorization request to the port your listener actually uses. For example, `http://127.0.0.1/oauth/callback` can be registered and `http://127.0.0.1:49152/oauth/callback` sent at runtime. Use the IP literal in the URL and leave out credentials, query parameters and fragments. A custom URL must match the registered address exactly.

## Open the browser and exchange the code

1. Read the endpoints from `/.well-known/openid-configuration` at the Issuer URL. Start the local listener before launching the browser. Ask the OS for an available port and bind only to the registered loopback interface. For a custom URL scheme, prepare the OS callback handler.
2. Generate a fresh random `state` and PKCE verifier for this attempt. Use your library to derive an S256 challenge. For OpenID Connect, also generate a fresh `nonce` and request `openid` along with the scopes you need, such as `profile`.
3. Open the default browser at the discovery document's `authorization_endpoint`. Send `response_type=code`, `client_id`, the runtime `redirect_uri`, `scope`, `state`, `code_challenge`, `code_challenge_method=S256` and the OIDC `nonce` if used.
4. On the callback, verify and consume `state`, then read the code or handle the authorization error. For loopback callbacks, show a short message telling the user to return to the application and close the listener. Also close it if the attempt times out or is cancelled.
5. POST form data to `token_endpoint` with `grant_type=authorization_code`, `client_id`, `code`, `code_verifier` and the exact `redirect_uri` sent in step 3, including its runtime port. Leave out `client_secret`.

Use an OIDC library to validate the ID token against the issuer's keys, expected issuer, audience, expiry and nonce. Link local accounts by issuer and `sub`. For persistent sessions, store tokens in the platform's secure credential store and replace the previous refresh token when a refresh succeeds. Keep tokens and authorization codes out of logs. [OAuth and OpenID Connect](../guide/oauth-oidc.md) · [OAuth for native apps (RFC 8252)](https://www.rfc-editor.org/rfc/rfc8252.html)

## Troubleshoot sign-in

- **Callback rejected** — compare the scheme, loopback IP and path with the registration. Use `127.0.0.1` in place of `localhost` for an IPv4 callback.
- **The browser cannot open the callback** — confirm the listener has started on the requested address and port on the same device as the browser.
- **Code exchange rejected** — check that the original verifier and exact runtime callback address were sent. Restart sign-in after a code expires or has already been exchanged.
