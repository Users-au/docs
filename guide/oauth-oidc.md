---
description: "Sign people in with Users.au using OAuth 2.0 and OpenID Connect: discovery, authorization code with PKCE, ID tokens, UserInfo, PAR and sign-out."
---

# OAuth 2.0 and OpenID Connect

Read the discovery document at your project's sign-in origin, for example `https://identity.example.com/.well-known/openid-configuration`. Use its issuer and endpoint URLs for the same project.

| Operation | Project endpoint |
| --- | --- |
| Discovery | `GET /.well-known/openid-configuration` |
| Signing keys (JWKS) | `GET /.well-known/jwks.json` |
| Authorize | `GET /oauth/authorize` |
| Exchange code, refresh tokens, or issue a [server application](server-user-management.md) token | `POST /oauth/token` |
| UserInfo | `GET /api/user` |
| Pushed Authorization Request (PAR) | `POST /oauth/par` |
| Start branded account or logout navigation | `POST /oauth/context` |
| [Sign out](#sign-out) of Users.au | `GET /logout` |

For a CLI, TV or other device where a browser is impractical, use [device code sign-in](../integrations/device-code.md).

For request and response details of every endpoint, see the [API reference](api-reference.md).

## Authorization-code sign-in

1. Send the browser to the authorization endpoint with `response_type=code`, the Client ID, the registered `redirect_uri`, and requested scopes, for example `openid profile email`. Generate a new session-bound `state`, an S256 PKCE challenge, and a `nonce` when your OIDC client uses one.
2. On the callback, verify and consume `state` before exchanging the code. Use the same redirect URI and the original PKCE verifier. Authenticate confidential clients on the backend.
3. For an authorization-code exchange with the `openid` scope, Users.au issues an RS256-signed ID token when the request carried a `nonce` or the application has ID tokens enabled. Use an OIDC library to verify its signature using the issuer's JWKS, expected issuer, audience, expiry and the nonce if one was sent.
4. Call UserInfo with the access token as `Authorization: Bearer <access-token>`. Match the returned `sub` to the validated ID token before using the profile. Link local users using `(iss, sub)`.

Request the [claims and scopes](profiles-preferences.md) your application uses. Keep tokens, callback codes and secrets out of logs. In a browser app use a public client, S256 PKCE and a permitted application origin. A server-based integration can hold OAuth credentials on the server and expose a separate application session to the browser.

For system browser sign-in with a local callback, see [Desktop and CLI sign-in](../integrations/desktop-client.md).

## Register callback URLs

In **Applications**, open your OAuth application and add each callback URL that the application uses. Web, mobile, and desktop applications can register up to 10 distinct callback URLs, such as one each for production and staging. Send the callback for the current environment as `redirect_uri` and use the same value to exchange the authorization code.

For authorization, the address must match a registered URL exactly. With HTTP loopback callbacks on `127.0.0.1` or `[::1]`, the port may vary. Register each path explicitly and include any trailing slash your application sends.

## Pushed authorization and application context {#pushed-authorization-and-application-context}

A confidential authorization-code client with PAR enabled can post its request from a trusted backend to `/oauth/par` and send the browser to the authorization endpoint using the returned short-lived `request_uri` and Client ID. Continue checking one-time state, using S256 and exchanging the code with the original callback. Check the PAR setting for existing OAuth clients before enabling it in an integration.

Supported integrations can send a trusted context with an application name, optional brand assets and home, support or sign-out URLs. Resolve these from verified backend configuration. Use a fresh purpose-bound `/oauth/context` request when opening hosted account management or signing out. The supplied context controls appearance and navigation. Your application checks membership and permissions on its own backend.

## Sign out {#sign-out}

Users.au keeps its own session for the project in the browser, separate from your application's session. If your sign-out ends only the application session, the next **Sign in** finds the Users.au session still active and returns straight away with the same account. The person cannot switch accounts. Every integration has to end both sessions.

When a person signs out of your application:

1. Accept sign-out only as a CSRF-protected POST.
2. End the application session: sign the user out, invalidate the session, issue a new CSRF token and discard stored tokens.
3. Send the browser to the project's `/logout` with the page to return to:

   ```text
   https://identity.example.com/logout?continue=https%3A%2F%2Fapp.example.com%2F
   ```

   Use a top-level navigation, such as a redirect. Do not use `fetch` or a frame: the request has to carry the browser's Users.au session. Users.au ends its session and redirects to `continue`.

Users.au follows `continue` only when it matches one of these addresses exactly, including any trailing slash:

- a path on the Users.au origin, such as `/login`;
- the project's default website address, return address after direct sign-in, or return address after sign-out;
- a redirect URI registered on an active OAuth client of the project.

Otherwise Users.au sends the person to the project's return address after sign-out, or to its sign-in page when none is set. The discovery document does not list an `end_session_endpoint`, so build the URL from the issuer. A confidential client with PAR can open a branded sign-out with an [`/oauth/context`](api-reference.md#context) request for `purpose=logout`; its `links.logout_url` sets the return address.

Sign-out can also start at Users.au. When a person signs out from the hosted account page, Users.au sends them to the project's **Return address after sign-out**: by default, the website address followed by `/logout`. That address has to end the application session too and show a signed-out page. It must not send the browser back to Users.au `/logout`, or the two redirects would loop.

The Laravel Client, Laravel Starter Kit, Frontend Client and Next.js Starter Kit already sign out of Users.au. With [Laravel Socialite](../integrations/socialite-provider.md) or another OIDC client, add these steps yourself.

To check it, sign in, sign out, then select **Sign in** again. Users.au must show its sign-in page instead of returning with the previous account. Sign in with a second account and confirm the application shows that account.

## Server applications {#server-applications}

A backend that manages users instead of signing them in uses a **Server application** and the client credentials grant. Its token represents the application, not a person, and is used with the User Management API. See [Manage users from your server](server-user-management.md).

## Troubleshoot the flow

- **Before login** — check the project host, Client ID, allowed scope and exact redirect URI.
- **On callback** — check the browser kept the initiating session, that state and PKCE match, and that the code was exchanged once.
- **On ID token validation** — check the `openid` scope, the issuer's signing key, token audience and nonce.
- **On UserInfo** — use an access token issued by the same project and check the scopes granted to the app.
- **After sign-out** — if **Sign in** returns at once with the previous account, the application ended only its own session. Send the browser to `/logout` as described in [Sign out](#sign-out).
