# Next.js Starter Kit

Use the Next.js Starter Kit for server-side sign-in with NextAuth v4. It includes a dashboard, an option to restrict access to selected Users.au accounts, and an example Vercel deployment.

## Try the live demo

Open the [Starter sign-in demo](https://usersau-nextjs-starter.vercel.app/auth/login?callbackUrl=%2Fdashboard). Choose **Redirect sign-in** to sign in on the hosted Users.au page and continue to the dashboard. To try **Modal sign-in**, edit the sample note and open the modal. Finish authorization inside the dialog to return to the same draft.

The modal uses an OAuth application explicitly approved by Users.au for its registered origin. It requires a browser that supports partitioned cookies for cross-site frames. For an approved direct OAuth client, set `USERSAU_PAR_ENABLED=false` and `USERSAU_EMBEDDED_LOGIN_ENABLED=true` in the Starter deployment. Both flows use the registered callback and S256 PKCE, and the server exchanges the authorization code.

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
