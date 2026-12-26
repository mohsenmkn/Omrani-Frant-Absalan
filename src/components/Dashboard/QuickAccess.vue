<template>
  <section class="my-5">
    <h2 class="mb-3 font-bold text-slate-800">دسترسی سریع</h2>
    <div v-if="loading" class="text-sm text-slate-500">در حال بارگذاری…</div>
    <div v-else-if="modules.length" class="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
      <RouterLink v-for="item in modules" :key="item.key" :to="item.route" class="rounded-xl border border-slate-200 bg-white p-4 text-sm font-medium text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-300 hover:text-indigo-700">
        <i :class="item.icon" class="mb-3 block text-xl text-indigo-600"></i>{{ item.name }}
      </RouterLink>
    </div>
    <p v-else class="text-sm text-slate-500">ماژول قابل‌دسترسی برای حساب شما پیدا نشد.</p>
  </section>
</template>
<script setup>
defineProps({ modules: { type: Array, default: () => [] }, loading: Boolean })
</script>
