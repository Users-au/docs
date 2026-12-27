import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { defineConfig } from 'vitepress'
import product from '../product.mjs'
import { sections } from './pages.mjs'
import { directions } from './where.mjs'

// The menu: the pages of pages.mjs in one language.
function sidebar(prefix) {
  const n = prefix ? 1 : 0
  return sections.map(({ title, pages }) => ({ text: title[n], items: pages.map(([path, ...titles]) => ({ text: titles[n], link: `${prefix}/${path}` })) }))
}

function navigation(prefix) {
  const n = prefix ? 1 : 0
  return {
    siteTitle: ['Docs', '文档'][n],
    nav: [
      { text: ['Quick start', '快速接入'][n], link: `${prefix}/guide/getting-started` },
      { text: ['Integrations', '接入方式'][n], link: `${prefix}/integrations/`, activeMatch: `^${prefix}/integrations/` },
      { text: ['Where everything is', '功能都在哪里'][n], link: `${prefix}/guide/project-admin` },
      { text: ['API reference', 'API 参考'][n], link: `${prefix}/guide/api-reference` },
      { text: ['Users.au', 'Users.au 官网'][n], link: 'https://www.users.au' },
    ],
    sidebar: sidebar(prefix),
  }
}

const hostname = 'https://docs.users.au'
const locales = {
  root: {
    title: 'Users.au Docs',
    lang: 'en-AU',
    og: 'en_AU',
    description: 'Set up hosted authentication for apps and devices with Users.au. Learn about OAuth 2.0, OpenID Connect, SDKs, starter kits and the User Management API.',
    sourceLabel: 'Read the HTML guide',
  },
  zh: {
    title: 'Users.au 文档',
    lang: 'zh-CN',
    og: 'zh_CN',
    description: '为应用和设备配置 Users.au 托管登录。查看 OAuth 2.0、OpenID Connect、SDK、示例项目和用户管理 API 的接入指南。',
    sourceLabel: '阅读网页指南',
  },
}

// Page path without extension, as served with clean URLs: '' for the home page.
function pagePath(relativePath) {
  return relativePath.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '')
}

function pageUrl(relativePath) {
  return `${hostname}/${pagePath(relativePath)}`
}

const pageSummaries = new Map()
const publisher = {
  '@type': 'Organization',
  '@id': 'https://www.users.au/#organization',
  name: 'Users.au',
  url: 'https://www.users.au/',
}
const website = {
  '@type': 'WebSite',
  '@id': `${hostname}/#website`,
  name: locales.root.title,
  url: `${hostname}/`,
  inLanguage: [locales.root.lang, locales.zh.lang],
  publisher: { '@id': publisher['@id'] },
}

