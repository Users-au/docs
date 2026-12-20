---
description: "Use the OAuth 2.0 device authorization grant to sign users in to a CLI, TV or another device where opening a browser is impractical."
---

# Sign in with a device code

![A TV displays a device code and a phone shows where to enter it](/images/integrations/tv-device-code.svg)

Use device codes when the application cannot conveniently open a browser. The device displays a code. The user opens your Users.au project on a phone or computer, signs in and confirms the request. The device then exchanges its device code for tokens.

The [Android TV Starter Kit](https://github.com/Users-au/tv-starter-kit) displays the code and a QR code. The [CLI Starter Kit](https://github.com/Users-au/cli-starter-kit) also supports device-code sign-in.

## Register the application

In your project's **Applications** settings, create a **Device code** application. Enter an internal name and the name users will see. Add your website if you have one so users can recognize its domain on the confirmation page. Copy the issuer and Client ID from the application details. The device uses a public Client ID.

| Operation | Endpoint on the issuer |
| --- | --- |
| Discover endpoints and grants | `GET /.well-known/openid-configuration` |
| Request device and user codes | `POST /oauth/device/code` |
| Open verification in a browser | `GET /device` using the returned `verification_uri` |
| Poll for tokens | `POST /oauth/token` |
| Read the user's profile | `GET /api/user` with the access token |

The discovery document lists `device_authorization_endpoint`, `token_endpoint`, and `urn:ietf:params:oauth:grant-type:device_code` in `grant_types_supported`.

## Request a code

Send a form-encoded request with the Client ID and a space-separated list of the scopes your application needs.

```bash
ISSUER='https://identity.example.com'
CLIENT_ID='your-client-id'

curl -sS "$ISSUER/oauth/device/code" \
  --data-urlencode "client_id=$CLIENT_ID" \
  --data-urlencode 'scope=openid profile email'
```

Show the response's `verification_uri` and `user_code` on the device. The user code has eight letters, with a hyphen in the middle. Users can enter it in either case. Optionally make a QR code from `verification_uri_complete`. Keep the human-readable code visible so users can compare it with the one on the confirmation page. Ask users to confirm only codes they see on their own device.

Keep `device_code` on the device. Codes expire after 10 minutes. Keep codes and tokens out of logs, analytics and URLs you generate yourself.

## Poll for tokens

Wait the returned `interval` (five seconds) before the first poll and between requests. Use the same Client ID and the response's `device_code`:

```bash
read -rs DEVICE_CODE
curl -sS "$ISSUER/oauth/token" \
  --data-urlencode "client_id=$CLIENT_ID" \
  --data-urlencode 'grant_type=urn:ietf:params:oauth:grant-type:device_code' \
  --data-urlencode "device_code=$DEVICE_CODE"
unset DEVICE_CODE
```

| Error | What the application should do |
| --- | --- |
| `authorization_pending` | Keep waiting and poll at the current interval. |
| `slow_down` | Increase the interval by five seconds for this and all subsequent waits. |
| `access_denied` | Stop polling and tell the user access was denied. |
| `expired_token` | Stop polling. Offer to request a fresh code. |
| `invalid_grant` | Stop polling. The device code may be invalid or already redeemed. |
| `unauthorized_client` | Stop and check that the Client ID belongs to a device code application. |
| `too_many_requests` or HTTP 429 | Wait at least as long as `Retry-After` before retrying. |

On a connection timeout, back off before polling again. Stop when `expires_in` runs out or you receive a terminal error. Offer to cancel locally at any point.

On success, use `access_token` to call the API and store `refresh_token` securely for renewal. Follow the returned `expires_in`. Request `openid` and enable ID tokens in the application settings to receive an `id_token`. Validate it using the issuer's JWKS, issuer, audience and expiry. Link local accounts using the verified issuer and subject.

See [RFC 8628](https://www.rfc-editor.org/rfc/rfc8628) for the protocol.
