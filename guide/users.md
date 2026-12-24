---
description: "Find, edit and block the people of a Users.au project, create users with a sign-in invitation, and read the overview and sign-in activity."
---

# Users and sign-in activity

<Places on="admin" />

## Find someone {#find}

<Where to="users" />

![The list of users with search, filter and their status](/images/en/users.webp)

1. **Create user.** Adds a person yourself.
2. Search by name, email or user ID.
3. **Account access.** Show only people who can sign in, or only those you blocked.
4. Press a name to open the person. The buttons at the end of the row edit or block them; on a small screen, scroll the list sideways.

## Look after one person {#one-person}

<Where to="user" again />

![The page of one user with the buttons at the top, account details and recent sign-ins](/images/en/user.webp)

1. **Edit profile.** Name, email, and the [profile fields](profile-fields.md) only administrators can change. A new email address has to be verified again.
2. **Send a sign-in invitation.** Emails the person a link to sign in.
3. **Block access.** They can't sign in, and their Users.au sessions and tokens are revoked. **Restore access** lets them back in.
4. **Sign in as this user.** Opens your project the way they see it, to help with a problem. It is recorded in their sign-in activity with your user ID.
5. **Account details.** Whether the email is verified, and whether two-step verification is on.
6. **Recent sign-in activity.** When, how and from where they signed in, and what was refused.

## Create a user and send a sign-in invitation {#invite-users}

You can add an account yourself, even when self-registration is turned off.

<Where to="new-user" again />

![The Create user form with name, email and two choices](/images/en/new-user.webp)

1. The person's name.
2. Their email address.
3. **Send a sign-in invitation.** Emails them a link to the project's sign-in page.
4. **Mark email as verified.** Only if you have already confirmed that the email belongs to this person.
5. **Create user.**

The invitation follows the project's sign-in settings:

- If email codes are on, the person opens the sign-in page and requests a code with their email address. You don't need to set a password.
- If only passwords are allowed, password recovery is on, and neither passkeys nor multi-factor authentication are required for everyone, the email contains a link to set a password. The link expires after 60 minutes, and you don't need to set a password.
- Otherwise, set a password when you create the account. The invitation links to the sign-in page.

Sending an invitation doesn't verify the email address; verification happens as usual when the person signs in. If the invitation can't be sent, the account is still created; send it again from the user's details with **Send a sign-in invitation**. You can send one invitation per user each minute, and a blocked user has to be unblocked first.

To create users and send invitations from your own server, see [Manage users from your server](server-user-management.md).

## See how sign-in is going {#overview}

<Where to="overview" />

![The overview with four numbers, a chart by day, ways to sign in and the latest sign-ins](/images/en/overview.webp)

1. Choose the last 7 or 30 days.
2. **Rejected attempts.** Failed or blocked sign-ins. A sudden rise can mean someone is guessing passwords.
3. **Sign-in activity.** Successful and rejected sign-ins for each day.
4. **How users sign in.** Useful before you turn a way off.
5. **View Full Activity.** Opens the complete list.

## Sign-in activity {#activity}

Every completed sign-in and rejected attempt. Entries are kept for one year, then deleted.

<Where to="activity" />

![The list of sign-ins with user, event, IP address and time](/images/en/activity.webp)

1. **Event.** Signed in or failed, how, and in which application.
2. **IP address.** With the approximate place.
3. **Time.** In the time zone named above the list.
