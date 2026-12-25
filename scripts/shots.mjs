// Takes the pictures of the guides, in English and Chinese, from the demo copy of the
// product: npm run shots -- [name or part of a name …]
// Every picture is described in pictures.mjs. A label that no longer exists stops with an error,
// so the words in the guides stay the words on the screen.
import { spawn } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import * as settings from './demo.mjs'
import pictures from './pictures.mjs'

const root = resolve(import.meta.dirname, '..')
const product = resolve(root, settings.product), config = join(product, settings.config)
const demo = (await import(pathToFileURL(config))).default
const { chromium } = createRequire(join(product, 'x.js'))('@playwright/test')
const wanted = process.argv.slice(2)
const chosen = Object.entries(pictures).filter(([name]) => !wanted.length || wanted.some(part => (part in pictures ? name === part : name.includes(part))))
const { locales } = settings
const views = {
  desktop: { viewport: { width: 1180, height: 820 }, deviceScaleFactor: 2 },
  // Tall enough for the whole menu; ways.mjs keeps the part around the item, so it can be read on a phone.
  way: { viewport: { width: 1100, height: 1080 }, deviceScaleFactor: 2 },
  phone: { viewport: { width: 390, height: 780 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
}

const answers = async () => { try { return (await fetch(demo.start.ready)).status < 500 } catch { return false } }
let server
if (!(await answers())) {
  const [command, ...args] = demo.start.command
  server = spawn(command, args, { cwd: resolve(dirname(config), demo.cwd || '.'), env: { ...process.env, ...demo.start.env }, stdio: 'ignore', detached: true })
  for (let i = 0; i < 120 && !(await answers()); i++) await new Promise(done => setTimeout(done, 1000))
}

// Finds a free place on the ring for each number: the side that pictures.mjs asks for, or else the next one
// where the number covers no words, icon, checkbox or other number. Returns the middles, and the numbers that fit nowhere.
function place({ boxes, clip, first }) {
  const radius = 13, away = 16
  const things = []
  const add = ({ left, right, top, bottom }, element, name) => { if (right > left && bottom > top) things.push({ left, right, top, bottom, element, name }) }
  const visible = element => element.checkVisibility({ opacityProperty: true, visibilityProperty: true })
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  while (walk.nextNode()) {
    const { data, parentElement } = walk.currentNode
    if (!data.trim() || !visible(parentElement)) continue
    const range = document.createRange()
    range.selectNodeContents(walk.currentNode)
    // The letters themselves, without the empty space above and below them.
    for (const { left, right, top, bottom, height } of range.getClientRects()) add({ left, right, top: top + height * 0.2, bottom: bottom - height * 0.2 }, parentElement, data.trim())
  }
  for (const small of document.querySelectorAll('svg, img, input[type=checkbox], input[type=radio], [role=switch]')) {
    const box = small.getBoundingClientRect()
    if (box.width <= 64 && box.height <= 64 && visible(small)) add(box, small, small.matches('svg, img') ? 'an icon' : 'a checkbox or switch')
  }
  const under = ([x, y]) => things.find(({ left, right, top, bottom, element }) => {
    const px = Math.min(Math.max(x, left), right), py = Math.min(Math.max(y, top), bottom)
    if (Math.hypot(px - x, py - y) >= radius) return false
    // Words behind an open box, or cut off, are not in the picture.
    const seen = document.elementFromPoint(Math.min(Math.max(px, left + 1), right - 1), Math.min(Math.max(py, top + 1), bottom - 1))
    return seen && (seen.contains(element) || element.contains(seen))
  })
  const taken = [], problems = []
  for (const [index, { x, y, width, height, side }] of boxes.entries()) {
    const right = x + width, bottom = y + height, across = x + width / 2, down = y + height / 2
    const places = {
      left: [x - away, down], right: [right + away, down], corner: [x - 6, y - 6], 'top right': [right + 6, y - 6],
      'bottom right': [right + 6, bottom + 6], 'bottom left': [x - 6, bottom + 6], top: [across, y - away], bottom: [across, bottom + away],
    }
    const free = ([px, py]) => px - radius >= clip.x && py - radius >= clip.y && px + radius <= clip.x + clip.width && py + radius <= clip.y + clip.height
      && taken.every(([ox, oy]) => Math.hypot(ox - px, oy - py) >= radius * 2) && !under([px, py])
    const at = [places[side], ...Object.values(places)].find(free)
    if (!at) problems.push(`number ${first + index} has no free place: at ${side} it covers “${under(places[side])?.name.slice(0, 40) ?? 'the edge or another number'}”`)
    taken.push(at || places[side])
  }
  return { places: taken, problems }
}

// Rings and numbers are drawn over the page: they move with the words in either language.
function annotate({ boxes, places, first }) {
  const layer = document.createElement('div')
  layer.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;z-index:2147483647;pointer-events:none'
  for (const [index, { x, y, width, height }] of boxes.entries()) {
    const at = places[index]
    const ring = document.createElement('div')
    ring.style.cssText = `position:absolute;left:${x - 5}px;top:${y - 5}px;width:${width + 10}px;height:${height + 10}px;box-sizing:border-box;border:2.5px solid #e8590c;border-radius:${Math.min(16, height / 2 + 5)}px`
    const badge = document.createElement('div')
    badge.textContent = first + index
    badge.style.cssText = `position:absolute;left:${at[0] - 13}px;top:${at[1] - 13}px;width:26px;height:26px;box-sizing:border-box;border:2px solid #fff;border-radius:50%;background:#e8590c;color:#fff;font:700 14px/22px system-ui,sans-serif;text-align:center;box-shadow:0 1px 4px #0005`
    layer.append(ring, badge)
  }
  document.documentElement.append(layer)
}

// A demo copy may have a certificate it made itself.
const args = ['--ignore-certificate-errors']
const browser = await chromium.launch({ channel: 'chrome', args }).catch(() => chromium.launch({ args }))
const encoder = await browser.newPage()
// Chrome writes WebP itself: a quarter of the size of a PNG, and no extra package.
const webp = async png => Buffer.from(await encoder.evaluate(async data => {
  const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob())
  const canvas = new OffscreenCanvas(image.width, image.height)
  canvas.getContext('2d').drawImage(image, 0, 0)
  const bytes = new Uint8Array(await (await canvas.convertToBlob({ type: 'image/webp', quality: 0.86 })).arrayBuffer())
  let text = ''
  for (let i = 0; i < bytes.length; i += 32768) text += String.fromCharCode(...bytes.subarray(i, i + 32768))
  return btoa(text)
}, png.toString('base64')), 'base64')

async function take(name, picture, language, again = true) {
  const context = await browser.newContext({ ...views[picture.view || 'desktop'], locale: locales[language], timezoneId: demo.timezone, ...picture.context })
  const { hostname } = new URL(demo.baseURL), inside = url => [hostname, 'localhost', '127.0.0.1'].includes(url.hostname) || url.hostname.endsWith('.localhost')
  const headers = typeof demo.headers === 'function' ? demo.headers() : demo.headers || {}
  await context.route(inside, route => route.continue({ headers: { ...route.request().headers(), ...headers } }))
  // Nothing outside the demo copy is asked.
  await context.route(url => !inside(url) && url.protocol.startsWith('http'), route => route.request().resourceType() === 'image'
    ? route.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg"/>' }) : route.fulfill({ status: 204, body: '' }))
  const types = { svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp' }
  const show = (pattern, file) => context.route(pattern, route => route.fulfill({ contentType: types[file.split('.').pop()], body: readFileSync(join(root, file)) }))
  const page = await context.newPage()
  page.setDefaultTimeout(15000)
  const t = (en, zh) => (language === 'en' ? en : zh)
  const go = async path => {
    await page.goto(demo.baseURL + path, { waitUntil: 'load' })
    await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {})
  }
  const tools = { page, t, go, language, main: page.locator('main'), panel: page.getByRole('dialog').last(), button: (en, zh, options) => page.getByRole('button', { name: t(en, zh), exact: true, ...options }), text: (en, zh, options) => page.getByText(t(en, zh), { exact: true, ...options }), openAdmin: () => page.goto(demo.baseURL + demo.open) }
  try {
    await settings.prepare({ page, context, show, language, picture, baseURL: demo.baseURL })
    if (!picture.customer && demo.open) await tools.openAdmin()
    if (picture.path) await go(typeof picture.path === 'function' ? picture.path(tools) : picture.path)
    await picture.act?.(tools)
    await page.waitForTimeout(700)
    const hidden = [...(demo.hide || []), ...settings.hide]
    await page.addStyleTag({ content: `${hidden.length ? `${hidden.join(',')}{visibility:hidden!important}` : ''} *{caret-color:transparent!important;scrollbar-width:none!important}` })
    await page.evaluate(() => document.activeElement?.blur())
    // Pages scroll inside a box: a window as tall as its contents shows everything.
    if (!picture.fixed) {
      const { width, height } = page.viewportSize()
      const tall = await page.evaluate(() => Math.max(document.documentElement.scrollHeight, ...[...document.querySelectorAll('main, main *, [role=dialog], [role=dialog] *')].filter(box => /auto|scroll/.test(getComputedStyle(box).overflowY)).map(box => box.scrollHeight + box.getBoundingClientRect().top)))
      if (tall > height) await page.setViewportSize({ width, height: Math.min(Math.ceil(tall), 3200) })
      await page.waitForTimeout(400)
    }
    // The demo copy's own address, for example, becomes one a customer would have.
    if (settings.words?.length) await page.evaluate(words => {
      const better = text => words.reduce((now, [from, to]) => now.replaceAll(from, to), text)
      const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
      while (walk.nextNode()) if (better(walk.currentNode.data) !== walk.currentNode.data) walk.currentNode.data = better(walk.currentNode.data)
      for (const field of document.querySelectorAll('input, textarea')) if (better(field.value) !== field.value) field.value = better(field.value)
    }, settings.words)
    const boxes = []
    for (const mark of picture.marks?.(tools) || []) {
      const [target, side = 'corner'] = Array.isArray(mark) ? mark : [mark]
      const box = await target.first().boundingBox()
      if (!box) throw new Error(`number ${boxes.length + 1} is not on the page`)
      boxes.push({ ...box, side })
    }
    const size = page.viewportSize()
    let clip = { x: 0, y: 0, ...size }
    if (picture.crop) {
      const { around = [], left, top, right, bottom, space = 22 } = await picture.crop(tools)
      const all = (await Promise.all(around.map(target => target.first().boundingBox()))).concat(boxes)
      const x = left ?? Math.min(...all.map(box => box.x)) - space
      const y = top ?? Math.min(...all.map(box => box.y)) - space
      const x2 = right ?? Math.max(...all.map(box => box.x + box.width)) + space
      const y2 = bottom ?? Math.max(...all.map(box => box.y + box.height)) + space
      clip = { x: Math.max(0, x), y: Math.max(0, y) }
      clip.width = Math.min(size.width, x2) - clip.x
      clip.height = Math.min(size.height, y2) - clip.y
    }
    const first = picture.first || 1
    const { places, problems } = await page.evaluate(place, { boxes, clip, first })
    if (problems.length) throw Object.assign(new Error(problems.join(', ')), { final: true })
    await page.evaluate(annotate, { boxes, places, first })
    const file = join(root, 'public/images', language, `${name}.webp`)
    mkdirSync(join(file, '..'), { recursive: true })
    const image = await webp(await page.screenshot({ clip }))
    await picture.after?.(tools)
    writeFileSync(file, image)
    console.log(`${language} ${name}  ${Math.round(clip.width)}×${Math.round(clip.height)}  ${Math.round(image.length / 1024)} KB`)
  } catch (error) {
    // Once more: a busy computer is slow to answer.
    if (again && !error.final) { await context.close(); return take(name, picture, language, false) }
    process.exitCode = 1
    console.log(`! ${language} ${name}: ${error.message.split('\n').slice(0, 3).join(' ')}`)
    if (process.env.SHOW_FAILED) await page.screenshot({ path: join(process.env.SHOW_FAILED, `${language}-${name}.png`) }).catch(() => {})
  }
  await context.close()
}

try {
  const queue = chosen.flatMap(([name, picture]) => Object.keys(locales).map(language => [name, picture, language]))
  await Promise.all([1, 2, 3].map(async () => { while (queue.length) await take(...queue.shift()) }))
} finally {
  await browser.close()
  if (server) try { process.kill(-server.pid, 'SIGTERM') } catch { /* already gone */ }
}
