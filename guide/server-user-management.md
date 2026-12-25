---
description: "Create, find, update, block, sign out and delete Users.au users from your own backend with a server application and the client credentials grant."
---

# Manage users from your server

![Server application reading the user directory](/images/integrations/server.svg)

A backend can manage the people in a Users.au project without anyone signing in: for example, inviting staff when they join, keeping names and emails in step with your own records, or blocking or deleting an account when someone leaves. It uses a **server application** and the [User Management API](api-reference.md#user-management).

The [Server Starter Kit](https://github.com/Users-au/server-starter-kit) reads the user directory from Node.js using only the `users:read` permission.

## Create a server application {#server-applications}

1. As the project owner, open **Applications** and create an application of type **Server application**.
2. Copy the Client ID and secret while they are shown. Store the secret in your backend's secret store.
3. Open the application and enable only the permissions it needs under **User management permissions**. A new server application has none.

| Permission | Allows |
| --- | --- |
| `users:read` | List, search and read users. |
| `users:write` | Change a user's name, email and profile fields that administrators can edit. |
| `users:block` | Block and unblock users, and sign them out everywhere. |
| `users:invite` | Create users and send first sign-in invitations. |
| `users:delete` | Delete users permanently. |
| `users:roles` | Change the [roles](user-roles.md) of users. |

## Get an access token

Request a token from the project's `/oauth/token` with the client credentials grant and the permissions you need:

```sh
curl --fail-with-body "$USERSAU_ORIGIN/oauth/token" \
  --user "$USERSAU_CLIENT_ID:$USERSAU_CLIENT_SECRET" \
  --data 'grant_type=client_credentials' \
  --data-urlencode 'scope=users:read users:invite'
```

The token represents the application, not a person. There is no refresh token or ID token: request a new token with the same grant when `expires_in` runs out. Changing the application's permissions or resetting its secret revokes its tokens. Keep the secret and tokens on the server, and use the same project origin for the token and the API calls.

## Use an SDK

The Node.js SDK (`UserManagementClient` from `@users-au/client/server`) and the Laravel SDK (`UserManagementClient` from the service container) request tokens for you, one permission at a time, and cache them. Each API call below has a matching method, for example `deleteUser(id)` or `listSignIns(id)`. See [SDKs and starter kits](api-reference.md#management-sdks) for installation and the full list of methods.

```ts
import { UserManagementClient } from '@users-au/client/server'

const users = new UserManagementClient({
  host: process.env.USERSAU_HOST!,
  clientId: process.env.USERSAU_MANAGEMENT_CLIENT_ID!,
  clientSecret: process.env.USERSAU_MANAGEMENT_CLIENT_SECRET!,
})

const { data } = await users.listUsers({ search: 'sam@example.com' })
await users.signOutUser(data[0].id)
```

## Common tasks

| Task | Request |
| --- | --- |
| Find a person by email | `GET /api/management/v1/users?search=sam@example.com` |
| Go through every user | `GET /api/management/v1/users`, then follow `next_cursor` |
| Invite a new person | `POST /api/management/v1/users` with `name` and `email` |
| Send the invitation again | `POST /api/management/v1/users/{id}/invitations` |
| Update a name or email | `PATCH /api/management/v1/users/{id}` |
| Change what someone may do | `PUT /api/management/v1/users/{id}/roles` with `roles` |
| Remove someone's access | `POST /api/management/v1/users/{id}/block` |
| Sign someone out on every device | `DELETE /api/management/v1/users/{id}/sessions` |
| Check recent sign-ins | `GET /api/management/v1/users/{id}/sign-ins` |
| Delete an account | `DELETE /api/management/v1/users/{id}` |

A user's `id` is the same value as the OIDC `sub` your application receives at sign-in, so you can match API results to the accounts you already store. Invitations follow the project's sign-in settings, as described in [Users and invitations](users.md#invite-users). Blocking, signing out and deleting all revoke the person's Users.au sessions and tokens, but not the session your own application keeps; end that yourself. Deleting cannot be undone.

Every call is listed for administrators on the project's **Sign-in activity** page, under **User Management API**. See [Activity log](api-reference.md#management-activity).

For request and response fields, status codes and errors, see the [User Management API reference](api-reference.md#user-management).
