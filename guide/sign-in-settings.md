---
description: "Choose how people create accounts and sign in to your Users.au project, how strong sign-in must be, CAPTCHA and the automatic sign-out time."
---

# Sign-in settings

Sign-in settings apply to the whole Users.au project. Test each enabled path with a regular account in a separate browser session before requiring it for everyone.

## Sign-in and access {#sign-in-and-access}

Open **Sign-in and access** in the project admin. The page follows the order people sign in. **What people will see** beside it lists every way in as a row of steps, with the default first, and updates as you change settings. Nothing changes for users until you save; the save step tells you whether any active account would be locked out or must set something up first.

| Area | What to configure |
| --- | --- |
| Who can get in | Whether new people can create an account, and the first screen: email first (recommended), or email and password together. |
| How people prove it's them | Turn password, email code, passkey and third-party accounts on or off, and choose the default people see after their email. Configure the providers you offer and register the provider callback on your Users.au project domain. A switch that can't change under the current settings says why. |
| Is a password enough on its own | **Basic**: the password is enough. **New browsers also need an email code** (recommended, the default): the browser is then remembered for 30 days and asked again after a password change. **Every sign-in needs an email code**. **Strict**: an authenticator app or passkey every time, or passkey only; email-code sign-in is turned off. The email code also follows Facebook and Microsoft sign-in, because they don't confirm email addresses. Accounts with an authenticator app use it instead of the email code. The email code is not a second factor: two codes to the same mailbox still depend on that mailbox. Only Strict counts as multi-factor authentication. |
| After sign-in | Whether to suggest adding a passkey, and how often. |
| Registration and recovery | Check who can register and how they recover access. A new account is created only after the code sent to its email address is entered. The password reset page gives the same confirmation whether or not an account exists, so it can't be used to find out who has an account. Exercise each flow from an unauthenticated browser. |
| CAPTCHA | Configure the provider and the actions it protects. Test it on the project domain before requiring it. |

## Automatic sign-out {#sessions}

In **Automatic sign-out**, set the project session timeout in minutes. It controls the hosted Users.au session. The connected application's session has its own settings. OAuth token lifetimes are set per application under **Token security** in **Connected applications (OAuth)**; see [token lifetimes](api-reference.md#token-lifetimes). Test what happens when the hosted session expires while an application session is still open.
