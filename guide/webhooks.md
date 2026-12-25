---
description: "Webhooks: let Users.au call your server when a user is created, changed, blocked or deleted, or when somebody signs in."
---

# Webhooks

<Places on="admin" />

With a webhook, Users.au calls your server the moment something happens to a user or somebody signs in. Use it to add new users to your own database, follow a changed email address, or close an account when its user is deleted. Only the project owner can manage webhooks, because they send personal data to the address you enter.

## Add a webhook {#add}

<Where to="new-webhook" />

![The form for a new webhook with address, name and events](/images/en/webhook-new.webp)

1. **Address.** The public address on your server that receives the events. It starts with `https://` and uses port 443 or 8443.
2. **Name.** For you, to tell several webhooks apart.
3. **Events.** Choose only what your server needs. [All events](#events) are listed below.
4. **Add webhook.** The next page shows the **signing secret**. Copy it into your server's secret store straight away: it is shown only once.

## Check what was sent {#deliveries}

<Where to="webhook" again />

![A webhook with its deliveries and settings](/images/en/webhook.webp)

1. **Send a test.** Sends the event `webhook.test` once, so you can see whether your server answers.
2. **Refresh.** Looks for new deliveries.
3. Press an event to see exactly what was sent and what your server answered. A finished one can be sent again from there.
4. **Answer.** The status your server returned, or why it could not be reached.
5. **On.** While a webhook is off, nothing is sent, and events that happen meanwhile are not sent later.

Press **⋯** at the top to make a new signing secret or delete the webhook. Deliveries are listed for 30 days.

## Events {#events}

| Event | When |
| --- | --- |
| `user.created` | An account was made: by signing up, by an administrator, or through the User Management API. |
| `user.updated` | The name, the email address, its verification or the [roles](user-roles.md) changed. `changed` lists `name`, `email`, `email_verified` or `roles`. |
| `user.blocked`, `user.unblocked` | Access was blocked or restored. |
| `user.deleted` | The account was deleted. |
| `sign_in.succeeded` | Somebody signed in. |
| `sign_in.failed` | A sign-in was refused, for example because of a wrong password. |
| `mfa.enrolled`, `mfa.removed` | An authenticator app or a number for codes by text message was added or removed. |

Every message is a `POST` with JSON of the same shape:

```json
{
  "id": "evt_01kd9x3m5t8q2v7w4y6z0a1b2c",
  "type": "user.updated",
  "timestamp": "2026-12-25T01:37:05Z",
  "data": {
    "user": {
      "id": "42",
      "name": "Jamie Chen",
      "email": "jamie@example.com",
      "email_verified": true,
      "blocked_at": null,
      "created_at": "2026-11-22T19:37:05+00:00",
      "roles": ["member"]
    },
    "changed": ["name"]
  }
}
```

`data.user.id` is the `sub` your application receives at sign-in. More fields may be added later, so ignore those you do not know.

Sign-in events also have `data.sign_in`, with `id`, `occurred_at`, `status` (`success`, `failed` or `blocked`), `method`, `oauth_provider`, `event`, `ip_address` and `user_agent`. Their `data.user` has only `id` and `email`; `id` is `null` when nobody has an account with that address.

## Verify the signature {#verify}

Anyone can send a request to your address, so accept only messages signed with your secret. Users.au signs as described by [Standard Webhooks](https://www.standardwebhooks.com), which has libraries for most languages. In Node.js:

```sh
npm install standardwebhooks
```

```ts
import express from 'express'
import { Webhook } from 'standardwebhooks'

const app = express()
const webhook = new Webhook(process.env.USERSAU_WEBHOOK_SECRET!)

// The signature covers the exact bytes: read the body as text, not as JSON.
app.post('/webhooks/users', express.text({ type: 'application/json' }), async (req, res) => {
  let event
  try {
    event = webhook.verify(req.body, req.headers as Record<string, string>)
  } catch {
    return res.sendStatus(400)
  }
  await saveForLater(event) // your own queue or table
  res.sendStatus(204)
})
```

To check it yourself, use these headers:

| Header | Content |
| --- | --- |
| `webhook-id` | The event's `id`. It stays the same when the event is sent again. |
| `webhook-timestamp` | When it was sent, in seconds since 1970. Refuse messages older than five minutes. |
| `webhook-signature` | One or more signatures with a space between them, each starting with `v1,`. Accept the message when one matches. |

A signature is the Base64 HMAC-SHA256 of `{webhook-id}.{webhook-timestamp}.{body}`. The key is the part of the secret after `whsec_`, decoded from Base64. Compare in constant time.

## Answer in time {#answer}

- Answer with a status from 200 to 299 within 10 seconds. Store the event first and do slow work afterwards. Redirects are not followed.
- The same event can arrive more than once, and events can arrive in a different order. Remember the `webhook-id` of what you have handled, and use `timestamp` to tell which change is newer.
- When your server does not answer, Users.au tries again after 30 seconds, then with longer and longer breaks for about two days.
- When nothing arrives for five days, the webhook is turned off and the project owner gets an email. An answer of `410` turns it off at once.

## Change the secret {#secret}

Open the webhook, press **⋯** and **New signing secret**. For 24 hours, every message is signed with both the old and the new secret, so you can change it on your server without missing anything.
