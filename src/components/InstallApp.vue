<script setup lang="ts">
// "Use as an app": how to put Keston Utilities on your home screen, for the
// phone you're on, or the browser's own Install button when it has one.
import { Check, Download, EllipsisVertical, Share, SquarePlus } from '@lucide/vue'
import { Button, Slideover, Timeline, type TimelineItem } from '@thekestongroup/ui'
import { computed } from 'vue'
import { install, platform, prompt } from '../lib/install'

const open = defineModel<boolean>('open', { default: false })

const steps = computed<TimelineItem[]>(() =>
  platform === 'ios'
    ? [
        { title: 'Tap Share', description: 'At the bottom of Safari (or at the top on an iPad).', icon: Share },
        { title: 'Tap Add to Home Screen', description: 'Scroll the sheet down a little if you don’t see it straight away.', icon: SquarePlus },
        { title: 'Tap Add', description: 'Keston Utilities is now on your home screen. Open it from there.', icon: Check },
      ]
    : [
        { title: 'Tap the menu', description: 'The ⋮ at the top right in Chrome, or ≡ at the bottom in Samsung Internet.', icon: EllipsisVertical },
        { title: 'Tap Add to Home screen', description: 'In Chrome, choose Install (or Create shortcut if offered). In Samsung Internet, tap Add page to, then Home screen.', icon: Download },
        { title: 'Tap Install or Add', description: 'Keston Utilities is now on your home screen. Open it from there.', icon: Check },
      ],
)

async function installNow() {
  if (await install()) open.value = false
}
</script>

<template>
  <Slideover
    v-model:open="open"
    side="bottom"
    title="Use as an app"
    description="Open Keston Utilities straight from your home screen, completely offline."
  >
    <template #body>
      <div class="flex flex-col gap-4">
        <Button v-if="prompt" variant="primary" @click="installNow">
          <template #leading><Download /></template>
          Install app
        </Button>
        <p v-if="prompt" class="text-sm text-ink/65">Or add it manually:</p>
        <Timeline :items="steps" />
      </div>
    </template>
  </Slideover>
</template>
