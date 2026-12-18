---
description: "Manage the accounts in a Users.au project, review sign-in activity, create users and send them a first sign-in invitation."
---

# Users and invitations

In **User Management** you can search, edit, block and unblock accounts. A blocked person can't sign in, and their Users.au sessions and tokens are revoked. **Sign-in activity** shows each account's sign-in history, kept for one year, then deleted. Use [Profile collection](profiles-preferences.md) to choose which optional identity fields to collect and which ones administrators control.

## Create a user and send a sign-in invitation {#invite-users}

Select **Create user** to add an account yourself, even when self-registration is turned off. Enter the name and email. Select **Mark email as verified** only if you have already confirmed that the email belongs to that person.

Select **Send a sign-in invitation** to email the person a link to the project's sign-in page. The invitation follows the project's sign-in settings:

- If email codes are on, the person opens the sign-in page and requests a code with their email address. You don't need to set a password.
- If only passwords are allowed, password recovery is on, and neither passkeys nor multi-factor authentication are required for everyone, the email contains a link to set a password. The link expires after 60 minutes, and you don't need to set a password.
- Otherwise, set a password when you create the account. The invitation links to the sign-in page.

Sending an invitation doesn't verify the email address; verification happens as usual when the person signs in. If the invitation can't be sent, the account is still created; send it again from the user's details with **Send a sign-in invitation**. You can send one invitation per user each minute, and a blocked user has to be unblocked first.

To create users and send invitations from your own server, see [Manage users from your server](server-user-management.md).
