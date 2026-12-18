---
description: "Serve Users.au sign-in from your own domain, such as auth.example.com, and switch connected websites to the new address."
---

# Custom sign-in domain

1. In **Custom Domain**, add the hostname you want people to use for sign-in, such as `auth.example.com`.
2. If the domain shows **Not active yet**, select **Finish setup**. Add the DNS record shown there at your domain provider. Users.au checks the record, sets up HTTPS, and checks that the domain opens correctly. Return to the domain list to check the status.
3. When the domain is **Verified**, select **Manage → Use as primary domain** if you want to make it your main sign-in address. Use **Copy for website manager** to share the current and new addresses with the person who manages your site, and coordinate the change with them.

## Update the connected website

In the website's Users.au settings, change the sign-in address to the new one, for example `https://auth.example.com`. Common field names are `USERSAU_HOST`, **Issuer**, or **Base URL**. If the website configures OAuth endpoints separately, use the new address for discovery, authorization, token exchange and UserInfo. Open **Connected applications (OAuth)** in Users.au and view the app's configuration for the current URLs. Reload or redeploy the website if it needs that to pick up configuration changes.

If your application uses the OIDC issuer as part of its account key, have the website developer map the new issuer to the existing accounts before switching.

Start a fresh sign-in from the website and confirm you can return to it after signing in. If the website keeps sending you back to sign in, check which Users.au address the website opens first. An authorization request sent to the old domain can land on the new domain's sign-in page, where the browser has a separate session. Update the website's Users.au address and try again. If the website's own address and callback path stay the same, keep its registered callback URL.
