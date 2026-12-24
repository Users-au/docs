import { useData, withBase } from 'vitepress'
import { h } from 'vue'
import product from '../../product.mjs'

const words = { en: ['Where you can do this', 'coming soon'], zh: ['可以在哪里操作', '即将推出'] }

/**
 * The parts of the product a guide is about, right under its title: <Places on="admin phone" />.
 * The first is what the page starts with. Each other one has its own heading {#phone} further down.
 */
export default {
  props: { on: { type: String, required: true } },
  setup(props) {
    const { lang } = useData()
    return () => {
      const chinese = lang.value.startsWith('zh'), [label, soon] = words[chinese ? 'zh' : 'en']
      return h('nav', { class: 'places', 'aria-label': label }, props.on.split(' ').map((name, index) => {
        const { chip, soon: later } = product.places[name], text = chip[+chinese]
        return [
          index ? h('a', { class: 'part', href: `#${name}` }, text) : h('span', { class: 'part here' }, text),
          later ? h('a', { class: 'soon', href: withBase(`${chinese ? '/zh' : ''}/${product.find}#${name}`) }, soon) : null,
        ]
      }))
    }
  },
}
