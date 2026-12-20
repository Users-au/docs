# Users.au documentation

English and Simplified Chinese documentation for the Users.au identity platform.

- [English documentation](https://docs.users.au/)
- [简体中文文档](https://docs.users.au/zh/)
- Browser extension sign-in — [English](integrations/browser-extension.md) · [简体中文](zh/integrations/browser-extension.md) · [Starter](https://github.com/Users-au/browser-extension-starter-kit)
- iOS SDK — [English](integrations/ios-client.md) · [简体中文](zh/integrations/ios-client.md) · [Source](https://github.com/Users-au/ios-client)
- Android SDK — [English](integrations/android-client.md) · [简体中文](zh/integrations/android-client.md) · [Source](https://github.com/Users-au/android-client)
- Desktop and CLI sign-in — [English](integrations/desktop-client.md) · [简体中文](zh/integrations/desktop-client.md) · [CLI Starter](https://github.com/Users-au/cli-starter-kit)
- Device code sign-in — [English](integrations/device-code.md) · [简体中文](zh/integrations/device-code.md) · [Android TV Starter](https://github.com/Users-au/tv-starter-kit) · [CLI Starter](https://github.com/Users-au/cli-starter-kit)
- Synology DSM with OpenID Connect — [English](integrations/synology-dsm.md) · [简体中文](zh/integrations/synology-dsm.md)
- Manage users from your server — [English](guide/server-user-management.md) · [简体中文](zh/guide/server-user-management.md) · [Server Starter](https://github.com/Users-au/server-starter-kit)

## Development

Use the Node.js version in `.nvmrc`.

```sh
npm ci
npm run dev
npm run build
npm run preview
```

English pages live in the repository root, `guide/` and `integrations/`. Add Chinese counterparts at the same path under `zh/`. Use example domains and placeholder credentials.

Start every page with a `description` in its front matter. The build uses it for the page's meta description, Open Graph tags and the generated `llms.txt`, and adds canonical and `hreflang` links between the English and Chinese pages. Add new pages to the sidebar in `.vitepress/config.mjs`.

The build publishes Markdown alongside the canonical HTML pages and generates English and Chinese catalogs at `/llms.txt` and `/zh/llms.txt`. The catalogs link to the Markdown files for tools that read plain text.

## Deployment

The GitHub Actions workflow builds on every pull request. A push to `main` publishes the checked revision to Vercel after the build and dependency audit pass. The workflow can also be run manually from `main`.

Create a Vercel project using the Other framework preset and add `docs.users.au` under its Domains settings. Apply the DNS record shown by Vercel and verify the domain. Configure a [Vercel CLI OIDC policy](https://vercel.com/docs/cli/oidc) for this repository, the `main` branch, the `production` environment and the docs project. Allow the `deploy` command. In the GitHub `production` environment set `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` and `VERCEL_OIDC_POLICY_ID`, and restrict deployment to `main`. GitHub Actions sends the audited static files directly to the [Vercel deployment API](https://vercel.com/docs/rest-api/deployments/create-a-new-deployment). Vercel serves the uploaded files as-is and records the source commit in deployment metadata.

Once the custom domain serves the docs, verify the English and Chinese entry points and update the public website's Docs links.
