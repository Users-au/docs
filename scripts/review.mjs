import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import product from '../product.mjs'
import { sections } from '../.vitepress/pages.mjs'

// A copy of the built site in a few files, to publish as a private artifact and read on a phone
// before anything goes live: npm run build && npm run review -- ["what is new, one sentence"]
const root = new URL('../', import.meta.url).pathname, out = `${root}.vitepress/cache/review/`, news = process.argv[2] || ''
rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true })
const id = path => path.replace(/^\//, '').replace(/\/$/, '-index').replaceAll('/', '-') || 'zh-home'
const all = [], packs = {}
for (const [n, lang] of ['en', 'zh'].entries()) sections.forEach((section, s) => {
  for (const [path, ...titles] of section.pages) {
    const url = (lang === 'zh' ? 'zh/' : '') + path, file = `${root}.vitepress/dist/${url}${url.endsWith('/') ? 'index' : ''}.html`
    let html = readFileSync(file, 'utf8').match(/<main[^>]*><div[^>]*class="vp-doc[^>]*>([\s\S]*?)<\/div><\/main>/)[1]
    const pack = `${lang}-${s + 1}`
    html = html.replace(/ loading="lazy"/g, '').replace(/ data-v-\w+/g, '').replace(/ ?<a class="header-anchor"[\s\S]*?<\/a>/g, '').replace(/<!--.*?-->/g, '').replace(/ tabindex="-1"/g, '')
      .replace(/ id="([^"]+)"/g, (_, h) => ` data-at="${h}"`)
      .replace(/src="\/images\/(\w+)\/([\w-]+)\.webp"/g, (_, l, name) => { (packs[pack] ??= {})[name] = readFileSync(`${root}public/images/${l}/${name}.webp`).toString('base64'); return `data-pic="${name}"` })
      .replace(/src="\/(images\/[^"]+)\.(svg|png)"/g, (_, file, type) => `src="data:image/${type === 'svg' ? 'svg+xml' : type};base64,${readFileSync(`${root}public/${file}.${type}`).toString('base64')}"`)
      .replace(/href="#([^"]+)"/g, (_, at) => `href="#${id('/' + url)}" data-to="${at}"`)
      .replace(/href="\/([^"#]*)(?:#([^"]+))?"/g, (_, to, at) => `href="#${id('/' + to)}"${at ? ` data-to="${at}"` : ''}`)
    all.push({ id: id('/' + url), lang, title: titles[n], section: section.title[n], pack, html, other: id('/' + (n ? path : 'zh/' + path)) })
  }
})
for (const [name, pictures] of Object.entries(packs)) writeFileSync(`${out}${name}.json`, '[\n' + Object.entries(pictures).map(([name, data]) => JSON.stringify({ name, data })).join(',\n') + '\n]')
const menu = lang => sections.map(({ title }) => { const n = lang === 'zh' ? 1 : 0; const pages = all.filter(p => p.lang === lang && p.section === title[n]); return `<section><h2>${title[n]}</h2><ul>${pages.map(p => `<li><a href="#${p.id}">${p.title}</a></li>`).join('')}</ul></section>` }).join('')
// public/logo.svg or logo.png, and logo-dark.… when dark pages need another one.
const picture = (...names) => { const file = names.flatMap(name => [`${name}.svg`, `${name}.png`]).find(name => existsSync(`${root}public/${name}`)); return `data:image/${file.endsWith('svg') ? 'svg+xml' : 'png'};base64,${readFileSync(`${root}public/${file}`).toString('base64')}` }
const logo = picture('logo'), dark = picture('logo-dark', 'logo')
writeFileSync(`${out}index.html`, `<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8"><title>${product.name} 说明书检查稿</title>
<meta name="claude:search" content="Review copy of the ${product.name} user guide in Chinese and English: a directory of pages with numbered screenshots. A reader opens a page from the directory, moves to the next one and switches language.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
:root{color-scheme:light dark;--bg:light-dark(#fff,#14201e);--ink:light-dark(#1f2d2b,#e6efed);--soft:light-dark(#5b6b68,#a3b5b1);--brand:light-dark(${product.colors.text},${product.colors.dark});--band:${product.colors.text};--tint:light-dark(#e3efec,#1f3532);--line:light-dark(#dbe3e1,#2c3d3a)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}html{scroll-padding-top:72px}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.7 Inter,system-ui,"PingFang SC","Noto Sans SC",sans-serif;overflow-x:clip}
a{color:var(--brand);text-underline-offset:3px}
header{position:sticky;top:0;z-index:2;background:var(--bg);border-bottom:1px solid var(--line)}
header>div,main{max-width:1080px;margin:auto;padding:0 20px}
header>div{display:flex;align-items:center;gap:8px;height:60px}
header img{height:24px;display:block;margin-right:auto}.night{display:none}
button,.go{min-height:44px;padding:0 16px;border-radius:22px;border:1px solid var(--line);background:var(--bg);color:var(--brand);font:600 15px/1.3 inherit;font-family:inherit;cursor:pointer;display:inline-flex;align-items:center;text-decoration:none}
.top{background:var(--band);color:#fff;margin:0 calc(50% - 50vw);padding:40px max(20px,calc(50vw - 520px)) 36px}
.top h1{font-size:clamp(32px,6vw,46px);line-height:1.1;margin:0 0 12px;text-wrap:balance}.top p{margin:0;max-width:62ch;font-size:17px}
.menu{columns:3 260px;column-gap:40px;padding:28px 0 60px}.menu section{break-inside:avoid;margin-bottom:22px}.menu h2{font-size:18px;margin:0 0 4px}.menu ul{list-style:none;margin:0;padding:0}.menu a{display:block;padding:9px 0;border-bottom:1px solid var(--line);text-decoration:none}
article{max-width:760px;margin:auto;padding:28px 0 60px}article h1{font-size:34px;line-height:1.2;margin:0 0 16px}article h2{font-size:23px;line-height:1.35;margin:44px 0 12px;padding-top:24px;border-top:1px solid var(--line)}article h3{font-size:18px}
article img{display:block;max-width:100%;height:auto;margin:20px 0 12px;border:1px solid var(--line);border-radius:12px;background:var(--tint);cursor:zoom-in}
article img.phone{max-width:min(280px,100%);border-radius:24px}.phones{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:20px;margin:20px 0}.phones p{margin:0}.phones img{margin:0;width:100%;max-width:280px;border-radius:24px}
li{margin:6px 0}table{border-collapse:collapse;display:block;overflow-x:auto;margin:20px 0}th,td{border:1px solid var(--line);padding:8px 12px;text-align:start;vertical-align:top}th{background:var(--tint);word-break:keep-all}
.custom-block{background:var(--tint);border-radius:12px;padding:12px 18px;margin:20px 0}.custom-block-title{font-weight:700;margin:0}
code{background:var(--tint);padding:2px 6px;border-radius:6px}
.places{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 20px}.part{border:1px solid var(--line);border-radius:20px;padding:6px 14px;font-size:14px;font-weight:600;color:var(--brand);text-decoration:none}.here{background:var(--tint)}.soon{font-size:14px;color:var(--soft)}
.where{background:var(--tint);border-radius:12px;margin:20px 0;padding:16px 20px}.where .title{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;font-weight:600;margin:0}.where .place{color:#fff;border-radius:99px;font-size:14px;padding:3px 12px;text-decoration:none}
.where ol{counter-reset:step;list-style:none;margin:10px 0 0;padding:0}.where li{counter-increment:step;display:flex;gap:10px;margin:6px 0 0}.where li::before{content:counter(step);background:#c74a06;color:#fff;border-radius:50%;flex:none;width:22px;height:22px;line-height:22px;margin-top:2px;text-align:center;font-size:13px;font-weight:700}.where img{margin:14px 0 0;max-width:min(100%,560px)}article img.half{max-width:min(100%,420px)}
.next{display:flex;justify-content:space-between;gap:12px;margin-top:48px}.next a{padding:10px 18px}
dialog{width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:var(--bg);overflow:auto}dialog img{display:block;width:max(100vw,1100px);max-width:none;cursor:zoom-out}dialog.tall img{width:min(100vw,520px);margin:auto}
[hidden]{display:none!important}
@media(max-width:600px){th,td{font-size:14px;padding:8px}.matrix :is(th,td){font-size:13px;padding:8px 5px}}
@media(prefers-color-scheme:dark){:root:not([data-theme=light]) .day{display:none}:root:not([data-theme=light]) .night{display:block}}
:root[data-theme=dark] .day{display:none}:root[data-theme=dark] .night{display:block}
</style></head><body>
<header><div><img class="day" src="${logo}" alt="${product.name}"><img class="night" src="${dark}" alt="${product.name}"><a class="go" id="home" href="#zh-home">目录</a><a class="go" id="swap" href="#en-home">English</a></div></header>
<main>
<div data-page="zh-home" data-lang="zh"><div class="top"><h1>${product.name} 说明书检查稿</h1><p>还没有上线。${news}要改哪里，在对话里告诉我页面名字就行。点右上角可以换成英文，点图片可以放大。</p></div><div class="menu">${menu('zh')}</div></div>
<div data-page="en-home" data-lang="en" hidden><div class="top"><h1>${product.name} guide, review copy</h1><p>Not published yet. Press a page to read it, and a picture to enlarge it.</p></div><div class="menu">${menu('en')}</div></div>
${all.map((p, i) => { const same = d => all[i + d]?.lang === p.lang ? all[i + d] : null, a = same(-1), b = same(1); return `<article data-page="${p.id}" data-lang="${p.lang}" data-pack="${p.pack}" data-other="${p.other}" hidden>${p.html}<div class="next">${a ? `<a class="go" href="#${a.id}">← ${a.title}</a>` : '<span></span>'}${b ? `<a class="go" href="#${b.id}">${b.title} →</a>` : ''}</div></article>` }).join('\n')}
</main><dialog><img alt=""></dialog>
<script>{
const pages = [...document.querySelectorAll('[data-page]')], home = document.getElementById('home'), swap = document.getElementById('swap'), dialog = document.querySelector('dialog'), packs = {}
let goal = ''
const load = name => packs[name] ??= fetch(name + '.json').then(r => r.json()).catch(() => { delete packs[name]; return [] })
const show = async () => {
  const page = pages.find(p => p.dataset.page === location.hash.slice(1)) || pages[0], zh = page.dataset.lang === 'zh'
  pages.forEach(p => p.hidden = p !== page)
  document.documentElement.lang = zh ? 'zh-CN' : 'en'
  home.textContent = zh ? '目录' : 'Contents'; home.href = zh ? '#zh-home' : '#en-home'
  swap.textContent = zh ? 'English' : '中文'; swap.href = '#' + (page.dataset.other || (zh ? 'en-home' : 'zh-home'))
  const at = goal && [...page.querySelectorAll('[data-at]')].find(e => e.dataset.at === goal); goal = ''
  at ? at.scrollIntoView() : scrollTo(0, 0)
  if (!page.querySelector('img[data-pic]:not([src])')) return
  const pictures = new Map((await load(page.dataset.pack)).map(p => [p.name, p.data]))
  page.querySelectorAll('img[data-pic]').forEach(i => { if (pictures.has(i.dataset.pic)) i.src = 'data:image/webp;base64,' + pictures.get(i.dataset.pic) })
}
document.addEventListener('click', e => {
  const link = e.target.closest('a[href^="#"]')
  if (link) { goal = link.dataset.to || ''; if (link.getAttribute('href') === location.hash) { e.preventDefault(); show() } return }
  if (e.target.matches('article img')) { const i = dialog.querySelector('img'); i.src = e.target.src; i.alt = e.target.alt; dialog.className = e.target.naturalHeight > e.target.naturalWidth ? 'tall' : ''; dialog.showModal() }
})
dialog.addEventListener('click', () => dialog.close())
addEventListener('hashchange', show); show()
}</script></body></html>`)
console.log(`${all.length} pages in ${Object.keys(packs).length + 1} files: ${out}`)
