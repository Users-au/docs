---
description: "Choose how people create accounts and sign in to your Users.au project, how strong sign-in must be, CAPTCHA and the automatic sign-out time."
---

# Sign-in settings

Sign-in settings apply to the whole Users.au project. Test each enabled path with a regular account in a separate browser session before requiring it for everyone.

## Sign-in and access {#sign-in-and-access}

Open **Sign-in and access** in the project admin. The page is arranged by the pages people see when they sign in. **Sign-in steps** at the top stays in view and updates as you change settings. Select a step, or **See the pages**, to open a drawing of each page, for a new browser, a usual browser or a new person. Nothing changes for users until you save; the save step tells you whether any active account would be locked out or must set something up first.

| Section | What to configure |
| --- | --- |
| Sign-in page | How people mainly sign in: **Email, then password** (recommended), **Email and password together**, or **Email, then an email code**. |
| Other ways people can use | Turn the email code or password, passkeys and each third-party provider on or off. Every row says where people find it. Turning a provider off keeps its app details, so you can turn it back on later. Before you offer a provider, register its callback on your Users.au project domain. A switch that can't change under the current settings says why. For passkeys, also choose whether to suggest adding one after sign-in. |
| After the password, is another check needed? | **No**: the password is enough. **New browsers need an email code** (recommended, the default): the browser is then remembered for 30 days and asked again after a password change. **An email code every time**. **An authenticator app or passkey every time**, or passkey only: email-code sign-in is turned off, and people who have neither set one up at their next sign-in. The page shows how many active accounts still have to. |
| New people | Whether new people can create an account. A new account is created only after the code sent to its email address is entered. |

When several ways are on, everyone starts with the main one you chose. The password page has a **Use an email code instead** button, and the email code page has **Use a password instead**. Passkey and third-party buttons are on the sign-in page. The sign-in page doesn't switch by account, because that would reveal who has an account and how they sign in.

The email code also follows Facebook and Microsoft sign-in, because they don't confirm email addresses. Accounts with an authenticator app use it instead of the email code. An email code is not a second factor: two codes to the same mailbox still depend on that mailbox. Only an authenticator app or passkey every time counts as multi-factor authentication.

When you turn on **An authenticator app or passkey every time**, everyone who is signed in has to sign in again. Someone who has neither enters their password and a code sent to their email, then sets one up before they get in. With **Passkey only**, or after a third-party sign-in, they add a passkey. Someone who can't receive that email can't sign in until you help them, so check that your users' email addresses work first. You can't save a change that would leave an account with no way to sign in.

The password reset page gives the same confirmation whether or not an account exists, so it can't be used to find out who has an account.

Set up CAPTCHA under **Bot protection**: configure the provider and the actions it protects, and test it on the project domain before requiring it.

## Automatic sign-out {#sessions}

In **Automatic sign-out**, set the project session timeout in minutes. It controls the hosted Users.au session. The connected application's session has its own settings. OAuth token lifetimes are set per application under **Token security** in **Connected applications (OAuth)**; see [token lifetimes](api-reference.md#token-lifetimes). Test what happens when the hosted session expires while an application session is still open.
