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
3. **All users.** Show only people who can sign in, who are blocked, or whose email is or is not verified.
4. Press a name to open the person.
5. **⋯** Edit the person or block them.

## Look after one person {#one-person}

<Where to="user" again />

![The page of one user with its menu open, account details and recent sign-ins](/images/en/user.webp)

1. **Sign in as this user.** Opens your project the way they see it, to help with a problem. It is recorded in their sign-in activity with your user ID.
2. **Edit profile.** Name, email, and the [profile fields](profile-fields.md) only administrators can change. A new email address has to be verified again.
3. **Send a sign-in invitation.** Emails the person a link to sign in. For this and the next three, press **⋯** first.
4. **Block access.** They can't sign in, and their Users.au sessions and tokens are revoked. **Restore access** lets them back in.
5. **Reset the second step.** For someone who lost their phone and has no recovery codes. Removes their authenticator app, mobile number and recovery codes; passkeys stay, and they get an email about it. First make sure it is really them, for example with a call. Shows only when they have a second step.
6. **Delete user.** Removes the account, its passkeys and connected accounts for good. If you only want to stop someone from signing in, block them instead.
7. **Account details.** Whether the email is verified, and which second step they use.
8. **Recent sign-in activity.** When, how and from where they signed in, and what was refused.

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

You can [write the invitation yourself](emails.md). Sending an invitation doesn't verify the email address; verification happens as usual when the person signs in. If the invitation can't be sent, the account is still created; send it again from the user's details with **Send a sign-in invitation**. You can send one invitation per user each minute, and a blocked user has to be unblocked first.

To bring many people from another service at once, see [Import users](import-users.md). To create users and send invitations from your own server, see [Manage users from your server](server-user-management.md).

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

![The list of sign-ins with user, method, application, IP address and time](/images/en/activity.webp)

1. **Period.** From the last 24 hours to the last year. How far back you can look depends on your plan; when a period needs another plan, the page says which one.
2. **Export CSV.** Downloads the sign-ins you are looking at, with the same period, search and filters. The file also has the browser, the operating system and the reason for a refused attempt. Its times are in UTC.
3. **Search.** Part of a name or an email address.
4. **All results.** Only successful, failed or blocked sign-ins.
5. **All methods.** Only sign-ins with a password, a passkey and so on.
6. **Method.** How the person signed in, and in which application. **Failed** or **Blocked** beside the name marks a refused attempt.
7. **IP address.** With the approximate place.
8. **Time.** In the time zone named above the list.

When there are too many sign-ins for one file, the page asks for a shorter period or a filter.
