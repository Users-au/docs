// Checks the guides before they are published: both languages, pictures, numbers and words.
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import product from '../product.mjs'
import { sections } from '../.vitepress/pages.mjs'
import { directions, where } from '../.vitepress/where.mjs'
import pictures from './pictures.mjs'
import forbidden from './words.mjs'

const root = resolve(import.meta.dirname, '..')
const problems = []
const ways = new Set()
const features = sections.filter(section => section.features).flatMap(({ pages }) => pages.map(([path]) => `${path}${path.endsWith('/') ? 'index' : ''}.md`))
const files = readdirSync(root, { recursive: true }).filter(file => file.endsWith('.md') && !/^(node_modules|\.vitepress|public)/.test(file) && file !== 'README.md')
const listed = new Set(['index.md', ...sections.flatMap(({ pages }) => pages.map(([path]) => `${path}${path.endsWith('/') ? 'index' : ''}.md`))])

// Stands in for the browser, only to count the marks of a picture.
const anything = new Proxy(function () {}, { get: (_, key) => (key === Symbol.toPrimitive ? () => '' : anything), apply: () => anything })
const tools = { page: anything, panel: anything, main: anything, button: anything, text: anything, t: english => english }
const marks = name => (pictures[name] ? pictures[name].marks?.(tools).length : 0) || 0

