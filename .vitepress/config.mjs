import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { defineConfig } from 'vitepress'

const english = {
  guide: 'Get started',
  build: 'Build',
  integrate: 'Integrations',
  integrationsOverview: 'Choose an integration',
  browserExtension: 'Browser extension',
  desktopClient: 'Desktop and CLI',
  deviceCode: 'Device code',
  protocol: 'OAuth & OpenID Connect',
  identity: 'Profiles & preferences',
  serverUsers: 'Manage users from your server',
  admin: 'Project administration',
  adminOverview: 'Overview',
  signIn: 'Sign-in settings',
  users: 'Users & invitations',
  domain: 'Custom sign-in domain',
  appearance: 'Appearance & return addresses',
  deleteProject: 'Delete or restore a project',
  reference: 'Reference',
  api: 'API reference',
}

const chinese = {
  guide: '快速开始',
  build: '开发接入',
  integrate: '应用接入',
  integrationsOverview: '选择接入方式',
  browserExtension: '浏览器扩展',
  desktopClient: '桌面与 CLI',
  deviceCode: '设备码',
  protocol: 'OAuth 与 OpenID Connect',
  identity: '资料与界面偏好',
  serverUsers: '从服务器管理用户',
  admin: '项目管理',
  adminOverview: '概览',
  signIn: '登录设置',
  users: '用户与邀请',
  domain: '自定义登录域名',
  appearance: '外观与返回地址',
  deleteProject: '删除或恢复项目',
  reference: '参考',
  api: 'API 参考',
}

function sidebar(prefix, labels) {
  const integrations = [
    ['Frontend Client', 'frontend-client'],
    [labels.browserExtension, 'browser-extension'],
    ['iOS SDK', 'ios-client'],
    ['Android SDK', 'android-client'],
    [labels.desktopClient, 'desktop-client'],
    [labels.deviceCode, 'device-code'],
    ['Laravel Client', 'laravel-client'],
    ['Laravel Socialite', 'socialite-provider'],
    ['Laravel Starter Kit', 'laravel-starter-kit'],
    ['Next.js Starter Kit', 'nextjs-starter-kit'],
    ['Synology DSM', 'synology-dsm'],
  ]

  return [
    { text: labels.guide, link: `${prefix}/guide/getting-started` },
    {
      text: labels.build,
      items: [
        { text: labels.protocol, link: `${prefix}/guide/oauth-oidc` },
        { text: labels.identity, link: `${prefix}/guide/profiles-preferences` },
        { text: labels.serverUsers, link: `${prefix}/guide/server-user-management` },
      ],
    },
    {
      text: labels.integrate,
      items: [
        { text: labels.integrationsOverview, link: `${prefix}/integrations/` },
        ...integrations.map(([text, page]) => ({ text, link: `${prefix}/integrations/${page}` })),
      ],
    },
    {
      text: labels.admin,
      items: [
        { text: labels.adminOverview, link: `${prefix}/guide/project-admin` },
        { text: labels.signIn, link: `${prefix}/guide/sign-in-settings` },
        { text: labels.users, link: `${prefix}/guide/users` },
        { text: labels.domain, link: `${prefix}/guide/custom-domain` },
        { text: labels.appearance, link: `${prefix}/guide/appearance` },
        { text: labels.deleteProject, link: `${prefix}/guide/delete-project` },
      ],
    },
    {
      text: labels.reference,
      items: [{ text: labels.api, link: `${prefix}/guide/api-reference` }],
    },
  ]
}

function navigation(prefix, labels, website) {
  return {
    nav: [
      { text: labels.guide, link: `${prefix}/guide/getting-started` },
      { text: labels.integrate, link: `${prefix}/integrations/`, activeMatch: `^${prefix}/integrations/` },
      { text: labels.admin, link: `${prefix}/guide/project-admin` },
      { text: labels.api, link: `${prefix}/guide/api-reference` },
      { text: website, link: 'https://www.users.au' },
    ],
    sidebar: sidebar(prefix, labels),
  }
}

const hostname = 'https://docs.users.au'
const locales = {
  root: { title: 'Users.au Docs', lang: 'en-AU', og: 'en_AU' },
  zh: { title: 'Users.au 文档', lang: 'zh-CN', og: 'zh_CN' },
}

