// What the guides say about the parts of Users.au. Pairs are [English, Chinese].
export default {
  name: 'Users.au',
  host: 'https://docs.users.au',
  colors: { text: '#264ed8', main: '#2949c5', dark: '#9fb4ff' },
  // The page that explains each part under a heading {#its-name}.
  find: 'guide/project-admin',
  // The parts a reader can stand in front of. Each picture says which one it shows.
  places: {
    admin: { chip: ['Project admin', '项目后台'], title: ['How to get there', '怎么打开'], color: '#2949c5' },
    pages: { chip: ['Sign-in and account pages', '登录页与账户页'], title: ['How your users get there', '用户怎么打开'], color: '#0f6b62' },
    console: { chip: ['Users.au console', 'Users.au 控制台'], title: ['How to get there', '怎么打开'], color: '#7a3b91' },
  },
}
