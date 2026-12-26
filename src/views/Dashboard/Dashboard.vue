<template>
  <div class="space-y-6">
    <section class="rounded-2xl bg-gradient-to-l from-indigo-700 to-blue-600 p-6 text-white shadow-sm sm:p-8">
      <p class="text-sm text-indigo-100">سامانه کنترل پروژه‌های عمرانی</p>
      <h1 class="mt-2 text-2xl font-bold">داشبورد کنترل پروژه</h1>
      <p class="mt-2 text-sm text-indigo-100">نمای کلی پروژه‌ها و تسک‌های ثبت‌شده در سامانه</p>
    </section>

    <div v-if="loading" class="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-500">در حال دریافت اطلاعات سامانه…</div>
    <div v-else-if="error" class="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">{{ error }}</div>
    <template v-else>
      <section class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <article v-for="card in cards" :key="card.label" class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div class="flex items-center justify-between gap-3">
            <p class="text-sm text-slate-500">{{ card.label }}</p>
            <component :is="card.icon" class="h-5 w-5 text-indigo-600" />
          </div>
          <p class="mt-4 text-3xl font-bold text-slate-900">{{ formatNumber(card.value) }}</p>
        </article>
      </section>

      <div class="grid gap-5 xl:grid-cols-2">
        <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 class="font-bold text-slate-800">وضعیت پروژه‌ها</h2>
          <div class="mt-4 divide-y divide-slate-100">
            <div v-for="item in projectStatuses" :key="item.key" class="flex items-center justify-between py-3 text-sm">
              <span class="text-slate-600">{{ item.label }}</span><strong class="text-slate-900">{{ formatNumber(summary.projects?.by_status?.[item.key] ?? 0) }}</strong>
            </div>
          </div>
        </section>
        <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 class="font-bold text-slate-800">وضعیت تسک‌ها</h2>
          <div class="mt-4 divide-y divide-slate-100">
            <div v-for="item in taskStatuses" :key="item.key" class="flex items-center justify-between py-3 text-sm">
              <span class="text-slate-600">{{ item.label }}</span><strong class="text-slate-900">{{ formatNumber(summary.tasks?.by_status?.[item.key] ?? 0) }}</strong>
            </div>
          </div>
        </section>
      </div>

      <section class="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div class="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 class="font-bold text-slate-800">آخرین پروژه‌های ثبت‌شده</h2>
          <RouterLink to="/projects" class="text-sm font-medium text-indigo-700 hover:text-indigo-900">مشاهده پروژه‌ها</RouterLink>
        </div>
        <div v-if="summary.recent_projects?.length" class="overflow-x-auto">
          <table class="min-w-full text-right text-sm">
            <thead class="bg-slate-50 text-xs text-slate-500"><tr><th class="px-5 py-3 font-medium">کد</th><th class="px-5 py-3 font-medium">نام پروژه</th><th class="px-5 py-3 font-medium">مدیر پروژه</th><th class="px-5 py-3 font-medium">وضعیت</th></tr></thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-for="project in summary.recent_projects" :key="project.id" class="text-slate-700">
                <td class="whitespace-nowrap px-5 py-3">{{ project.code || '—' }}</td>
                <td class="min-w-48 px-5 py-3"><RouterLink :to="`/projects/${project.id}`" class="font-medium text-indigo-700 hover:underline">{{ project.name }}</RouterLink></td>
                <td class="whitespace-nowrap px-5 py-3">{{ project.manager_name || '—' }}</td>
                <td class="whitespace-nowrap px-5 py-3"><span class="rounded-full bg-slate-100 px-2.5 py-1 text-xs">{{ projectStatusLabel(project.status) }}</span></td>
              </tr>
            </tbody>
          </table>
        </div>
        <p v-else class="px-5 py-8 text-center text-sm text-slate-500">پروژه‌ای در سامانه ثبت نشده است.</p>
      </section>
    </template>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { CheckCircle2, CircleDashed, FolderKanban, ListTodo } from 'lucide-vue-next'
import api from '@/api/axios.js'

const loading = ref(true)
const error = ref('')
const summary = ref({ projects: { total: 0, by_status: {} }, tasks: { total: 0, by_status: {} }, recent_projects: [] })
const projectStatuses = [
  { key: 'planning', label: 'در برنامه‌ریزی' }, { key: 'active', label: 'فعال' },
  { key: 'on_hold', label: 'متوقف' }, { key: 'completed', label: 'تکمیل‌شده' }, { key: 'cancelled', label: 'لغوشده' },
]
const taskStatuses = [
  { key: 'pending', label: 'در انتظار' }, { key: 'in_progress', label: 'در حال انجام' },
  { key: 'completed', label: 'تکمیل‌شده' }, { key: 'blocked', label: 'مسدود' },
]
const cards = computed(() => [
  { label: 'کل پروژه‌ها', value: summary.value.projects?.total ?? 0, icon: FolderKanban },
  { label: 'پروژه‌های فعال', value: summary.value.projects?.by_status?.active ?? 0, icon: CheckCircle2 },
  { label: 'کل تسک‌ها', value: summary.value.tasks?.total ?? 0, icon: ListTodo },
  { label: 'تسک‌های در انتظار', value: summary.value.tasks?.by_status?.pending ?? 0, icon: CircleDashed },
])

function formatNumber(value) {
  return new Intl.NumberFormat('fa-IR').format(Number(value) || 0)
}

function projectStatusLabel(status) {
  return projectStatuses.find(item => item.key === status)?.label || status || '—'
}

onMounted(async () => {
  try {
    const response = await api.get('/dashboard/project-summary')
    summary.value = response.data?.data ?? summary.value
  } catch (requestError) {
    console.error('Project dashboard summary error:', requestError)
    error.value = requestError.response?.data?.message || 'دریافت اطلاعات داشبورد ممکن نشد.'
  } finally {
    loading.value = false
  }
})
</script>
