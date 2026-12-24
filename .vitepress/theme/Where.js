import { useData, withBase } from 'vitepress'
import { h } from 'vue'
import product from '../../product.mjs'
import { directions } from '../where.mjs'

const words = text => text.split('**').map((part, index) => (index % 2 ? h('strong', part) : part))

/**
 * Which part of the product the next picture shows, and what to press to get there: <Where to="rules" />.
 * With "again" the picture of the menus is left out, because it is higher on the page.
 */
export default {
  props: { to: { type: String, required: true }, again: { type: Boolean, default: false } },
  setup(props) {
    const { lang } = useData()
    return () => {
      const chinese = lang.value.startsWith('zh')
      const { place, chip, title, color, steps, picture } = directions(props.to, chinese)
      return h('div', { class: 'where' }, [
        h('p', { class: 'title' }, [h('a', { class: 'place', style: `background:${color}`, href: withBase(`${chinese ? '/zh' : ''}/${product.find}#${place}`) }, chip), h('span', title)]),
        h('ol', steps.map(step => h('li', h('span', words(step))))),
        picture && !props.again ? h('img', { src: withBase(picture), alt: steps.join(' ').replaceAll('**', ''), width: 640, height: 440, loading: 'lazy' }) : null,
      ])
    }
  },
}