function head({ pageData, siteConfig }) {
  if (pageData.isNotFound || pageData.relativePath === '404.md') {
    return [['meta', { name: 'robots', content: 'noindex, follow' }]]
  }
  const isChinese = pageData.relativePath.startsWith('zh/')
  const locale = isChinese ? locales.zh : locales.root
  const english = isChinese ? pageData.relativePath.slice(3) : pageData.relativePath
  const chinese = `zh/${english}`
  const hasChinese = siteConfig.pages.includes(chinese)
  const url = pageUrl(pageData.relativePath)
  const isHome = pageData.frontmatter.layout === 'home'
  const isOverview = english === 'integrations/index.md'
  const isArticle = !isHome && !isOverview
  const name = isHome ? locale.title : pageData.title
  const title = isHome ? name : `${name} | ${locale.title}`
  const description = pageData.description || locale.description

  const tags = [
    ['link', { rel: 'canonical', href: url }],
    ['link', { rel: 'alternate', type: 'text/markdown', href: `${hostname}/${pageData.relativePath}` }],
    ['meta', { property: 'og:type', content: isArticle ? 'article' : 'website' }],
    ['meta', { property: 'og:site_name', content: locale.title }],
    ['meta', { property: 'og:locale', content: locale.og }],
    ['meta', { property: 'og:url', content: url }],
    ['meta', { property: 'og:title', content: title }],
    ['meta', { property: 'og:description', content: description }],
    ['meta', { name: 'twitter:card', content: 'summary' }],
    ['meta', { name: 'twitter:title', content: title }],
    ['meta', { name: 'twitter:description', content: description }],
  ]
  if (hasChinese && siteConfig.pages.includes(english)) {
    tags.push(
      ['link', { rel: 'alternate', hreflang: 'en-AU', href: pageUrl(english) }],
      ['link', { rel: 'alternate', hreflang: 'zh-CN', href: pageUrl(chinese) }],
      ['link', { rel: 'alternate', hreflang: 'x-default', href: pageUrl(english) }],
      ['meta', { property: 'og:locale:alternate', content: isChinese ? locales.root.og : locales.zh.og }],
    )
  }
  const page = {
    '@type': isArticle ? 'TechArticle' : isOverview ? 'CollectionPage' : 'WebPage',
    '@id': `${url}#${isArticle ? 'article' : 'webpage'}`,
    name,
    description,
    url,
    inLanguage: locale.lang,
    isPartOf: { '@id': website['@id'] },
    publisher: { '@id': publisher['@id'] },
    ...(isArticle ? { headline: name, mainEntityOfPage: url } : {}),
    ...(pageData.lastUpdated ? { dateModified: new Date(pageData.lastUpdated).toISOString() } : {}),
  }
  const data = { '@context': 'https://schema.org', '@graph': [publisher, website, page] }
  tags.push(['script', { type: 'application/ld+json' }, JSON.stringify(data).replace(/</g, '\\u003c')])
  return tags
}

function llmsText(isChinese) {
  const locale = isChinese ? locales.zh : locales.root
  const prefix = isChinese ? '/zh' : ''
  const summary = isChinese
    ? 'Users.au 为网页、移动设备、桌面应用、浏览器扩展、CLI 和电视提供托管登录。以下指南含有可直接读取的 Markdown 版本。'
    : 'Users.au provides hosted sign-in for web, mobile and desktop apps, browser extensions, CLIs and TVs. The guides below link to readable Markdown versions.'
  const lines = [
    `# ${locale.title}`,
    '',
    `> ${summary}`,
    '',
  ]
  for (const group of sidebar(prefix)) {
    lines.push(`## ${group.text}`, '')
    for (const item of group.items) {
      const path = item.link.slice(1)
      const { title, description } = pageSummaries.get(path)
      const source = `${path}${path.endsWith('/') ? 'index' : ''}.md`
      lines.push(`- [${title || item.text}](${hostname}/${source})${description ? `: ${description}` : ''}`)
    }
    lines.push('')
  }
  lines.push(
    isChinese ? '## 其他资源' : '## Optional',
    '',
    `- [${locale.title}](${hostname}${prefix}/)`,
    isChinese ? `- [English index](${hostname}/llms.txt)` : `- [简体中文索引](${hostname}/zh/llms.txt)`,
    '- [Users.au](https://www.users.au/)',
    '- [GitHub](https://github.com/Users-au)',
    '',
  )
  return lines.join('\n')
}

