# Project administration

Sign-in settings apply to the Users.au project. Test each enabled path with a regular account in a separate browser session before requiring it for everyone.

## Sign-in and account access

The page follows the order people sign in. **What people will see** beside it lists every way in as a row of steps, with the default first, and updates as you change settings. Nothing changes for users until you save; the save step tells you whether any active account would be locked out or must set something up first.

| Area | What to configure |
| --- | --- |
| Who can get in | Whether new people can create an account, and the first screen: email first (recommended), or email and password together. |
| How people prove it's them | Turn password, email code, passkey and third-party accounts on or off, and choose the default people see after their email. Configure the providers you offer and register the provider callback on your Users.au project domain. A switch that can't change under the current settings says why. |
| Is a password enough on its own | **Basic**: the password is enough. **New browsers also need an email code** (recommended, the default): the browser is then remembered for 30 days and asked again after a password change. **Every sign-in needs an email code**. **Strict**: an authenticator app or passkey every time, or passkey only; email-code sign-in is turned off. The email code also follows Facebook and Microsoft sign-in, because they don't confirm email addresses. Accounts with an authenticator app use it instead of the email code. The email code is not a second factor: two codes to the same mailbox still depend on that mailbox. Only Strict counts as multi-factor authentication. |
| After sign-in | Whether to suggest adding a passkey, and how often. |
| Registration and recovery | Check who can register and how they recover access. A new account is created only after the code sent to its email address is entered. Exercise each flow from an unauthenticated browser. |
| CAPTCHA | Configure the provider and the actions it protects. Test it on the project domain before requiring it. |

## Sessions and account access

The project session timeout is configured in minutes. It controls the hosted Users.au session. The connected application's session has its own settings. OAuth token lifetimes are set per application under **Token security** in **Integration → OAuth Management**; see [token lifetimes](api-reference.md#token-lifetimes). Test what happens when the hosted session expires while an application session is still open.

## Users {#users}

In **Users** you can manage accounts and inspect sign-in activity. Sign-in activity is kept for one year, then deleted. Use [Profile collection](profiles-preferences.md) to choose which optional identity fields to collect and which ones administrators control.

### Create a user and send a sign-in invitation {#invite-users}

Select **Create user** to add an account yourself, even when self-registration is turned off. Enter the name and email. Select **Mark email as verified** only if you have already confirmed that the email belongs to that person.

Select **Send a sign-in invitation** to email the person a link to the project's sign-in page. The invitation follows the project's sign-in settings:

- If email codes are on, the person opens the sign-in page and requests a code with their email address. You don't need to set a password.
- If only passwords are allowed, password recovery is on, and neither passkeys nor multi-factor authentication are required for everyone, the email contains a link to set a password. The link expires after 60 minutes, and you don't need to set a password.
- Otherwise, set a password when you create the account. The invitation links to the sign-in page.

Sending an invitation doesn't verify the email address; verification happens as usual when the person signs in. If the invitation can't be sent, the account is still created; send it again from the user's details with **Send a sign-in invitation**. You can send one invitation per user each minute, and a blocked user has to be unblocked first.

To create users and send invitations from your own server, use the [User Management API](api-reference.md#user-management).

## Set up a custom sign-in domain {#custom-sign-in-domain}

1. In **Settings → Custom Domain**, add the hostname you want people to use for sign-in, such as `auth.example.com`.
2. If the domain shows **Not active yet**, select **Finish setup**. Add the DNS record shown there at your domain provider. Users.au checks the record, sets up HTTPS, and checks that the domain opens correctly. Return to the domain list to check the status.
3. When the domain is **Verified**, select **Manage → Use as primary domain** if you want to make it your main sign-in address. Use **Copy for website manager** to share the current and new addresses with the person who manages your site, and coordinate the change with them.

### Update the connected website

In the website's Users.au settings, change the sign-in address to the new one, for example `https://auth.example.com`. Common field names are `USERSAU_HOST`, **Issuer**, or **Base URL**. If the website configures OAuth endpoints separately, use the new address for discovery, authorization, token exchange and UserInfo. Open **Integration → OAuth Management** in Users.au and view the app's configuration for the current URLs. Reload or redeploy the website if it needs that to pick up configuration changes.

If your application uses the OIDC issuer as part of its account key, have the website developer map the new issuer to the existing accounts before switching.

Start a fresh sign-in from the website and confirm you can return to it after signing in. If the website keeps sending you back to sign in, check which Users.au address the website opens first. An authorization request sent to the old domain can land on the new domain's sign-in page, where the browser has a separate session. Update the website's Users.au address and try again. If the website's own address and callback path stay the same, keep its registered callback URL.

## Appearance and return links

Set project branding and test the hosted sign-in and account pages. Use the same project origin for discovery, token exchange and UserInfo. Confirm all registered callbacks and passkey enrolment when changing domains.

Applications that use [confidential PAR](oauth-oidc.md#pushed-authorization-and-application-context) can supply their own branding and return links from the backend. Set the project's default sign-in return URL to an application entry point that **starts** sign-in, such as `/auth/usersau/redirect` when the integration provides it. The OAuth callback completes sign-in and expects a code and matching state.

Set the **Return address after sign-out** to an application page that ends the application session and shows that the person is signed out, such as `/logout`. Users.au sends people there after they sign out from the hosted account page, and when an application's [sign-out](oauth-oidc.md#sign-out) request has no allowed `continue` address.

## Delete or restore a project {#delete-project}

The project owner can delete the project in **Settings → General → Danger zone**. Type the project name and the code emailed to the owner to confirm.

The project goes offline at once: its sign-in pages, hosted account pages and OAuth endpoints stop working, and its addresses show a page saying it has been deleted and when it will be deleted for good. Connected applications can't sign anyone in until the project is restored. For 30 days Users.au keeps the project's data, its Users.au address and its custom domains. The subscription doesn't renew and ends with the current billing period.

Within those 30 days the owner can select **Restore** in the project list on my.users.au. Everything works again with the same users, applications, keys and addresses. If the subscription has ended in the meantime, choose a plan when restoring. After the owner restores a project, they can't restore it again for 30 days; contact support if you need to. After 30 days the project, its users and its data are deleted for good. The owner receives an email when the project is deleted, 7 days before it is deleted for good, and when that happens.

