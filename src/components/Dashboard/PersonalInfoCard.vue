<template>
  <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
    <h2 class="mb-4 font-bold text-slate-800">اطلاعات پرسنلی</h2>
    <div v-if="loading" class="text-sm text-slate-500">در حال دریافت اطلاعات…</div>
    <dl v-else class="grid gap-3 sm:grid-cols-2">
      <div><dt class="text-xs text-slate-500">نام</dt><dd class="mt-1 font-medium">{{ profile?.name || profile?.full_name || '—' }}</dd></div>
      <div><dt class="text-xs text-slate-500">کد پرسنلی</dt><dd class="mt-1 font-medium">{{ profile?.personnel_code || profile?.employee_code || '—' }}</dd></div>
      <div><dt class="text-xs text-slate-500">سمت</dt><dd class="mt-1 font-medium">{{ profile?.position || profile?.position_name || '—' }}</dd></div>
      <div><dt class="text-xs text-slate-500">واحد</dt><dd class="mt-1 font-medium">{{ profile?.department_name || profile?.department || '—' }}</dd></div>
    </dl>
    <p v-if="syncFailed" class="mt-3 text-xs text-amber-700">به‌روزرسانی اطلاعات سازمانی ناموفق بود.</p>
    <p v-else-if="syncedAt" class="mt-3 text-xs text-slate-400">آخرین همگام‌سازی: {{ syncedAt }}</p>
  </section>
</template>
<script setup>
defineProps({ profile: { type: Object, default: null }, syncedAt: { type: [String, null], default: null }, syncFailed: Boolean, loading: Boolean })
</script>
