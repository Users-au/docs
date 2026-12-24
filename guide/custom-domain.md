---
description: "Serve Users.au sign-in from your own domain, such as auth.example.com, and switch connected websites to the new address."
---

# Custom sign-in domain

<Places on="admin" />

Your project has an address on Users.au. With a domain of your own, people sign in at an address they know, such as `auth.example.com`.

## Add your domain {#add}

<Where to="domain" />

![The list of domains with their status](/images/en/domains.webp)

1. **Primary domain.** The address people are sent to.
2. **Not active yet.** The domain still needs its DNS record, or is being checked.
3. **Finish setup.** Shows the DNS record to add.
4. **Add a custom domain.** Enter the address people will use for sign-in. Use a part of your domain, such as `auth.`, not the address of your website.

## Add the DNS record {#dns}

<Where to="finish-domain" again />

![The DNS record to add, with host, type and value](/images/en/domain-dns.webp)

1. At your domain provider, add a record of this type for the host on the left.
2. **Copy** the value and paste it there.
3. **Refresh DNS.** Checks again now. The page also checks by itself while it is open.

Users.au then sets up HTTPS and checks that the domain opens correctly. DNS changes can take a while; you can leave the page and come back.

## Make it the main address {#primary}

When the domain is **Verified**, select **Manage → Use as primary domain** if you want to make it your main sign-in address. Use **Copy for website manager** to share the current and new addresses with the person who manages your site, and coordinate the change with them.

## Update the connected website {#update-the-connected-website}

In the website's Users.au settings, change the sign-in address to the new one, for example `https://auth.example.com`. Common field names are `USERSAU_HOST`, **Issuer**, or **Base URL**. If the website configures OAuth endpoints separately, use the new address for discovery, authorization, token exchange and UserInfo. Open **Connected applications (OAuth)** in Users.au and view the app's configuration for the current URLs. Reload or redeploy the website if it needs that to pick up configuration changes.

If your application uses the OIDC issuer as part of its account key, have the website developer map the new issuer to the existing accounts before switching.

Start a fresh sign-in from the website and confirm you can return to it after signing in. If the website keeps sending you back to sign in, check which Users.au address the website opens first. An authorization request sent to the old domain can land on the new domain's sign-in page, where the browser has a separate session. Update the website's Users.au address and try again. If the website's own address and callback path stay the same, keep its registered callback URL.
