// How the pictures get to the demo project: tests/playwright/demo.php in auth-tenant. Never a real project.
export const product = process.env.PRODUCT || '../auth/auth-tenant' // its checkout, seen from this folder
export const config = 'tests/playwright/shots.config.mjs'
export const locales = { en: 'en-AU', zh: 'zh-CN' }
// The demo makes its own certificate each time it starts.
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0'

/** Hidden in every picture: the name of the plan next to the logo. */
export const hide = ['span.absolute.-top-1.left-full']

/** The demo's own address becomes one a project would have. */
const port = process.env.AUTH_E2E_PORT || 8196
export const words = [[`acme.localhost:${port}`, 'harbourstudio.users.au'], ['acme.localhost', 'harbourstudio.users.au']]

// Round pictures with initials, which come from an outside service.
const avatar = url => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#ebe4f3"/><text x="32" y="41" text-anchor="middle" font-family="system-ui,sans-serif" font-size="25" font-weight="600" fill="#5b3f86">${(new URL(url).searchParams.get('name') || '').replaceAll(/[^A-Z]/g, '').slice(0, 2)}</text></svg>`

export async function prepare({ show, context }) {
  await context.route(/ui-avatars\.com/, route => route.fulfill({ contentType: 'image/svg+xml', body: avatar(route.request().url()) }))
  await show(/harbourstudio\.example\/logo\.svg/, 'scripts/art/logo.svg')
  await show(/harbourstudio\.example\/mark\.svg/, 'scripts/art/mark.svg')
  await show(/harbourstudio\.example\/harbour\.jpg/, 'scripts/art/harbour.jpg')
  await show(/powered-by\.svg/, 'scripts/art/powered-by.svg')
  await show(/my\.users\.au\/logo\.png/, 'scripts/art/users-au.png')
}
