import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import Layout from './Layout.vue'
import InstallTabs from './components/InstallTabs.vue'
import Gallery from './components/Gallery.vue'
import BoardChecker from './components/BoardChecker.vue'
import ThemeSwitcher from './components/ThemeSwitcher.vue'
import './custom.css'

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    app.component('InstallTabs', InstallTabs)
    app.component('Gallery', Gallery)
    app.component('BoardChecker', BoardChecker)
    app.component('ThemeSwitcher', ThemeSwitcher)
  },
} satisfies Theme
