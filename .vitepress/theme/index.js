import DefaultTheme from 'vitepress/theme'
import { nextTick, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vitepress'
import './style.css'

// Project administration used to be a single page. Links into its old
// sections (including from the Users.au admin) open the page that now has them.
const movedSections = {
  'sign-in-and-account-access': 'sign-in-settings#sign-in-and-access',
  'sessions-and-account-access': 'sign-in-settings#sessions',
  users: 'users',
  'invite-users': 'users#invite-users',
  'custom-sign-in-domain': 'custom-domain',
  'update-the-connected-website': 'custom-domain#update-the-connected-website',
  'appearance-and-return-links': 'appearance',
  'delete-project': 'delete-project',
}

export default {
  extends: DefaultTheme,
  setup() {
    const route = useRoute()
    const router = useRouter()
    const followMovedSection = () => {
      const match = route.path.match(/^(\/zh)?\/guide\/project-admin(\.html)?$/)
      const target = match && movedSections[decodeURIComponent(window.location.hash.slice(1))]
      if (!target) return
      const href = `${match[1] || ''}/guide/${target}`
      // Replace the old address in history, so Back doesn't return to it.
      window.history.replaceState(window.history.state, '', href)
      router.go(href)
    }
    onMounted(followMovedSection)
    watch(() => route.path, () => nextTick(followMovedSection))
  },
}