for (const page of listed) for (const file of [page, `zh/${page}`]) if (!files.includes(file)) problems.push(`${file}: missing`)
for (const file of files) {
  const chinese = file.startsWith('zh/')
  const add = message => problems.push(`${file}: ${message}`)
  const source = readFileSync(join(root, file), 'utf8')
  if (!listed.has(chinese ? file.slice(3) : file)) add('not in .vitepress/pages.mjs')
  if (!/^(description: \S|layout: home)/m.test(source)) add('no description')
  for (const [words, why] of forbidden) if (words.test(source)) add(why)
  if (!chinese && /[一-鿿]/.test(source)) add('Chinese words on an English page')
  for (const [, link] of source.matchAll(/\]\((\/[^)#]*)/g)) {
    if (link.startsWith('/images/integrations/')) continue // logos, the same in both languages
    if (link.startsWith('/images/')) {
      if (!link.startsWith(chinese ? '/images/zh/' : '/images/en/')) add(`picture in the other language: ${link}`)
      if (!existsSync(join(root, 'public', link))) add(`no such picture: ${link}`)
    } else if (chinese !== link.startsWith('/zh/')) add(`link to the other language: ${link}`)
  }
  // A page about a feature says in which parts of the product it works, and explains each of them.
  const page = chinese ? file.slice(3) : file
  if (features.includes(page)) {
    const [tag, on = ''] = source.match(/^<Places on="([a-z -]+)" \/>$/m) || [], names = on.split(' ')
    if (!tag) add('does not say where it can be used: <Places on="…" />')
    for (const name of names) if (tag && !product.places[name]) add(`no part "${name}" in product.mjs`)
    for (const name of Object.keys(product.places)) if (tag && names.indexOf(name) > 0 !== source.includes(`{#${name}}`)) add(`${name}: the parts under the title and the sections differ`)
    if (chinese && !readFileSync(join(root, page), 'utf8').includes(tag)) add('other parts than the English page')
  }
  // Before each picture stands which part of the product it shows and what to press to get there.
  const found = /^<Where to="([\w-]+)"( again)? \/>$/gm
  const shows = [...source.matchAll(found)]
  if (page !== `${product.find}.md` && page !== 'index.md') source.split('\n\n').forEach((part, index, parts) => {
    const inside = parts.slice(0, index).findLast(before => /^<\/?div/.test(before))?.startsWith('<div class="phones">')
    if ((part.startsWith('<div class="phones">') || (/^!\[[^\]]*\]\(\/images\/(en|zh)\//.test(part) && !inside)) && !parts[index - 1].startsWith('<Where ')) add(`does not say how to get to: ${part.slice(0, 80)}`)
  })
  const seen = new Set()
  for (const [, name, again] of shows) {
    if (!where[name]) { add(`no way to ${name} in .vitepress/where.mjs`); continue }
    const { picture } = directions(name, chinese)
    if (!picture) continue
    if (!existsSync(join(root, 'public', picture))) add(`no such picture: ${picture}`)
    if (!again === seen.has(picture)) add(`${name}: ${again ? 'its way is not shown on this page yet' : 'its way is already shown on this page, add "again"'}`)
    seen.add(picture)
    ways.add(where[name].route)
  }
  if (chinese && shows.join() !== [...readFileSync(join(root, page), 'utf8').matchAll(found)].join()) add('other ways than the English page')
  // Every number in a picture is explained in the list right under it. Phone screens side by side share one list.
  const blocks = source.split(/(<div class="phones">[\s\S]*?<\/div>)/).flatMap(part => (part.startsWith('<div') ? [part] : part.split(/(!\[[^\]]*\]\([^)]*\))/)))
  blocks.forEach((block, index) => {
    const shown = [...block.matchAll(/!\[([^\]]*)\]\(\/images\/\w+\/([\w-]+)\.webp\)/g)]
    if (!shown.length) return
    for (const [, alt, name] of shown) if (!alt) add(`${name} has no description for people who cannot see it`)
    const numbers = shown.reduce((sum, [, , name]) => sum + marks(name), 0)
    const explained = (blocks[index + 1] || '').match(/^(?:\{\.\w+\})?\s*((?:\d+\. .+\n)+)/)?.[1].trim().split('\n').length || 0
    if (numbers && numbers !== explained) add(`${shown.map(([, , name]) => name).join(', ')}: ${numbers} numbers, ${explained} explained`)
  })
}
for (const name of Object.keys(product.places)) if (!readFileSync(join(root, `${product.find}.md`), 'utf8').includes(`{#${name}}`)) problems.push(`${product.find}.md: does not explain ${name}`)
const used = new Set(files.flatMap(file => [...readFileSync(join(root, file), 'utf8').matchAll(/\/images\/\w+\/([\w-]+)\.webp/g)].map(match => match[1])))
for (const route of ways) used.add(`to-${route}`)
for (const name of Object.keys(pictures)) if (!used.has(name)) problems.push(`picture ${name} is not used`)
if (existsSync(join(root, '.vitepress/dist'))) for (const file of files) {
  const built = path => join(root, '.vitepress/dist', path)
  if (!existsSync(built(file.replace(/\.md$/, '.html')))) { problems.push(`${file}: not built`); continue }
  if (/\*\*/.test(readFileSync(built(file.replace(/\.md$/, '.html')), 'utf8').replace(/<(script|code)\b[\s\S]*?<\/\1>/g, ''))) problems.push(`${file}: bold text shows its stars`)
  const text = readFileSync(built(file.replace(/\.md$/, '.html')), 'utf8').replace(/<script\b[\s\S]*?<\/script>/g, '')
  for (const [, code] of readFileSync(join(root, file), 'utf8').matchAll(/`([^`\n]*\{\{[^`\n]*)`/g)) if (!text.includes(`>${code}</code>`)) problems.push(`${file}: the page does not show ${code}`)
  // VitePress checks pages, not the headings after a #.
  for (const [, path, heading] of readFileSync(join(root, file), 'utf8').matchAll(/\]\((?!https?:)([^)#]*)#([^)]+)\)/g)) {
    const page = !path ? file : path.startsWith('/') ? path.slice(1) : join(dirname(file), path)
    const target = built(page.replace(/\.md$/, '').replace(/\/$/, '/index') + '.html')
    if (!existsSync(target) || !readFileSync(target, 'utf8').includes(`id="${heading}"`)) problems.push(`${file}: no heading ${path}#${heading}`)
  }
}

console.log(problems.length ? problems.join('\n') : `${files.length} pages and ${used.size} pictures in two languages are fine.`)
process.exitCode = problems.length ? 1 : 0
