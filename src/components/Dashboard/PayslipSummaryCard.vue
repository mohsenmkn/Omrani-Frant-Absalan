<template>
  <div class="min-h-24">
    <p v-if="loading" class="text-sm text-slate-500">در حال دریافت فیش…</p>
    <p v-else-if="!payslip" class="text-sm text-slate-500">فیشی برای نمایش موجود نیست.</p>
    <dl v-else class="grid gap-3 sm:grid-cols-2">
      <div><dt class="text-xs text-slate-500">دوره</dt><dd class="mt-1 font-semibold">{{ month || payslip.month_title || payslip.month || '—' }}</dd></div>
      <div><dt class="text-xs text-slate-500">خالص پرداختی</dt><dd class="mt-1 font-semibold">{{ money(payslip.net_pay ?? payslip.net_amount ?? payslip.total) }}</dd></div>
    </dl>
  </div>
</template>
<script setup>
defineProps({ payslip: { type: Object, default: null }, month: { type: String, default: '' }, loading: Boolean })
const money = value => value == null ? '—' : `${Number(value).toLocaleString('fa-IR')} ریال`
</script>
