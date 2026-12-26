<template>
  <section class="my-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
    <h2 class="mb-4 font-bold text-slate-800">اطلاعیه‌ها</h2>
    <p v-if="loading" class="text-sm text-slate-500">در حال دریافت اطلاعیه‌ها…</p>
    <p v-else-if="!announcements.length" class="text-sm text-slate-500">اطلاعیه‌ای وجود ندارد.</p>
    <ul v-else class="divide-y divide-slate-100">
      <li v-for="item in announcements" :key="item.id" class="flex items-start justify-between gap-4 py-3">
        <div><h3 class="font-medium text-slate-800">{{ item.title || item.subject || 'اطلاعیه' }}</h3><p class="mt-1 whitespace-pre-line text-sm text-slate-600">{{ item.body || item.content || item.message }}</p></div>
        <Button v-if="!item.read_at && !item.is_read" label="خواندم" text size="small" @click="$emit('mark-read', item.id)" />
      </li>
    </ul>
  </section>
</template>
<script setup>
defineProps({ announcements: { type: Array, default: () => [] }, loading: Boolean })
defineEmits(['mark-read'])
</script>
