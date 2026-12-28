// What each picture shows. t(English, Chinese) picks the words of the screen.
//   path      the page to open. customer: true for a user of the project instead of its admin.
//   view      desktop (default), phone, or way. fixed: true keeps the window; otherwise it grows with the page.
//   act       what to press first
//   marks     what the numbers 1, 2, 3 … point at, in the order of the guide's list: an element, or [element, side]
//             with left, right, top, bottom or corner. first: the first number, for phone screens that share one list.
//   crop      the part to keep: { left, top, right, bottom, around: [elements], space }
import ways from './ways.mjs'

// The page without the menu on the left.
const page = (bottom, top = 60) => async () => ({ left: 257, right: 1180, top, bottom, space: 0 })
const rest = async ({ main }) => ({ left: 257, right: 1180, top: 60, around: [main], space: 0 })
// The open box of a form that does not call itself a dialog.
const shown = page => page.locator('body > div.fixed .shadow-xl').last()
// The rounded box around some words.
const box = found => found.locator('xpath=ancestor::*[contains(@class,"rounded")][1]')
const link = ({ page, t }, en, zh) => page.locator('main').getByRole('link', { name: t(en, zh), exact: true })
const loose = (name) => new RegExp(`^${name}$`, 'i')
const press = ({ page, t }, en, zh) => page.locator('main').getByRole('button', { name: loose(t(en, zh)) }).or(page.locator('main').getByRole('link', { name: loose(t(en, zh)) })).first()
// A user of the project signs in, up to the page of the password, of the email code, or to the end.
const signIn = async ({ page, go }, until, email = 'jamie@example.com') => {
  await go('/login')
  await page.locator('#email').fill(email)
  await page.keyboard.press('Enter')
  const password = page.locator('input[type=password]').first()
  await password.waitFor()
  if (until === 'password') return
  await password.fill('password')
  await page.keyboard.press('Enter')
  const code = page.locator('input[autocomplete="one-time-code"], input[inputmode=numeric]').first()
  await code.waitFor()
  if (until === 'code') return
  const { code: sent } = await page.evaluate(async () => (await fetch('/__playwright/inbox')).json())
  await code.click()
  await page.keyboard.type(String(sent), { delay: 40 })
  await page.keyboard.press('Enter')
  // Users.au now opens the project's website, which the demo does not have.
  await page.waitForTimeout(2500)
}
// The button that tries one theme of the gallery, by its name: their order changes.
const tryTheme = ({ main, t }, en, zh) => main.getByText(t(en, zh), { exact: true }).locator('xpath=following::button[1]')
const accountPages = ({ main, t }) => main.getByRole('link', { name: t('Account pages', '账户页面'), exact: true })
const wide = { context: { viewport: { width: 1400, height: 900 } } }

