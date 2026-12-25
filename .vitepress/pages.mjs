// Every page of the site in the order of the menu: [path, English, Chinese].
// features: pages about something people do in Users.au; scripts/check.mjs asks more of them.
export const sections = [
  { id: 'guide', title: ['Get started', '快速开始'], pages: [
    ['guide/getting-started', 'Quick start for developers', '开发者快速接入'],
    ['guide/project-admin', 'Where everything is', '功能都在哪里'],
    ['guide/set-up', 'Set up your project', '设置你的项目'],
    ['guide/use-cases', 'Use cases', '使用场景'],
  ] },
  { id: 'admin', title: ['Project administration', '项目管理'], features: true, pages: [
    ['guide/sign-in-settings', 'Sign-in settings', '登录设置'],
    ['guide/user-pages', 'What your users see', '用户看到的页面'],
    ['guide/company-sign-in', 'Company sign-in (SAML)', '企业登录（SAML）'],
    ['guide/users', 'Users and sign-in activity', '用户与登录记录'],
    ['guide/import-users', 'Import users', '导入用户'],
    ['guide/profile-fields', 'Profile fields', '资料收集'],
    ['guide/appearance', 'Appearance & return addresses', '外观与返回地址'],
    ['guide/custom-domain', 'Custom sign-in domain', '自定义登录域名'],
    ['guide/connect-app', 'Connect an application', '接入应用'],
    ['guide/webhooks', 'Webhooks', 'Webhooks'],
    ['guide/team', 'Team', '团队'],
    ['guide/delete-project', 'Delete or restore a project', '删除或恢复项目'],
  ] },
  { id: 'build', title: ['Build', '开发接入'], pages: [
    ['guide/oauth-oidc', 'OAuth & OpenID Connect', 'OAuth 与 OpenID Connect'],
    ['guide/profiles-preferences', 'Profiles & preferences', '资料与界面偏好'],
    ['guide/server-user-management', 'Manage users from your server', '从服务器管理用户'],
    ['guide/api-reference', 'API reference', 'API 参考'],
  ] },
  { id: 'integrate', title: ['Integrations', '接入方式'], pages: [
    ['integrations/', 'Choose an integration', '选择接入方式'],
    ['integrations/frontend-client', 'Frontend Client', 'Frontend Client'],
    ['integrations/browser-extension', 'Browser extension', '浏览器扩展'],
    ['integrations/ios-client', 'iOS SDK', 'iOS SDK'],
    ['integrations/android-client', 'Android SDK', 'Android SDK'],
    ['integrations/desktop-client', 'Desktop and CLI', '桌面与 CLI'],
    ['integrations/device-code', 'Device code', '设备码'],
    ['integrations/laravel-client', 'Laravel Client', 'Laravel Client'],
    ['integrations/socialite-provider', 'Laravel Socialite', 'Laravel Socialite'],
    ['integrations/laravel-starter-kit', 'Laravel Starter Kit', 'Laravel Starter Kit'],
    ['integrations/nextjs-starter-kit', 'Next.js Starter Kit', 'Next.js Starter Kit'],
    ['integrations/synology-dsm', 'Synology DSM', 'Synology DSM'],
  ] },
]
