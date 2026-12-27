// One picture for each way through the menus: every step is pressed, and the last must open the right page.
import { routes, start } from '../.vitepress/where.mjs'

// The menu stands on the left of every page of the project admin. Cards are on the page Settings;
// a button that leads to another page counts as one.
const target = ({ page, main, t }, { on, label }) => (on === 'card'
  ? main.getByRole('link').filter({ has: page.getByText(t(...label), { exact: true }) }).or(main.getByRole('link', { name: t(...label), exact: true }))
  : page.getByRole('link', { name: t(...label), exact: true })).first()

export default Object.fromEntries(Object.entries(routes).map(([name, { path, steps }]) => [`to-${name}`, {
  path: start, view: 'way', fixed: true, ...(steps.length > 1 && { context: { viewport: { width: 1100, height: 880 } } }),
  act: async tools => {
    for (const [index, step] of steps.slice(0, -1).entries()) {
      await target(tools, step).click()
      await target(tools, steps[index + 1]).waitFor()
    }
  },
  marks: tools => steps.map(step => [target(tools, step), step.on === 'card' ? 'corner' : 'right']),
  crop: async tools => {
    if (steps.length > 1) return { left: 0, right: 1100, top: 0, bottom: 880, space: 0 }
    const { y } = await target(tools, steps[0]).boundingBox(), top = Math.max(0, Math.min(y - 230, 1080 - 440))
    return { left: 0, right: 640, top, bottom: top + 440, space: 0 }
  },
  after: async tools => {
    await target(tools, steps.at(-1)).click()
    await tools.page.waitForURL(url => url.pathname === path || url.pathname.startsWith(`${path}/`))
  },
}]))