export default {
  ...ways,
  'admin-map': {
    path: '/admin/dashboard', context: { viewport: { width: 1100, height: 720 } }, fixed: true, crop: async () => ({ left: 0, right: 900, top: 0, bottom: 720, space: 0 }),
    marks: ({ page, t }) => [
      [page.getByText(t('Switch Project', '切换项目')).first(), 'right'],
      ...[['Users', '用户'], ['Sign-in', '登录方式'], ['Appearance', '外观'], ['Applications', '应用'], ['Settings', '设置'], ['Preview sign-in page', '预览登录页面']].map(name => [page.getByRole('link', { name: t(...name), exact: true }).first(), 'right']),
    ],
  },
  overview: {
    path: '/admin/dashboard', crop: async ({ main }) => ({ left: 257, right: 1180, top: 60, bottom: (await main.locator('tbody tr, li[data-row]').nth(4).boundingBox()).y, space: 0 }),
    marks: ({ main, t }) => [
      [main.getByText(t('7 days', '7 天'), { exact: true }), 'left'],
      main.getByText(t('Rejected attempts', '被拒绝的尝试'), { exact: true }).first().locator('xpath=..'),
      main.getByText(t('Sign-in activity', '登录趋势'), { exact: true }),
      main.getByText(t('How users sign in', '登录方式'), { exact: true }),
      [main.getByText(t('View Full Activity', '查看完整活动')), 'left'],
    ],
  },
  'getting-started': {
    path: '/admin/getting-started', crop: rest,
    marks: ({ main, t }) => [
      main.getByText(t('Create an application', '创建应用')).first(),
      [main.getByText(t('See connection details', '查看接入信息')).first(), 'right'],
      main.getByText(t('Good to add before you go live', '上线前还可以加'), { exact: true }),
    ],
  },
  flow: {
    path: '/admin/settings/flow', crop: async ({ main, t }) => ({ left: 257, right: 1180, top: 60, bottom: await main.locator('[data-section="registration"]').evaluate(el => el.getBoundingClientRect().bottom + 12), space: 0 }),
    marks: ({ main, t }) => [
      [main.getByText(t('See the pages', '看页面')), 'left'],
      main.getByText(t('How people mainly sign in', '用户主要怎么登录')),
      main.getByText(t('Other ways people can use', '还可以用这些方式')),
      main.getByText(t('Let people reset a forgotten password by email', '允许通过邮件重置忘记的密码')),
      [main.getByText(t('After the password, is another check needed?', '输对密码之后，还要再验证吗？')), 'right'],
      [main.getByText(t('Codes by text message', '短信验证码'), { exact: true }), 'right'],
      [main.getByText(t('Let new people create an account', '允许新用户注册')), 'right'],
      [main.getByText(t('Block disposable email signups', '拦截临时邮箱注册'), { exact: true }), 'right'],
      [main.locator('[data-manage-domains]'), 'right'],
    ],
  },
  'flow-domains': {
    path: '/admin/settings/flow', fixed: true,
    act: async ({ page }) => {
      await page.locator('[data-manage-domains]').click()
      for (const [domain, action] of [['example.com', 'block'], ['team.example.com', 'allow']]) {
        await page.locator('[data-domain-input]').fill(domain)
        await page.locator('[data-domain-action]').selectOption(action)
        await page.locator('[data-domain-add]').click()
        await page.locator('[data-domain-row="' + domain + '"]').waitFor()
      }
    },
    crop: async ({ panel }) => ({ around: [panel], space: 12 }),
    marks: ({ page }) => [
      [page.locator('[data-domain-input]'), 'bottom'],
      [page.locator('[data-domain-action]'), 'bottom'],
      [page.locator('[data-domain-add]'), 'bottom'],
      [page.locator('[data-domain-row="example.com"] button'), 'left'],
      [page.locator('[data-domain-apply]'), 'left'],
    ],
  },
  'flow-pages': {
    path: '/admin/settings/flow', act: async ({ main, t, page }) => { await main.getByText(t('See the pages', '看页面')).click(); await page.waitForTimeout(600) },
    crop: page(780, 0),
    marks: ({ page, t }) => [
      [page.getByText(t('New browser', '新浏览器'), { exact: true }).last(), 'left'],
      [page.getByText(t('Password', '密码'), { exact: true }).last(), 'bottom'],
      page.getByText(t('Check a specific account', '查看某种账户的情况')).last(),
    ],
  },
  provider: {
    path: '/admin/settings/flow', act: async ({ page }) => { await page.getByRole('button', { name: /Google/ }).first().click(); await page.waitForTimeout(700) },
    crop: async ({ page }) => ({ left: 257, right: 1180, around: [page.locator('#google-redirect'), page.locator('#google-client-secret')], top: (await page.locator('#google-redirect').boundingBox()).y - 300, bottom: (await page.locator('#google-client-secret').boundingBox()).y + 210 }),
    marks: ({ page }) => [page.locator('#google-redirect'), page.locator('#google-client-id'), page.locator('#google-client-secret'), [page.locator('#google-client-secret').locator('xpath=following::button[@type="submit"][1]'), 'left']],
  },
  captcha: {
    path: '/admin/settings/captcha', act: async ({ page }) => { await page.locator('main').getByRole('switch').first().click(); await page.waitForTimeout(500) }, crop: rest,
    marks: tools => [tools.main.getByRole('switch').first(), tools.main.getByText(tools.t('Verification service', '人机验证服务'), { exact: true }), tools.page.locator('#captcha_site_key'), tools.page.locator('#captcha_secret_key'), [press(tools, 'Save', '保存'), 'left']],
  },
  session: { path: '/admin/settings/session', crop: page(640), marks: tools => [tools.page.locator('#session_lifetime'), [press(tools, 'Save', '保存'), 'left']] },
  users: {
    path: '/admin/users', ...wide, crop: async ({ main }) => ({ left: 257, right: 1400, top: 60, bottom: (await main.getByText('Zoe Patel').first().boundingBox()).y - 14, space: 0 }),
    marks: tools => [
      [press(tools, 'Create user', '创建用户'), 'left'], tools.main.getByPlaceholder(tools.t('Name, email or user ID', '姓名、邮箱或用户 ID')),
      [tools.main.getByRole('combobox').first(), 'top'], [tools.main.getByText('Max Fischer').filter({ visible: true }).first(), 'left'],
      [tools.main.getByRole('button', { name: /Max Fischer/ }).filter({ visible: true }).first(), 'left'],
    ],
  },
  user: {
    path: '/admin/users/2', ...wide, crop: async ({ main, t }) => ({ left: 257, right: 1400, top: 60, bottom: (await main.getByText(t('Recent sign-in activity', '最近登录记录')).boundingBox()).y + 230, space: 0 }),
    act: async ({ page }) => { await page.getByTestId('user-menu').getByRole('button').or(page.locator('button[data-testid=user-menu]')).first().click(); await page.waitForTimeout(400) },
    marks: tools => [
      [press(tools, 'Sign in as this user', '以该用户身份登录'), 'left'], [press(tools, 'Edit profile', '编辑资料'), 'top'], ...[['Send a sign-in invitation', '发送首次登录邀请'], ['Block access', '封禁登录'], ['Reset the second step', '重置第二步验证'], ['Delete user', '删除用户']].map(name => [tools.page.getByRole('menuitem', { name: tools.t(...name) }), 'left']),
      tools.main.getByText(tools.t('Account details', '账户详情')), tools.main.getByText(tools.t('Recent sign-in activity', '最近登录记录')),
    ],
  },
  'new-user': {
    path: '/admin/users/create', act: async ({ page }) => { await page.locator('#new-user-name').fill('Ella Brooks'); await page.locator('#new-user-email').fill('ella@example.com'); await page.locator('#new-user-invitation').check(); await page.waitForTimeout(400) }, crop: rest,
    marks: tools => [tools.page.locator('#new-user-name'), tools.page.locator('#new-user-email'), tools.page.locator('#new-user-invitation'), tools.page.locator('#new-user-verified'), [press(tools, 'Create user', '创建用户'), 'top']],
  },
  // The example account of github.com/firebase/scrypt; nobody real.
  import: {
    path: '/admin/users/import', act: async ({ page }) => {
      const users = [['Ella Brooks', true], ['Noah Reid', true], ['Priya Nair', false]].map(([displayName, hash], i) => ({
        localId: `kYi4EvWQ${i}`, email: `${displayName.split(' ')[0].toLowerCase()}@example.com`, emailVerified: i < 2, displayName,
        ...(hash ? { passwordHash: 'lSrfV15cpx95/sZS2W9c9Kp6i/LVgQNDNC/qzrCnh1SAyZvqmZqAjTdn3aoItz+VHjoZilo78198JAdRuid5lQ==', salt: '42xEC+ixf3L2lw==' } : {}),
      }))
      await page.locator('#user-import-files').setInputFiles({ name: 'users.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ users })) })
      await page.locator('#user-import-firebase').fill('hash_config {\n  algorithm: SCRYPT,\n  base64_signer_key: jxspr8Ki0RYycVU8zyk…==,\n  base64_salt_separator: Bw==,\n  rounds: 8,\n  mem_cost: 14,\n}'.replace('…', ''))
      await page.locator('#user-import-firebase').evaluate(field => { field.scrollTop = 0; field.blur() })
      await page.waitForTimeout(400)
    }, crop: rest,
    marks: tools => [[press(tools, 'Choose files', '选择文件'), 'left'], [tools.page.locator('#user-import-firebase'), 'right'], [tools.main.getByText(tools.t('Keep their password', '保留原密码')), 'left'], [tools.main.getByRole('button', { name: tools.t('Import 3 people', '导入 3 人') }), 'left']],
  },
  activity: {
    path: '/admin/activity', crop: async ({ main }) => ({ left: 257, right: 1180, top: 60, bottom: (await main.locator('tbody tr').nth(9).boundingBox()).y, space: 0 }),
    marks: ({ page, main, t }) => [[page.locator('select').filter({ hasText: t('Last 24 hours', '最近 24 小时') }), 'left'], [page.getByText(t('Export CSV', '导出 CSV')), 'top'], [main.getByPlaceholder(t('Search by name or email', '按姓名或邮箱搜索')), 'left'], [main.locator('select').filter({ hasText: t('All results', '全部结果') }), 'top'], [main.locator('select').filter({ hasText: t('All methods', '全部方式') }), 'top'], main.getByText(t('Method', '方式'), { exact: true }).first(), main.getByText(t('IP address', 'IP 地址'), { exact: true }).first(), [main.getByText(t('Time', '时间'), { exact: true }).first(), 'left']],
  },
  profile: {
    path: '/admin/settings/profile', act: async ({ page }) => { await page.locator('input[value=preferred_username]').check(); await page.locator('input[value=phone_number]').check(); await page.waitForTimeout(400) }, crop: rest,
    marks: tools => [[tools.main.getByText(tools.t('Preferred username', '首选用户名'), { exact: true }).first(), 'right'], [tools.main.getByText(tools.t('Only administrators can change', '仅管理员可修改'), { exact: true }).first(), 'right'], [press(tools, 'Save', '保存'), 'left']],
  },
  appearance: {
    path: '/admin/settings/appearance', ...wide, crop: async ({ main }) => ({ left: 257, right: 1400, top: 60, around: [main], space: 0 }),
    marks: ({ main, t }) => [
      [main.getByRole('heading', { name: t(/^Sign-in pages: /, /^登录页面：/) }), 'right'], [main.getByRole('heading', { name: t(/^Account pages: /, /^账户页面：/) }), 'right'],
      [main.locator('#background-images summary').first(), 'left'],
      [main.getByText(t('Logo', '徽标'), { exact: true }).first(), 'left'], [main.getByText(t('Theme Colors', '主题颜色'), { exact: true }).first(), 'left'],
      main.getByText(t('Live preview', '即时预览'), { exact: true }).filter({ visible: true }).first(), [main.getByText(t('Preview saved pages', '预览已保存的页面')).filter({ visible: true }).first(), 'right'],
    ],
  },
  themes: {
    path: '/admin/settings/appearance/themes', ...wide, crop: async ({ main }) => ({ left: 257, right: 1400, top: 60, around: [main], space: 0 }),
    act: async ({ page, main, t }) => { await main.getByRole('button', { name: t('Professional', '商务'), exact: true }).click(); await page.waitForTimeout(400) },
    marks: ({ main, t }) => [
      [main.getByRole('button', { name: t('Professional', '商务'), exact: true }), 'top'], [main.getByText(t('In use', '使用中'), { exact: true }), 'right'],
      [main.getByRole('button', { name: t('Try it on my page', '用我的页面试看'), exact: true }).nth(0), 'right'],
    ],
  },
  'theme-preview': {
    path: '/admin/settings/appearance/themes', ...wide, fixed: true, crop: async () => ({ left: 0, right: 1400, top: 0, bottom: 830, space: 0 }),
    act: async ({ page, main, t }) => { await tryTheme({ main, t }, 'Office', '写字楼').click(); await page.getByRole('button', { name: t('Use this theme', '使用此主题'), exact: true }).waitFor(); await page.waitForTimeout(1200) },
    marks: ({ page, t }) => {
      const button = (en, zh) => page.getByRole('dialog').getByRole('button', { name: t(en, zh) }).first()
      return [[button('Previous theme', '上一个主题'), 'left'], [button(/^Computer|^Desktop/, /^桌面|^电脑/), 'left'], [button('Use this theme', '使用此主题'), 'bottom']]
    },
  },
  'account-themes': {
    path: '/admin/settings/appearance/themes', ...wide, crop: async ({ main }) => ({ left: 257, right: 1400, top: 60, around: [main], space: 0 }),
    act: async ({ page, main, t }) => { await accountPages({ main, t }).click(); await page.waitForURL('**/account-themes'); await page.waitForTimeout(400) },
    marks: ({ main, t }) => [
      [accountPages({ main, t }), 'right'], [main.getByText(t('In use', '使用中'), { exact: true }), 'right'],
      [main.getByRole('button', { name: t('Try it on my page', '用我的页面试看'), exact: true }).nth(0), 'right'],
    ],
  },
  'account-theme-preview': {
    path: '/admin/settings/appearance/account-themes', ...wide, fixed: true, crop: async () => ({ left: 0, right: 1400, top: 0, bottom: 830, space: 0 }),
    act: async ({ page, main, t }) => { await tryTheme({ main, t }, 'Cover', '封面').click(); await page.getByRole('button', { name: t('Use this theme', '使用此主题'), exact: true }).waitFor(); await page.waitForTimeout(1200) },
    marks: ({ page, t }) => {
      const button = (en, zh) => page.getByRole('dialog').getByRole('button', { name: t(en, zh) }).first()
      return [[button('Previous theme', '上一个主题'), 'left'], [button(/^Computer|^Desktop/, /^桌面|^电脑/), 'left'], [button('Use this theme', '使用此主题'), 'bottom']]
    },
  },
  background: {
    path: '/admin/settings/appearance', ...wide, crop: async ({ page }) => { const { y } = await page.locator('#background-images').boundingBox(); const video = await page.locator('#login_video_url').boundingBox(); return { left: 257, right: 1400, top: Math.max(60, y - 24), bottom: video.y + video.height + 76, space: 0 } },
    act: async ({ page, main, t }) => {
      // The video never answers: the preview keeps showing the image, as it does while a video loads.
      await page.route('https://harbour.example/**', () => {})
      await main.locator('#background-images summary').first().click()
      await main.locator('input[name=login_background][value=video]').check()
      await main.locator('#login_video_url').fill('https://harbour.example/media/morning.mp4')
      await page.waitForTimeout(800)
    },
    marks: ({ page, main, t }) => [[main.getByText(t('From the theme', '主题自带'), { exact: true }), 'right'], [page.locator('label[for=login_video_url]'), 'right']],
  },
  'beside-the-form': {
    path: '/admin/settings/appearance/themes', ...wide, crop: async ({ page }) => { const { y, height } = await page.locator('#login-panel').boundingBox(); return { left: 257, right: 1400, top: Math.max(60, y - 24), bottom: y + height + 16, space: 0 } },
    act: async ({ page, main, t, go }) => {
      await tryTheme({ main, t }, 'Colour panel', '主色面板').click()
      const use = page.getByRole('button', { name: t('Use this theme', '使用此主题'), exact: true })
      await use.click()
      await page.getByText(t('Use “Colour panel”?', '使用“主色面板”？'), { exact: true }).waitFor()
      await use.last().click()
      await page.getByText(t('Your sign-in pages now use “Colour panel”.', '登录页已换成“主色面板”。')).first().waitFor()
      await go('/admin/settings/appearance')
      await page.locator('#login-panel summary').click()
      await page.locator('#panel_heading').fill(t('Every boat, one harbour', '所有船只，同一个港湾'))
      await page.locator('#panel_text').fill(t('Bookings, crews and invoices in one place.', '预订、船员和账单，都在一个地方。'))
      await page.waitForTimeout(800)
    },
    marks: ({ page }) => [[page.locator('label[for=panel_locale]'), 'right'], [page.locator('label[for=panel_heading]'), 'right'], [page.locator('label[for=panel_motion]'), 'right']],
  },
  addresses: {
    path: '/admin/settings/integration', act: async ({ main }) => { await main.locator('summary').click() }, crop: rest,
    marks: tools => [tools.main.locator('input[type=text]').nth(0), tools.main.locator('input[type=text]').nth(1), tools.main.locator('input[type=text]').nth(2), [press(tools, 'Save', '保存'), 'left']],
  },
  domains: {
    path: '/admin/settings/custom-domain', crop: page(520),
    marks: tools => [[press(tools, 'Add a custom domain', '添加自定义域名'), 'left'], [tools.main.getByText(tools.t('Primary domain', '主域名'), { exact: true }), 'right'], [tools.main.getByText(/^login\./).first(), 'left'], [tools.main.getByText(tools.t('Not active yet', '尚未生效')), 'left']],
  },
  'domain-dns': {
    path: '/admin/settings/custom-domain', act: async tools => { await tools.main.getByText(/^login\./).first().click(); await tools.main.getByText('CNAME').waitFor(); await tools.page.waitForTimeout(500) }, crop: rest,
    marks: tools => [[tools.main.getByText('CNAME'), 'left'], [press(tools, 'Copy', '复制'), 'right'], [press(tools, 'Refresh DNS', '刷新 DNS'), 'left']],
  },
  'company-new': {
    path: '/admin/settings/company-sign-in/create', act: async ({ page }) => { await page.locator('#sso-name').fill('Coral Freight'); await page.locator('#sso-domain').fill('coralfreight.example'); await page.keyboard.press('Enter') }, crop: rest,
    marks: tools => [tools.page.locator('#sso-name'), tools.page.locator('#sso-domain'), [press(tools, 'Add company', '添加企业'), 'left']],
  },
  'company-connect': {
    path: '/admin/settings/company-sign-in/2', act: async ({ page }) => { await page.locator('#sso-metadata-url').fill('https://login.microsoftonline.com/7f3c1c1e/federationmetadata/2007-06/federationmetadata.xml') },
    crop: async tools => ({ left: 257, right: 1180, top: 60, bottom: (await tools.main.getByText(tools.t('3. Try it', '3. 试一下'), { exact: true }).boundingBox()).y - 24, space: 0 }),
    marks: tools => [tools.page.locator('#sso-answer'), tools.page.locator('#sso-our-entity'), [tools.page.locator('input[name=sso-source]').first(), 'left'], tools.page.locator('#sso-metadata-url'), [press(tools, 'Connect', '连接'), 'left']],
  },
  'company-turn-on': {
    path: '/admin/settings/company-sign-in/1', crop: async tools => ({ left: 520, right: 1180, top: (await tools.main.getByText(tools.t('3. Try it', '3. 试一下'), { exact: true }).boundingBox()).y - 24, bottom: (await tools.page.locator('#sso-name').boundingBox()).y - 40, space: 0 }),
    marks: tools => [[tools.main.getByRole('status').filter({ hasText: /works|登录正常/ }), 'left'], [press(tools, 'Try sign-in', '试登录'), 'left'], ...[0, 1, 2, 3].map(index => [tools.main.getByRole('switch').nth(index), 'left'])],
  },
  'company-sync': {
    path: '/admin/settings/company-sign-in/2', act: async tools => {
      tools.page.on('dialog', dialog => dialog.accept())
      if (await press(tools, 'Create token', '生成令牌').count()) await press(tools, 'Create token', '生成令牌').click()
      else { await press(tools, 'New token', '更换令牌').click(); await tools.page.getByRole('dialog').getByRole('button', { name: tools.t('New token', '更换令牌') }).click() }
      await tools.page.locator('#directory-token').waitFor(); await tools.page.locator('#directory-token').scrollIntoViewIfNeeded(); await tools.page.waitForTimeout(500)
    },
    crop: async tools => { const box = await tools.page.getByTestId('directory').boundingBox(); return { left: 520, right: 1180, top: box.y - 16, bottom: box.y + box.height + 16, space: 0 } },
    marks: tools => [tools.page.locator('#directory-address'), tools.page.locator('#directory-token'), [press(tools, 'New token', '更换令牌'), 'left'], [press(tools, 'Turn off sync', '关闭同步'), 'right']],
  },
  'webhook-new': {
    path: '/admin/settings/webhooks/create', act: async ({ page }) => { await page.locator('#webhook-url').fill('https://api.harbourstudio.example/webhooks/users'); await page.locator('#webhook-description').fill('Customer database') }, crop: rest,
    marks: tools => [tools.page.locator('#webhook-url'), tools.page.locator('#webhook-description'), [tools.main.locator('input[value="user.created"]'), 'left'], [press(tools, 'Add webhook', '添加 webhook'), 'left']],
  },
  'new-role': {
    path: '/admin/settings/user-roles/create', act: async ({ page, t }) => {
      await page.locator('#role-name').fill(t('Studio manager', '门店经理')); await page.locator('#role-key').fill('studio-manager')
      await page.locator('#role-description').fill(t('Runs one studio', '负责一家门店')); await page.locator('#role-permission').fill('studio:manage'); await page.locator('#role-permission').press('Enter')
      await page.locator('#role-name').click(); await page.waitForTimeout(300)
    }, crop: rest,
    marks: tools => [tools.page.locator('#role-name'), tools.page.locator('#role-key'), tools.page.locator('#role-description'), tools.page.locator('#role-permission'), [press(tools, 'Add role', '添加角色'), 'left']],
  },
  'user-roles': {
    path: '/admin/users/2', crop: async tools => ({ left: 257, right: 1180, top: 60, bottom: (await tools.main.getByText(tools.t('Recent sign-in activity', '最近登录记录')).first().boundingBox()).y - 24, space: 0 }),
    marks: tools => [[tools.page.getByTestId('user-roles').getByRole('listitem').first(), 'bottom'], [press(tools, 'Change roles', '修改角色'), 'left']],
  },
  email: {
    path: '/admin/settings/emails/reset_password', ...wide, act: async ({ page }) => { await page.locator('iframe').contentFrame().getByRole('link').nth(1).waitFor(); await page.waitForTimeout(500) },
    crop: async ({ main }) => ({ left: 257, right: 1400, top: 60, around: [main.locator('form')], space: 24 }),
    marks: tools => [[tools.main.locator('#email-language'), 'left'], [tools.page.locator('#email-subject'), 'left'], [tools.main.getByText(tools.t('Insert', '插入'), { exact: true }), 'left'], [tools.main.getByRole('heading', { name: tools.t('Preview', '预览') }), 'right'], [press(tools, 'Send me a test', '给我发一封测试'), 'left'], [press(tools, 'Save', '保存'), 'right']],
  },
  webhook: {
    path: '/admin/settings/webhooks/1', crop: async tools => ({ left: 257, right: 1180, top: 60, bottom: (await tools.main.getByText(tools.t('Address', '地址'), { exact: true }).first().boundingBox()).y - 12, space: 0 }),
    marks: tools => [[press(tools, 'Send a test', '发送测试'), 'top'], [press(tools, 'Refresh', '刷新'), 'left'], [tools.main.getByRole('button', { name: 'user.created' }).first(), 'left'], [tools.main.getByText('HTTP 503').first(), 'left'], [tools.main.getByRole('switch').first(), 'left']],
  },
  apps: { path: '/admin/settings/oauth', crop: rest, marks: tools => [[press(tools, 'Add application', '添加应用'), 'left'], [tools.main.getByText('Harbour Studio', { exact: true }).first(), 'left'], tools.main.getByRole('switch').first()] },
  'new-app': {
    path: '/admin/settings/oauth/create', act: async ({ page }) => { await page.locator('#app-name').fill('Booking app'); await page.locator('#display_name').fill('Harbour Studio'); await page.locator('[id="redirect_uris.0"]').fill('https://book.harbourstudio.example/auth/usersau/callback') }, crop: rest,
    marks: tools => [tools.main.getByText(tools.t('User sign-in', '用户登录'), { exact: true }), tools.page.locator('#app-name'), tools.page.locator('#display_name'), tools.page.locator('[id="redirect_uris.0"]'), [press(tools, 'Create', '创建'), 'left']],
  },
  'app-setup': {
    path: '/admin/settings/oauth/create', act: async tools => {
      const { page } = tools
      await page.locator('#app-name').fill('Booking app'); await page.locator('#display_name').fill('Harbour Studio')
      await page.locator('[id="redirect_uris.0"]').fill('https://book.harbourstudio.example/auth/usersau/callback')
      await press(tools, 'Create', '创建').click(); await page.waitForURL(/setup/)
      // The message in the corner goes by itself.
      await page.waitForTimeout(7000)
    }, crop: page(1130),
    marks: ({ main, t }) => [[main.getByText(t('Copy instructions for AI', '复制 AI 接入提示词')).first(), 'left'], main.getByText(t('Application secret (Client Secret)', '应用密钥（Client Secret）')).first(), main.getByRole('checkbox').first(), [main.locator('button').last(), 'left']],
  },
  app: {
    path: '/admin/settings/oauth', act: async tools => { await tools.main.getByText('Harbour Studio website').first().click(); await tools.page.waitForURL(/oauth\/[^/]+$/); await tools.page.waitForTimeout(800) },
    crop: async tools => ({ left: 257, right: 1180, top: 60, bottom: (await press(tools, 'Save', '保存').boundingBox()).y + 70, space: 0 }),
    marks: tools => [
      tools.main.locator('input').nth(0), tools.main.locator('input').nth(1), [press(tools, 'Add callback URL', '添加回调地址'), 'right'], [press(tools, 'Reset client secret', '重设客户端密钥'), 'right'],
      [press(tools, 'Save', '保存'), 'left'], [tools.main.getByRole('button', { name: tools.t('Actions', '操作') }).first(), 'left'],
    ],
  },
  team: {
    path: '/admin/teams', crop: rest,
    marks: tools => [[press(tools, 'Add', '添加'), 'left'], [tools.main.getByRole('button', { name: /Noah Park/ }), 'bottom'], [press(tools, 'Create role', '新建角色'), 'left']],
  },
  invite: { path: '/admin/teams', act: async tools => { await press(tools, 'Add', '添加').click(); await tools.page.waitForTimeout(700) }, crop: async ({ page }) => ({ around: [shown(page)], space: 16 }), marks: ({ page, t }) => [shown(page).locator('input').first(), shown(page).getByText(t('Select a role', '选择角色')).first(), [shown(page).getByRole('button', { name: loose(t('Add', '添加')) }).last(), 'top']] },
  role: {
    path: '/admin/teams',
    act: async tools => {
      const { page, t } = tools
      await page.setViewportSize({ width: 1180, height: 1100 })
      await press(tools, 'Create role', '新建角色').click()
      await page.locator('#team-role-name').fill(t('Help desk', '一线客服'))
      await page.locator('#team-role-start').click()
      await page.getByRole('option', { name: t('Support', '客服'), exact: true }).click()
      await page.waitForTimeout(400)
    },
    crop: async ({ page }) => { const box = await page.locator('#team-role-form').boundingBox(); return { left: box.x - 40, top: box.y - 70, right: box.x + box.width + 40, bottom: box.y + box.height + 90 } },
    marks: ({ page }) => [page.locator('#team-role-start'), page.locator('[data-area=users]').getByRole('radio').first().locator('xpath=../..'), page.locator('[data-switch=delete_users]').getByRole('switch')],
  },
  general: { path: '/admin/settings/general', crop: page(925), marks: tools => [tools.main.locator('input').nth(1), tools.main.locator('input').nth(2), tools.main.locator('input[type=email]'), [press(tools, 'Save', '保存'), 'left']] },
  'delete-project': { path: '/admin/settings/general', crop: async tools => { const { y } = await press(tools, 'Delete this project', '删除此项目').boundingBox(); return { left: 257, right: 1180, top: y - 48, bottom: y + 90 } }, marks: tools => [[press(tools, 'Delete this project', '删除此项目'), 'left']] },
  'sign-in': {
    customer: true, path: '/login', fixed: true,
    marks: ({ page, t }) => [[page.locator('img[alt*="Harbour"], main img').first(), 'right'], page.locator('#email'), [page.getByText(t('Continue with Passkey', '使用通行密钥继续')).last(), 'left'], [page.getByRole('link', { name: /Google/ }).or(page.getByRole('button', { name: /Google/ })).first(), 'left'], [page.getByText(t('Other sign-in methods', '其他登录方式')), 'left'], [page.getByRole('link', { name: t('Sign up', '注册') }).first(), 'right']],
  },
  'sign-in-password': { customer: true, view: 'phone', fixed: true, act: tools => signIn(tools, 'password'), marks: ({ page, t }) => [page.locator('input[type=password]'), [page.getByText(t('Forgot your password?', '忘记密码？')).first(), 'left'], page.getByRole('button', { name: loose(t('Use an email code instead', '改用邮箱验证码')) })] },
  'sign-in-code': { customer: true, view: 'phone', fixed: true, act: tools => signIn(tools, 'code'), first: 4, marks: ({ page, t }) => [page.locator('input[autocomplete="one-time-code"], input[inputmode=numeric]').first(), [page.getByText(t('Resend code', '重新发送验证码')).first(), 'right']] },
  'sign-in-text': {
    customer: true, view: 'phone', fixed: true, act: async ({ page, go }) => {
      await go('/login'); await page.locator('#email').fill('grace@example.com'); await page.keyboard.press('Enter')
      await page.locator('input[type=password]').first().fill('password'); await page.keyboard.press('Enter')
      await page.locator('[data-second-step]').waitFor(); await page.waitForTimeout(400)
    },
    marks: ({ page }) => [page.locator('#code input').first(), [page.locator('[data-text-again]'), 'right'], [page.locator('[data-use-recovery]'), 'right']],
  },
  register: { customer: true, view: 'phone', path: '/register', fixed: true, first: 6, marks: ({ page, t }) => [page.locator('input').first(), page.locator('input[type=checkbox]').first()] },
  'account-profile': { customer: true, act: async tools => { await signIn(tools, 'done'); await tools.go('/account/profile') }, marks: ({ page, t }) => [[page.getByText(t('Manage Account', '管理账户'), { exact: true }).filter({ visible: true }).first(), 'right'], [page.getByText(t('Select A New Photo', '选择新照片')).first(), 'right'], [page.getByRole('button', { name: loose(t('Save', '保存')) }).first(), 'left']] },
  'account-security': { customer: true, act: async tools => { await signIn(tools, 'done'); await tools.go('/account/mfa') }, marks: ({ page, t }) => [[page.getByRole('button', { name: loose(t('Enable', '启用')) }).first(), 'right'], [page.locator('[data-text-codes]').getByRole('button', { name: loose(t('Enable', '启用')) }), 'right'], [page.getByText(t('Add a passkey', '添加通行密钥')).filter({ visible: true }).first(), 'left'], [page.getByText(t('Devices signed in', '已登录的设备')).filter({ visible: true }).first(), 'right']] },
}