async function writeMarkdown(siteConfig, path) {
  const sourcePath = join(siteConfig.srcDir, path)
  const outputPath = join(siteConfig.outDir, path)
  const { frontmatter } = pageSummaries.get(pagePath(path))
  const locale = path.startsWith('zh/') ? locales.zh : locales.root
  let body = (await readFile(sourcePath, 'utf8')).replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '').trim()
  if (frontmatter.layout === 'home') {
    const { hero = {}, features = [] } = frontmatter
    body = [
      `# ${[hero.name, hero.text].filter(Boolean).join(' ') || locale.title}`, '', hero.tagline, '',
      ...(hero.actions || []).map(({ text, link }) => `- [${text}](${link})`), '',
      ...features.map(({ title, link, details }) => `- [${title}](${link}): ${details}`),
    ].join('\n')
  }
  for (const [directive, file] of body.matchAll(/^<<< (?:\.\.\/)+examples\/([a-z0-9-]+\.js)[ \t]*\r?$/gm)) {
    const code = (await readFile(join(siteConfig.srcDir, 'examples', file), 'utf8')).trimEnd()
    body = body.replace(directive, () => ['```js', code, '```'].join('\n'))
  }
  // The parts that Vue draws, in words, and pictures with their full address.
  const chinese = path.startsWith('zh/')
  body = body
    .replace(/^<Where to="([\w-]+)"(?: again)? \/>$/gm, (_, name) => {
      const { chip, title, steps } = directions(name, chinese)
      return [`${chip}${chinese ? '，' : ': '}${chinese ? title : title.toLowerCase()}`, '', ...steps.map((step, index) => `${index + 1}. ${step}`)].join('\n')
    })
    .replace(/^<Places on="([\w -]+)" \/>$/gm, (_, names) => `${chinese ? '可以在哪里操作：' : 'Where you can do this: '}${names.split(' ').map(name => product.places[name].chip[+chinese]).join(chinese ? '、' : ', ')}`)
    .replace(/^<\/?div[^>]*>\n?/gm, '')
    .replaceAll('](/images/', `](${hostname}/images/`)
  await mkdir(dirname(outputPath), { recursive: true })
  await writeFile(outputPath, `> [${locale.sourceLabel}](${pageUrl(path)})\n\n${body}\n`)
}

export default defineConfig({
  title: locales.root.title,
  description: locales.root.description,
  cleanUrls: true,
  lastUpdated: true,
  srcExclude: ['README.md'],
  sitemap: { hostname },
  markdown: {
    config(md) {
      // Vue would fill in the {{…}} of `code` in a sentence, and show nothing. VitePress only prevents that in blocks.
      const code = md.renderer.rules.code_inline
      md.renderer.rules.code_inline = (tokens, index, ...rest) => {
        tokens[index].attrSet('v-pre', '')
        return code(tokens, index, ...rest)
      }
    },
  },
  transformPageData(pageData) {
    pageSummaries.set(pagePath(pageData.relativePath), {
      title: pageData.title,
      description: pageData.frontmatter.description,
      frontmatter: pageData.frontmatter,
    })
  },
  transformHead: head,
  async buildEnd(siteConfig) {
    const paths = siteConfig.pages.filter(path => path !== '404.md')
    await Promise.all(paths.map(path => writeMarkdown(siteConfig, path)))
    await Promise.all([
      writeFile(join(siteConfig.outDir, 'llms.txt'), llmsText(false)),
      writeFile(join(siteConfig.outDir, 'zh', 'llms.txt'), llmsText(true)),
    ])
  },
  head: [['meta', { name: 'theme-color', content: '#264ed8' }]],
  themeConfig: {
    logo: { src: '/logo.png', alt: 'Users.au' },
    socialLinks: [{ icon: 'github', link: 'https://github.com/Users-au/docs' }],
    search: {
      provider: 'local',
      options: {
        locales: {
          zh: {
            translations: {
              button: { buttonText: '搜索文档', buttonAriaLabel: '搜索文档' },
              modal: {
                displayDetails: '显示详细结果',
                resetButtonTitle: '清除搜索',
                backButtonTitle: '关闭搜索',
                noResultsText: '没有结果',
                footer: {
                  selectText: '打开',
                  navigateText: '浏览',
                  closeText: '关闭',
                },
              },
            },
          },
        },
      },
    },
    editLink: {
      pattern: 'https://github.com/Users-au/docs/edit/main/:path',
      text: 'Edit this page on GitHub',
    },
  },
  locales: {
    root: { label: 'English', lang: 'en-AU', themeConfig: navigation('') },
    zh: {
      label: '简体中文',
      lang: 'zh-CN',
      title: locales.zh.title,
      description: locales.zh.description,
      themeConfig: {
        ...navigation('/zh'),
        editLink: {
          pattern: 'https://github.com/Users-au/docs/edit/main/:path',
          text: '在 GitHub 上编辑此页',
        },
        outline: { label: '本页内容' },
        docFooter: { prev: '上一页', next: '下一页' },
        lastUpdated: { text: '最后更新' },
        returnToTopLabel: '返回顶部',
        sidebarMenuLabel: '目录',
        langMenuLabel: '切换语言',
        darkModeSwitchLabel: '外观',
      },
    },
  },
})
