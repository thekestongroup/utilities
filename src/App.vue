<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import { AppShell, Toaster, type SidebarItem, type SidebarSection } from '@thekestongroup/ui'
import { House, Smartphone } from '@lucide/vue'
import InstallApp from './components/InstallApp.vue'
import { installed, offerInstall } from './lib/install'
import { tools } from './tools'

const route = useRoute()
const installing = ref(false)

// The footer's name, version and build; the last two are put in at build time (see vite.config.ts).
// No Appearance dropdown: it would remember the choice in the browser, and
// utilities stores nothing it isn't asked to. It follows the device instead.
const footer = { appName: 'Keston Utilities', version: __APP_VERSION__, build: __APP_BUILD__ || undefined, themeSwitcher: false }

const sections = computed<SidebarSection[]>(() => {
  const list: SidebarSection[] = [
    {
      items: [{ label: 'All utilities', icon: House, to: '/', active: route.path === '/' }] satisfies SidebarItem[]
    },
    {
      label: 'Tools',
      items: tools.map((tool): SidebarItem => {
        if (tool.pages) {
          return {
            label: tool.title,
            icon: tool.icon,
            children: tool.pages.map((page) => ({ label: page.title, icon: page.icon, to: page.path, active: route.path === page.path }))
          }
        }
        return { label: tool.title, icon: tool.icon, to: tool.path, active: route.path === tool.path }
      })
    }
  ]
  if (offerInstall && !installed.value) {
    list.push({
      bottom: true,
      items: [{ label: 'Use as an app', icon: Smartphone, onSelect: () => (installing.value = true) }]
    })
  }
  return list
})
</script>

<template>
  <AppShell
    title="Keston Utilities"
    title-to="/"
    :link-component="RouterLink"
    :sections="sections"
    :sign-in="false"
    :sidebar="{ label: 'Keston Utilities' }"
    :footer="footer"
    :launcher="{ current: 'utilities' }"
  >
    <RouterView />
  </AppShell>
  <Toaster />
  <InstallApp v-if="offerInstall" v-model:open="installing" />
</template>
