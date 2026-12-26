<template>
  <div class="min-h-screen bg-slate-50" dir="rtl">
    <header class="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 shadow-sm lg:hidden">
      <button class="rounded-lg p-2 text-slate-700 hover:bg-slate-100" aria-label="باز کردن منو" @click="sidebarOpen = !sidebarOpen">
        <Menu class="h-5 w-5" />
      </button>
      <RouterLink to="/dashboard" class="font-bold text-indigo-700">سامانه کنترل پروژه‌های عمرانی</RouterLink>
      <button class="rounded-lg p-2 text-slate-600 hover:bg-slate-100" aria-label="خروج" @click="logout"><LogOut class="h-5 w-5" /></button>
    </header>

    <div v-if="sidebarOpen" class="fixed inset-0 z-40 bg-slate-950/40 lg:hidden" @click="sidebarOpen = false"></div>
    <aside class="fixed inset-y-0 right-0 z-50 flex w-72 flex-col border-l border-slate-200 bg-white transition-transform lg:translate-x-0"
      :class="sidebarOpen ? 'translate-x-0' : 'translate-x-full'">
      <div class="flex h-16 items-center justify-between border-b border-slate-100 px-5">
        <RouterLink to="/dashboard" class="text-sm font-extrabold leading-6 text-indigo-800" @click="sidebarOpen = false">سامانه کنترل پروژه‌های عمرانی</RouterLink>
        <button class="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden" aria-label="بستن منو" @click="sidebarOpen = false"><X class="h-5 w-5" /></button>
      </div>
      <div class="border-b border-slate-100 px-5 py-4">
        <p class="text-xs text-slate-500">کاربر واردشده</p>
        <p class="mt-1 truncate text-sm font-semibold text-slate-800">{{ auth.user?.name || auth.user?.full_name || 'کاربر' }}</p>
      </div>
      <nav class="flex-1 space-y-1 overflow-y-auto p-3" aria-label="منوی اصلی">
        <SidebarMenuItem v-for="item in visibleItems" :key="item.key" :item="item" @navigate="sidebarOpen = false" />
      </nav>
      <div class="border-t border-slate-100 p-3">
        <button class="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-600 hover:bg-rose-50 hover:text-rose-700" @click="logout">
          <LogOut class="h-4 w-4" /> خروج از سامانه
        </button>
      </div>
    </aside>

    <div class="min-h-screen lg:pr-72">
      <header class="hidden h-16 items-center justify-between border-b border-slate-200 bg-white px-7 lg:flex">
        <p class="text-sm text-slate-500">{{ pageTitle }}</p>
        <div class="flex items-center gap-3 text-sm text-slate-700">
          <span>{{ auth.user?.name || auth.user?.full_name }}</span>
          <button class="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-rose-700" title="خروج" @click="logout"><LogOut class="h-4 w-4" /></button>
        </div>
      </header>
      <main class="mx-auto max-w-screen-2xl p-4 sm:p-6 lg:p-7"><RouterView /></main>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { LogOut, Menu, X } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/authold.js'
import { menuItems } from '@/config/menu.js'
import SidebarMenuItem from '@/components/layouts/SidebarMenuItem.vue'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()
const sidebarOpen = ref(false)

function allowed(item) {
  return !item.access || auth.can(item.access)
}

function filterItems(items) {
  return items.flatMap(item => {
    const children = item.children ? filterItems(item.children) : []
    if (item.children) return children.length ? [{ ...item, children }] : []
    return item.key === 'dashboard' || allowed(item) ? [item] : []
  })
}

const visibleItems = computed(() => filterItems(menuItems))
const pageTitle = computed(() => route.meta?.title || 'داشبورد کنترل پروژه')

async function logout() {
  try { await auth.logout() } finally { await router.push('/login') }
}
</script>