// Page path without extension, as served with clean URLs: '' for the home page.
function pagePath(relativePath) {
  return relativePath.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '')
}

function pageUrl(relativePath) {
  return `${hostname}/${pagePath(relativePath)}`
}

const pageSummaries = new Map()

function head({ pageData, siteConfig }) {
  if (pageData.isNotFound || pageData.relativePath === '404.md') return []
  const isChinese = pageData.relativePath.startsWith('zh/')
  const locale = isChinese ? locales.zh : locales.root
  const english = isChinese ? pageData.relativePath.slice(3) : pageData.relativePath
  const chinese = `zh/${english}`
  const hasChinese = siteConfig.pages.includes(chinese)
  const url = pageUrl(pageData.relativePath)
  const isHome = pageData.frontmatter.layout === 'home'
  const title = isHome ? locale.title : `${pageData.title} | ${locale.title}`
  const description = pageData.description || siteConfig.site.locales[isChinese ? 'zh' : 'root']?.description || siteConfig.site.description

  const tags = [
    ['link', { rel: 'canonical', href: url }],
    ['meta', { property: 'og:type', content: isHome ? 'website' : 'article' }],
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
    )
  }
  const publisher = { '@type': 'Organization', name: 'Users.au', url: 'https://www.users.au/' }
  const data = isHome
    ? { '@context': 'https://schema.org', '@type': 'WebSite', name: locale.title, url, description, inLanguage: locale.lang, publisher }
    : {
        '@context': 'https://schema.org',
        '@type': 'TechArticle',
        headline: pageData.title,
        description,
        url,
        inLanguage: locale.lang,
        ...(pageData.lastUpdated ? { dateModified: new Date(pageData.lastUpdated).toISOString() } : {}),
        isPartOf: { '@type': 'WebSite', name: locale.title, url: `${hostname}/${isChinese ? 'zh/' : ''}` },
        publisher,
      }
  tags.push(['script', { type: 'application/ld+json' }, JSON.stringify(data).replace(/</g, '\\u003c')])
  return tags
}

// llms.txt lists the English pages in sidebar order, with their descriptions.
function llmsText() {
  const lines = [
    '# Users.au Docs',
    '',
    '> Users.au hosts sign-in and account management for web and mobile applications. Connect an app with OAuth 2.0 and OpenID Connect, or use an official SDK or starter kit. Chinese pages are under /zh/.',
    '',
  ]
  for (const group of sidebar('', english)) {
    lines.push(`## ${group.text}`, '')
    for (const item of group.items || [group]) {
      const path = item.link.replace(/^\//, '')
      const summary = pageSummaries.get(path)
      lines.push(`- [${summary?.title || item.text}](${hostname}/${path})${summary?.description ? `: ${summary.description}` : ''}`)
    }
    lines.push('')
  }
  lines.push('## Optional', '', '- [Users.au website](https://www.users.au/): Product overview and pricing.', '- [Users.au on GitHub](https://github.com/Users-au): SDKs, starter kits and these docs.', '')
  return lines.join('\n')
}

export default defineConfig({
  title: locales.root.title,
  description: 'Set up Users.au, manage sign-in, and connect applications with OAuth 2.0 and OpenID Connect.',
  cleanUrls: true,
  lastUpdated: true,
  srcExclude: ['README.md'],
  sitemap: { hostname },
  transformPageData(pageData) {
    if (!pageData.relativePath.startsWith('zh/')) {
      pageData.relativePath && pageSummaries.set(pagePath(pageData.relativePath), {
        title: pageData.title,
        description: pageData.frontmatter.description,
      })
    }
  },
  transformHead: head,
  async buildEnd(siteConfig) {
    await writeFile(join(siteConfig.outDir, 'llms.txt'), llmsText())
  },
  head: [['meta', { name: 'theme-color', content: '#264ed8' }]],
  themeConfig: {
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
    root: { label: 'English', lang: 'en-AU', themeConfig: navigation('', english, 'Users.au') },
    zh: {
      label: '简体中文',
      lang: 'zh-CN',
      title: locales.zh.title,
      description: '配置 Users.au 登录，通过 OAuth 2.0 和 OpenID Connect 接入应用。',
      themeConfig: {
        ...navigation('/zh', chinese, 'Users.au 官网'),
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
