// One picture for each way through the menus: every step is pressed, and the last must open the right page.
import { routes, start } from '../.vitepress/where.mjs'

// The menu stands on the left of every page of the project admin.
const target = ({ page, t }, { label }) => page.getByRole('link', { name: t(...label), exact: true }).first()

export default Object.fromEntries(Object.entries(routes).map(([name, { path, steps }]) => [`to-${name}`, {
  path: start, view: 'way', fixed: true,
  marks: tools => steps.map(step => [target(tools, step), 'right']),
  crop: async tools => {
    const { y } = await target(tools, steps[0]).boundingBox(), top = Math.max(0, Math.min(y - 230, 1080 - 440))
    return { left: 0, right: 640, top, bottom: top + 440, space: 0 }
  },
  after: async tools => {
    await target(tools, steps.at(-1)).click()
    await tools.page.waitForURL(url => url.pathname === path || url.pathname.startsWith(`${path}/`))
  },
}]))
