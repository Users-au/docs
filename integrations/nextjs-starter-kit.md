---
description: "Start a Next.js application with server-side Users.au sign-in through NextAuth, access checks and a Vercel deployment."
---

# Next.js Starter Kit

![Protected Next.js account dashboard](/images/integrations/nextjs.svg)

Use the Next.js Starter Kit for server-side sign-in with NextAuth v4. It includes a dashboard, an option to restrict access to selected Users.au accounts, and an example Vercel deployment.

## Try the live demo

Open the [Starter sign-in demo](https://usersau-nextjs-starter.vercel.app/auth/login?callbackUrl=%2Fdashboard). Choose **Redirect sign-in** to sign in on the hosted Users.au page and continue to the dashboard. To try **Modal sign-in**, edit the sample note and open the modal. Finish authorization inside the dialog to return to the same draft.

The modal uses an OAuth application explicitly approved by Users.au for its registered origin. It requires a browser that supports partitioned cookies for cross-site frames. For an approved direct OAuth client, set `USERSAU_PAR_ENABLED=false` and `USERSAU_EMBEDDED_LOGIN_ENABLED=true` in the Starter deployment. Both flows use the registered callback and S256 PKCE, and the server exchanges the authorization code.

### Blank sign-in dialog in Safari

In Safari Web Inspector, open **Network** and reopen the dialog. Inspect the iframe’s first request to Users.au’s `/oauth/authorize`. If it returns `403`, check that the `Referer` request header contains the application’s registered origin, including the scheme and any non-default port. Users.au uses this header to check where the embedded sign-in was opened.

If `Referer` is missing, set the iframe’s `referrerpolicy` to `strict-origin` and set its `src` to the authorization URL before inserting the iframe into the page. Safari can omit the header when a page with a `same-origin` referrer policy changes the `src` of an iframe already in the page. Reopen the dialog and check that the request sends the origin and the sign-in form appears. If the header is present and the request still returns `403`, verify the approved origin, OAuth client and exact callback URL. Use **Redirect sign-in** to continue while you diagnose the embedded flow. [Iframe referrer policy](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe#referrerpolicy)

## Set up the Starter Kit

```sh
git clone https://github.com/Users-au/nextjs-starter-kit.git
cd nextjs-starter-kit
nvm install
nvm use
npm ci
npm run setup
```

Configure the generated `.env.local`. Set `NEXTAUTH_URL` to your **application** origin and `USERSAU_HOST` to the **Users.au project** origin. Set the OAuth Client ID and secret in the server environment. Register `http://localhost:3000/auth/usersau/callback` for local development. The production callback uses the same path on the deployed app's HTTPS origin.

Run `npm run dev` and open `http://localhost:3000`. Test admitted and rejected users against your intended access policy. Check the starter's PAR prerequisites for your OAuth client. When enabling preference synchronization in production, configure the documented shared Redis REST grant store. Keep the store token, OAuth secret and NextAuth secret server-side.

[Setup and access policy](https://github.com/Users-au/nextjs-starter-kit) · [Vercel deployment](https://github.com/Users-au/nextjs-starter-kit/blob/main/VERCEL_DEPLOYMENT.md) · [Preference synchronization](https://github.com/Users-au/nextjs-starter-kit/blob/main/docs/identity-preferences.md)
