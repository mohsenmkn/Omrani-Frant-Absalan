<template>
  <div>
    <RouterLink v-if="item.to" :to="item.to" @click="$emit('navigate')"
      class="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors"
      :class="active ? 'bg-indigo-50 font-semibold text-indigo-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'">
      <component :is="item.icon" v-if="item.icon" class="h-4 w-4 shrink-0" />
      <span class="min-w-0 flex-1 truncate">{{ item.label }}</span>
    </RouterLink>
    <button v-else class="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-right text-sm text-slate-700 hover:bg-slate-50"
      :aria-expanded="open" @click="open = !open">
      <component :is="item.icon" v-if="item.icon" class="h-4 w-4 shrink-0" />
      <span class="min-w-0 flex-1 truncate">{{ item.label }}</span>
      <ChevronDown class="h-4 w-4 shrink-0 transition-transform" :class="open ? 'rotate-180' : ''" />
    </button>
    <div v-if="item.children?.length && open" class="ms-3 mt-1 space-y-1 border-r border-slate-200 pe-2">
      <SidebarMenuItem v-for="child in item.children" :key="child.key" :item="child" @navigate="$emit('navigate')" />
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { ChevronDown } from 'lucide-vue-next'

defineOptions({ name: 'SidebarMenuItem' })
const props = defineProps({ item: { type: Object, required: true } })
defineEmits(['navigate'])
const route = useRoute()
const active = computed(() => Boolean(props.item.to && (route.path === props.item.to || route.path.startsWith(`${props.item.to}/`))))
function containsCurrentRoute(item, path) {
  return Boolean(
    (item.to && (path === item.to || path.startsWith(item.to + '/'))) ||
    item.children?.some(child => containsCurrentRoute(child, path))
  )
}
const open = ref(Boolean(props.item.children?.some(child => containsCurrentRoute(child, route.path))))
watch(() => route.path, path => {
  if (props.item.children?.some(child => containsCurrentRoute(child, path))) open.value = true
})
</script>
