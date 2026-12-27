// Where each part of Users.au is, and what to press to get there: <Where to="flow" />.
// scripts/shots.mjs presses the steps of the routes itself, so a renamed or moved menu is noticed.
import product from '../product.mjs'

const menu = (en, zh) => ({ on: 'menu', label: [en, zh] })
const card = (en, zh) => ({ on: 'card', label: [en, zh] })
const say = (en, zh) => ({ say: [en, zh] })
const route = (path, ...steps) => ({ place: 'admin', path, steps })
// What is set once is on the page Settings.
const setting = (path, en, zh) => route(path, menu('Settings', '设置'), card(en, zh))

/** The page the steps start from, signed in. */
export const start = '/admin/dashboard'

/** Places the menus lead to. Each gets a picture (to-…) with the steps numbered. */
export const routes = {
  overview: route('/admin/dashboard', menu('Overview', '概览')),
  'getting-started': route('/admin/getting-started', menu('Getting Started', '入门指南')),
  users: route('/admin/users', menu('Users', '用户')),
  activity: route('/admin/activity', menu('Sign-in activity', '登录记录')),
  flow: route('/admin/settings/flow', menu('Sign-in', '登录方式')),
  appearance: route('/admin/settings/appearance', menu('Appearance', '外观')),
  themes: route('/admin/settings/appearance/themes', menu('Appearance', '外观'), card('Change theme', '更换主题')),
  apps: route('/admin/settings/oauth', menu('Applications', '应用')),
  general: setting('/admin/settings/general', 'Project details', '项目基本信息'),
  profile: setting('/admin/settings/profile', 'Profile fields', '资料收集'),
  addresses: setting('/admin/settings/integration', 'Website and return addresses', '网站与返回地址'),
  domain: setting('/admin/settings/custom-domain', 'Custom domain', '自定义域名'),
  companies: setting('/admin/settings/company-sign-in', 'Company sign-in', '企业登录'),
  roles: setting('/admin/settings/user-roles', 'User roles', '用户角色'),
  emails: setting('/admin/settings/emails', 'Emails', '邮件'),
  webhooks: setting('/admin/settings/webhooks', 'Webhooks', 'Webhooks'),
  captcha: setting('/admin/settings/captcha', 'Bot protection', '人机验证'),
  session: setting('/admin/settings/session', 'Automatic sign-out', '自动退出登录'),
  team: setting('/admin/teams', 'Team', '团队'),
}

const from = (name, ...more) => ({ ...routes[name], route: name, steps: [...routes[name].steps, ...more] })

export const where = {
  ...Object.fromEntries(Object.entries(routes).map(([name, found]) => [name, { ...found, route: name }])),
  // A few steps further than the menus, in words
  'flow-domains': from('flow', say('Under **New people**, select **Manage email domains**.', '在**新用户**下点**管理邮箱域名**。')),
  'flow-pages': from('flow', say('At the top of the page, press **See the pages**.', '在页面顶部点**看页面**。')),
  'account-themes': from('themes', say('At the top of the page, press **Account pages**.', '在页面上方点**账户页面**。')),
  provider: from('flow', say('In the row of the provider, press **Set up**. For a new one, press **Add or set up third-party providers** first.', '在该服务那一行点**设置**。要新增，先点**添加或设置第三方登录**。')),
  user: from('users', say('Press the name of the person.', '点这个人的名字。')),
  'new-user': from('users', say('At the top right, press **Create user**.', '点右上角的**创建用户**。')),
  import: from('users', say('At the top right, press **Import users**.', '点右上角的**导入用户**。')),
  'new-domain': from('domain', say('Press **Add a custom domain**.', '点**添加自定义域名**。')),
  'finish-domain': from('domain', say('Press the new domain.', '点新添加的域名。')),
  'new-company': from('companies', say('Press **Add company**.', '点**添加企业**。')),
  company: from('companies', say('Press the company.', '点这家企业。')),
  email: from('emails', say('Press the email.', '点要修改的邮件。')),
  'new-webhook': from('webhooks', say('Press **Add webhook**.', '点**添加 webhook**。')),
  webhook: from('webhooks', say('Press the webhook.', '点这个 webhook。')),
  'new-app': from('apps', say('At the top right, press **Add application**.', '点右上角的**添加应用**。')),
  app: from('apps', say('Press the application.', '点这个应用。')),
  role: from('team', say('Next to **Roles and permissions**, press **Create role**.', '在**角色与权限**旁边点**新建角色**。')),
  invite: from('team', say('Next to **Team Members**, press **Add**.', '在**团队成员**旁边点**添加**。')),
  delete: from('general', say('Scroll to the bottom of the page.', '滑到页面最下面。')),
  // Parts without a picture of their menus
  'sign-in': { place: 'pages', steps: [say('Your user presses **Sign in** on your website or in your app.', '用户在你的网站或 App 里点**登录**。'), say('To look at it yourself, press **Preview sign-in page** at the bottom of the menu in the project admin.', '你自己想看时，在项目后台菜单最下面点**预览登录页面**。')] },
  account: { place: 'pages', steps: [say('Your user opens the address of your project while signed in, for example from an **Account** link in your app.', '用户登录后打开你项目的登录地址，例如从你应用里的**账户**链接进入。')] },
  projects: { place: 'console', steps: [say('Open **my.users.au** and sign in.', '打开 **my.users.au** 并登录。'), say('Choose the project from the list.', '在项目列表里选择项目。')] },
}

const words = {
  en: {
    menu: name => `In the menu on the left, press **${name}**.`, foot: name => `At the bottom of the menu on the left, press **${name}**.`,
    tab: name => `At the top of the page, press **${name}**.`, card: name => `Press **${name}**.`,
  },
  zh: {
    menu: name => `在左侧菜单点**${name}**。`, foot: name => `在左侧菜单最下面点**${name}**。`,
    tab: name => `在页面上方点**${name}**。`, card: name => `点**${name}**。`,
  },
}

/** What to show for a place, in one language: { place, chip, title, color, steps, picture }. */
export function directions(name, chinese) {
  const found = where[name]
  if (!found) throw new Error(`No way to "${name}" in .vitepress/where.mjs`)
  const text = words[chinese ? 'zh' : 'en'], { chip, title, color } = product.places[found.place]
  return {
    place: found.place, chip: chip[+chinese], title: title[+chinese], color,
    steps: found.steps.map(step => (step.say ? step.say[+chinese] : text[step.on](step.label[+chinese]))),
    picture: found.route && `/images/${chinese ? 'zh' : 'en'}/to-${found.route}.webp`,
  }
}
